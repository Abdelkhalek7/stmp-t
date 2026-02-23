import * as crypto from 'crypto';
import * as mongoose from 'mongoose';
import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

// MongoDB connection string - update this or use environment variable
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stmp-t';

// Question schema definition
const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    optionA: { type: String },
    optionB: { type: String },
    optionC: { type: String },
    optionD: { type: String },
    optionE: { type: String },
    correctAnswer: { type: String, required: true },
    questionType: {
      type: String,
      enum: ['mcq', 'true_false', 'fill_blank'],
      default: 'mcq',
    },
    masterTag: { type: String },
    mainTag: { type: String },
    preTag: { type: String },
    subTag: { type: String },
    level: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    year: { type: Number },
    term: { type: Number },
    unit: { type: Number },
    hash: { type: String, unique: true },
  },
  { timestamps: true },
);

const QuestionModel = mongoose.model('QuestionBank', questionSchema);

function generateQuestionHash(question: any): string {
  const content = [
    question.text,
    question.optionA,
    question.optionB,
    question.optionC,
    question.optionD,
    question.optionE,
    question.correctAnswer,
    question.year,
    question.term,
    question.unit
  ]
    .join('|')
    .toLowerCase()
    .trim();

  return crypto.createHash('md5').update(content).digest('hex');
}

function mapRowToQuestion(row: any, year: number, term: number, unit: number): any {
  // We use fallbacks for spelling like Obtion_a vs Option_a based on Excel files
  const question = {
    text: row['question_text']?.toString().trim() || row['Questions']?.toString().trim() || row['Question']?.toString().trim() || '',
    optionA: row['option_A']?.toString().trim() || row['Obtion_a']?.toString().trim() || row['Option_a']?.toString().trim() || '',
    optionB: row['option_B']?.toString().trim() || row['Obtion_b']?.toString().trim() || row['Option_b']?.toString().trim() || '',
    optionC: row['option_C']?.toString().trim() || row['Obtion_c']?.toString().trim() || row['Option_c']?.toString().trim() || '',
    optionD: row['option_D']?.toString().trim() || row['Obtion_d']?.toString().trim() || row['Option_d']?.toString().trim() || '',
    optionE: row['option_E']?.toString().trim() || row['Obtion_e']?.toString().trim() || row['Option_e']?.toString().trim() || '',
    correctAnswer: row['correct_answer']?.toString().trim() || row['Correct_answer']?.toString().trim() || '',
    questionType: mapQuestionType(row['question_type']?.toString().trim() || row['Question_type']?.toString().trim()),
    masterTag: row['master_tag']?.toString().trim() || row['Master_tag']?.toString().trim() || '',
    mainTag: row['main_tag']?.toString().trim() || row['Main_tag']?.toString().trim() || '',
    preTag: row['pretag']?.toString().trim() || row['Pre_tag']?.toString().trim() || '',
    subTag: row['sub_tag']?.toString().trim() || row['Sub_tag']?.toString().trim() || '',
    level: mapLevel(row['difficulty_level']?.toString().trim() || row['Level']?.toString().trim()),
    year,
    term,
    unit,
    hash: '',
  };

  question.hash = generateQuestionHash(question);
  return question;
}

function mapQuestionType(type: string | undefined): string {
  if (!type) return 'mcq';
  const lowerType = type.toLowerCase();
  if (lowerType.includes('true') || lowerType.includes('false') || lowerType === 'tf') return 'true_false';
  if (lowerType.includes('fill') || lowerType.includes('blank')) return 'fill_blank';
  return 'mcq';
}

function mapLevel(level: string | undefined): string {
  if (!level) return 'medium';
  const lowerLevel = level.toLowerCase();
  if (lowerLevel.includes('beginner') || lowerLevel === '1' || lowerLevel === 'e') return 'easy';
  if (lowerLevel.includes('advanced') || lowerLevel === '3' || lowerLevel === 'h') return 'hard';
  return 'medium';
}

function extractInfoFromPath(filePath: string) {
  // Expected path format: .../1_SEC/1_Term/Unit_1.xlsx
  const parts = filePath.split(path.sep);
  const fileName = parts.pop() || ''; // Unit_1.xlsx
  const termFolder = parts.pop() || ''; // 1_Term
  const yearFolder = parts.pop() || ''; // 1_SEC

  const yearMatch = yearFolder.match(/^(\d+)/);
  const termMatch = termFolder.match(/^(\d+)/);
  const unitMatch = fileName.match(/Unit_(\d+)/i);

  const year = yearMatch ? parseInt(yearMatch[1], 10) : 0;
  const term = termMatch ? parseInt(termMatch[1], 10) : 0;
  const unit = unitMatch ? parseInt(unitMatch[1], 10) : 0;

  return { year, term, unit };
}

async function processFile(filePath: string): Promise<{ imported: number, skipped: number, errors: number }> {
    const { year, term, unit } = extractInfoFromPath(filePath);
    console.log(`\n📂 Processing: ${filePath}`);
    console.log(`   └─ Derived Info -> Year: ${year || 'Unknown'}, Term: ${term || 'Unknown'}, Unit: ${unit || 'Unknown'}`);

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(worksheet);

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        try {
            const question = mapRowToQuestion(row, year, term, unit);
            if (!question.text) {
                skipped++;
                continue;
            }

            // Note: we're ignoring QuestionModel.create result, we just want it done or skipped on collision
            await QuestionModel.create(question);
            imported++;
        } catch (error: any) {
            // 11000 is Mongo's Duplicate Key Error
            if (error.code === 11000) {
                skipped++;
            } else {
                errors++;
                console.error(`❌ Row ${i + 2}: Error -`, error.message);
            }
        }
    }
    console.log(`   ✅ Imported: ${imported} | ⏭️  Skipped: ${skipped} | ❌ Errors: ${errors}`);
    return { imported, skipped, errors };
}

async function startImport(basePath: string) {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    let totalImported = 0;
    let totalSkipped = 0;
    let totalErrors = 0;

    function walkDirectory(dir: string): string[] {
        let results: string[] = [];
        try {
            const list = fs.readdirSync(dir);
            list.forEach((file) => {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);
                if (stat && stat.isDirectory()) {
                    // Prevent descending into heavy or irrelevant directories
                    if(!['node_modules', '.git', '.vscode', 'stmp-t-front'].includes(file)) {
                        results = results.concat(walkDirectory(filePath));
                    }
                } else {
                    // Target Excel files likely inside `1_SEC/1_Term` etc.
                    if (filePath.endsWith('.xlsx')) {
                        // Check if it fits the _SEC and _Term patterns or is a Unit file
                        const isUnitFile = !!filePath.match(/Unit_\d+\.xlsx/i);
                        const hasSecAndTerm = filePath.match(/\d+_SEC/i) && filePath.match(/\d+_Term/i);
                        if (isUnitFile || hasSecAndTerm) {
                            results.push(filePath);
                        }
                    }
                }
            });
        } catch (e) {
            console.error(`Skipping unreadable dir. -> ${dir}`);
        }
        return results;
    }

    const filesToProcess = walkDirectory(basePath);
    console.log(`📊 Found ${filesToProcess.length} Excel files to process from ${basePath}`);

    for (const file of filesToProcess) {
        const stats = await processFile(file);
        totalImported += stats.imported;
        totalSkipped += stats.skipped;
        totalErrors += stats.errors;
    }

    console.log('\n==================================');
    console.log('📊 FINAL IMPORT SUMMARY:');
    console.log(`   ✅ Total Imported: ${totalImported}`);
    console.log(`   ⏭️  Total Skipped (duplicates/empty): ${totalSkipped}`);
    console.log(`   ❌ Total Errors: ${totalErrors}`);
    console.log('==================================');

    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
}

const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(process.cwd(), '..');
startImport(targetDir).catch(err => {
    console.error('💥 Import failed:', err);
    process.exit(1);
});

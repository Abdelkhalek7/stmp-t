/**
 * Script to import questions from Excel file into MongoDB
 *
 * Usage: npx ts-node scripts/import-questions.ts <path-to-xlsx-file>
 *
 * Example: npx ts-node scripts/import-questions.ts ../ALL_Modals.xlsx
 */

import * as crypto from 'crypto';
import * as mongoose from 'mongoose';
import * as XLSX from 'xlsx';
import * as path from 'path';

// MongoDB connection string - update this or use environment variable
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/stmp-t';

// Question schema definition (matching the NestJS schema)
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
      default: 'medium',
    },
    year: { type: Number },
    term: { type: Number },
    unit: { type: Number },
    chapter: { type: Number },
    source: { type: String },
    grade: { type: Number },
    hash: { type: String, unique: true },
  },
  { timestamps: true },
);

// Create unique index on hash
questionSchema.index({ hash: 1 }, { unique: true });

const QuestionModel = mongoose.model('QuestionBank', questionSchema);

// Generate a hash for uniqueness check based on question content
function generateQuestionHash(question: any): string {
  const content = [
    question.text,
    question.optionA,
    question.optionB,
    question.optionC,
    question.optionD,
    question.optionE,
    question.correctAnswer,
  ]
    .join('|')
    .toLowerCase()
    .trim();

  return crypto.createHash('md5').update(content).digest('hex');
}

// Map Excel row to question object
function mapRowToQuestion(row: any): any {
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
    source: row['Source']?.toString().trim() || row['source']?.toString().trim() || '',
    grade: row['Grade'] ? Number(row['Grade']) : undefined,
    term: row['Term'] ? Number(row['Term']) : undefined,
    year: row['Year'] ? Number(row['Year']) : undefined,
    unit: row['Unit'] ? Number(row['Unit']) : undefined,
    chapter: row['Chapter'] ? Number(row['Chapter']) : undefined,
    hash: '',
  };

  question.hash = generateQuestionHash(question);
  return question;
}

// Map question type from Excel to enum value
function mapQuestionType(type: string): string {
  if (!type) return 'mcq';

  const lowerType = type.toLowerCase();
  if (
    lowerType.includes('true') ||
    lowerType.includes('false') ||
    lowerType === 'tf'
  ) {
    return 'true_false';
  }
  if (lowerType.includes('fill') || lowerType.includes('blank')) {
    return 'fill_blank';
  }
  return 'mcq';
}

// Map level from Excel to enum value
function mapLevel(level: string): string {
  if (!level) return 'medium';

  const lowerLevel = level.toLowerCase();
  if (
    lowerLevel.includes('beginner') ||
    lowerLevel === '1' ||
    lowerLevel === 'e'
  ) {
    return 'easy';
  }
  if (
    lowerLevel.includes('advanced') ||
    lowerLevel === '3' ||
    lowerLevel === 'h'
  ) {
    return 'hard';
  }
  return 'medium';
}

async function importQuestions(filePath: string): Promise<void> {
  console.log('📂 Reading Excel file:', filePath);

  // Resolve file path
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  // Read Excel file
  const workbook = XLSX.readFile(absolutePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // Convert to JSON
  const rows: any[] = XLSX.utils.sheet_to_json(worksheet);

  console.log(`📊 Found ${rows.length} rows in the Excel file`);

  if (rows.length === 0) {
    console.log('⚠️ No data found in the Excel file');
    return;
  }

  // Show first row headers for debugging
  console.log('📋 Excel columns:', Object.keys(rows[0]));

  // Connect to MongoDB
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    try {
      const question = mapRowToQuestion(row);

      // Skip rows without question text
      if (!question.text) {
        console.log(`⚠️ Row ${i + 2}: Skipping - no question text`);
        skipped++;
        continue;
      }

      // Try to insert (will fail if duplicate due to unique index)
      await QuestionModel.create(question);
      imported++;

      if (imported % 100 === 0) {
        console.log(`📥 Imported ${imported} questions...`);
      }
    } catch (error: any) {
      if (error.code === 11000) {
        // Duplicate key error - question already exists
        skipped++;
      } else {
        console.error(`❌ Row ${i + 2}: Error -`, error.message);
        errors++;
      }
    }
  }

  console.log('\n📊 Import Summary:');
  console.log(`   ✅ Imported: ${imported}`);
  console.log(`   ⏭️  Skipped (duplicates): ${skipped}`);
  console.log(`   ❌ Errors: ${errors}`);
  console.log(`   📝 Total processed: ${rows.length}`);

  // Disconnect from MongoDB
  await mongoose.disconnect();
  console.log('\n🔌 Disconnected from MongoDB');
}

// Main execution
const filePath = process.argv[2];

if (!filePath) {
  console.error('❌ Please provide the path to the Excel file');
  console.error(
    'Usage: npx ts-node scripts/import-questions.ts <path-to-xlsx-file>',
  );
  console.error(
    'Example: npx ts-node scripts/import-questions.ts ../ALL_Modals.xlsx',
  );
  process.exit(1);
}

importQuestions(filePath)
  .then(() => {
    console.log('✨ Import completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Import failed:', error);
    process.exit(1);
  });

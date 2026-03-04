/**
 * Script to import questions from Full_Unites.xlsx into MongoDB
 *
 * Excel columns:
 *   question_text, option_A, option_B, option_C, option_D, (option_E),
 *   correct_answer, Level, master_tag, main_tag, pretag, sub_tag,
 *   Source, Grade, Term
 *
 * Usage:
 *   npx ts-node scripts/import-full-unites.ts <path-to-xlsx>
 *
 * Example:
 *   npx ts-node scripts/import-full-unites.ts ../Full_Unites.xlsx
 */

import * as crypto from 'crypto';
import * as mongoose from 'mongoose';
import * as XLSX from 'xlsx';
import * as path from 'path';

// MongoDB connection string
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/stmp-t';

// Question schema (must match the NestJS schema)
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
    level: { type: String, default: 'medium' },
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

questionSchema.index({ hash: 1 }, { unique: true });

const QuestionModel = mongoose.model('QuestionBank', questionSchema);

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/** Generate hash for duplicate detection */
function generateQuestionHash(q: any): string {
  const content = [
    q.text,
    q.optionA,
    q.optionB,
    q.optionC,
    q.optionD,
    q.optionE,
    q.correctAnswer,
  ]
    .join('|')
    .toLowerCase()
    .trim();

  return crypto.createHash('md5').update(content).digest('hex');
}

/**
 * Map Level string from Excel to stored value.
 * We store the lowercase version directly so we keep the rich labels.
 *   Beginner   → beginner
 *   Intermediate → intermediate
 *   Advanced   → advanced
 */
function mapLevel(raw: string | undefined): string {
  if (!raw) return 'intermediate';
  const l = raw.toString().trim().toLowerCase();
  if (l.includes('beginner') || l === 'easy' || l === '1') return 'beginner';
  if (l.includes('advanced') || l === 'hard' || l === '3') return 'advanced';
  return 'intermediate'; // default for "Intermediate" and unknown
}

/**
 * Extract a numeric unit number from the main_tag text.
 *   "Unit one"   → 1
 *   "Unit Two"   → 2
 *   "Unit Three" → 3
 *   "Modul One"  → 1   (treated as module, still extract the number)
 *   "Review One" → 1
 *   "Unit 4"     → 4
 *   null / empty → undefined
 */
function extractUnitNumber(mainTag: string | undefined): number | undefined {
  if (!mainTag) return undefined;
  const text = mainTag.toString().trim().toLowerCase();

  // Try numeric match first: "unit 4", "modul 2"
  const numericMatch = text.match(/(\d+)/);
  if (numericMatch) return parseInt(numericMatch[1], 10);

  // Word-to-number map
  const wordMap: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
  };

  for (const [word, num] of Object.entries(wordMap)) {
    if (text.includes(word)) return num;
  }

  return undefined;
}

/** Map one Excel row → question document */
function mapRowToQuestion(row: any): any {
  const text = (row['question_text'] ?? '').toString().trim();
  const optionA = (row['option_A'] ?? '').toString().trim();
  const optionB = (row['option_B'] ?? '').toString().trim();
  const optionC = (row['option_C'] ?? '').toString().trim();
  const optionD = (row['option_D'] ?? '').toString().trim();
  const optionE = (row['option_E'] ?? '').toString().trim();
  const correctAnswer = (row['correct_answer'] ?? '').toString().trim();

  const masterTag = (row['master_tag'] ?? '').toString().trim();
  const mainTag = (row['main_tag'] ?? '').toString().trim();
  const preTag = (row['pretag'] ?? '').toString().trim();
  const subTag = (row['sub_tag'] ?? '').toString().trim();
  const source = (row['Source'] ?? '').toString().trim();

  const gradeRaw = row['Grade'];
  const termRaw = row['Term'];
  const grade = gradeRaw != null ? Number(gradeRaw) : undefined;
  const term = termRaw != null ? Number(termRaw) : undefined;

  const level = mapLevel(row['Level']?.toString());
  const unit = extractUnitNumber(mainTag);

  const question: any = {
    text,
    optionA,
    optionB,
    optionC,
    optionD,
    optionE: optionE || undefined,
    correctAnswer,
    questionType: 'mcq', // All questions in this file are MCQ
    masterTag: masterTag || undefined,
    mainTag: mainTag || undefined,
    preTag: preTag || undefined,
    subTag: subTag || undefined,
    level,
    year: grade, // Grade maps to year (academic year / grade level)
    term,
    unit,
    source: source || undefined,
    grade,
  };

  question.hash = generateQuestionHash(question);
  return question;
}

// ---------------------------------------------------------------------------
// Main import function
// ---------------------------------------------------------------------------

async function importQuestions(filePath: string): Promise<void> {
  console.log('📂 Reading Excel file:', filePath);

  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  const workbook = XLSX.readFile(absolutePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  const rows: any[] = XLSX.utils.sheet_to_json(worksheet);

  console.log(`📊 Found ${rows.length} rows in sheet "${sheetName}"`);

  if (rows.length === 0) {
    console.log('⚠️ No data found in the Excel file');
    return;
  }

  console.log('📋 Excel columns:', Object.keys(rows[0]));

  // Show a sample row for verification
  const sample = mapRowToQuestion(rows[0]);
  console.log('\n🔍 Sample mapped question:');
  console.log(JSON.stringify(sample, null, 2));
  console.log('');

  // Connect to MongoDB
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < rows.length; i++) {
    try {
      const question = mapRowToQuestion(rows[i]);

      if (!question.text) {
        console.log(`⚠️ Row ${i + 2}: Skipping — no question text`);
        skipped++;
        continue;
      }

      await QuestionModel.create(question);
      imported++;

      if (imported % 100 === 0) {
        console.log(`📥 Imported ${imported} questions...`);
      }
    } catch (error: any) {
      if (error.code === 11000) {
        skipped++;
      } else {
        console.error(`❌ Row ${i + 2}: Error —`, error.message);
        errors++;
      }
    }
  }

  console.log('\n📊 Import Summary:');
  console.log(`   ✅ Imported: ${imported}`);
  console.log(`   ⏭️  Skipped (duplicates): ${skipped}`);
  console.log(`   ❌ Errors: ${errors}`);
  console.log(`   📝 Total processed: ${rows.length}`);

  await mongoose.disconnect();
  console.log('\n🔌 Disconnected from MongoDB');
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

const filePath = process.argv[2];

if (!filePath) {
  console.error('❌ Please provide the path to the Excel file');
  console.error(
    'Usage: npx ts-node scripts/import-full-unites.ts <path-to-xlsx>',
  );
  console.error(
    'Example: npx ts-node scripts/import-full-unites.ts ../Full_Unites.xlsx',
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

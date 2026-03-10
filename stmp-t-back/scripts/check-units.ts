import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const count = await db.collection('questionbanks').countDocuments({
    grade: 1,
    term: 1,
    unit: { $in: [1, 2] }
  });
  console.log(`Found ${count} regular questions in the database for grade 1, term 1, units 1 and 2.`);
  process.exit(0);
}
check();

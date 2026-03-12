import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const qs = await db.collection('questionbanks').find({ 
    masterTag: { $regex: 'novel', $options: 'i' },
    year: 1,
    term: 1,
    $or: [
      { subTag: { $in: ["Chapter One", "Chapter Two"] } }
    ]
  }).toArray();
  
  console.log(`Found ${qs.length} questions`);
  if (qs.length > 0) {
    console.log(qs[0]);
  }
  process.exit(0);
}
check();

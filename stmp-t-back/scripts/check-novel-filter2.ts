import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const qs = await db.collection('questionbanks').aggregate([
    { $match: { masterTag: { $regex: 'novel', $options: 'i' }, subTag: { $in: ["Chapter One", "Chapter Two"] } } },
    { $group: { _id: { year: "$year", term: "$term" }, count: { $sum: 1 } } }
  ]).toArray();
  
  console.log('Chapter 1 and 2 distributions:');
  console.dir(qs);
  process.exit(0);
}
check();

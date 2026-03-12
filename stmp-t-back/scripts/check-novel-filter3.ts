import mongoose from 'mongoose';
import fs from 'fs';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const qs = await db.collection('questionbanks').aggregate([
    { $match: { masterTag: { $regex: 'novel', $options: 'i' }, subTag: { $in: ["Chapter One", "Chapter Two"] } } },
    { $group: { _id: { year: "$year", term: "$term" }, count: { $sum: 1 } } }
  ]).toArray();
  
  fs.writeFileSync('out3.json', JSON.stringify(qs, null, 2), 'utf8');
  process.exit(0);
}
check();

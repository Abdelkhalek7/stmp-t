
import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const novelQs = await db.collection('questionbanks').aggregate([
    { $match: { masterTag: { $regex: 'novel', $options: 'i' } } },
    { $group: { _id: { year: "$year", term: "$term" }, count: { $sum: 1 } } }
  ]).toArray();
  console.log('Novel questions by Year and Term:');
  console.dir(novelQs);

  const tags = await db.collection('questionbanks').aggregate([
    { $match: { masterTag: { $regex: 'novel', $options: 'i' } } },
    { $group: { _id: { masterTag: "$masterTag", mainTag: "$mainTag", preTag: "$preTag" }, count: { $sum: 1 } } }
  ]).toArray();
  console.log('Novel questions by Tags:');
  console.dir(tags, { depth: null });
  process.exit(0);
}
check();

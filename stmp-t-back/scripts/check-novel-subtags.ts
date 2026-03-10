import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  
  const subTags = await db.collection('questionbanks').aggregate([
    { $match: { masterTag: { $regex: 'novel', $options: 'i' } } },
    { $group: { _id: "$subTag", count: { $sum: 1 } } },
    { $sort: { _id: 1 }}
  ]).toArray();
  
  console.log('Novel questions by subTag (chapters?):');
  console.dir(subTags, {depth: null});
  process.exit(0);
}
check();

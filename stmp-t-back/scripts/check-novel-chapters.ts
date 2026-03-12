import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const withChapter = await db.collection('questionbanks').countDocuments({ masterTag: { $regex: 'novel', $options: 'i' }, chapter: { $exists: true, $ne: null } });
  console.log('Novel questions with chapter:', withChapter);
  process.exit(0);
}
check();

import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const novelRegex = await db.collection('questionbanks').countDocuments({ masterTag: { $regex: 'novel', $options: 'i' } });
  console.log('Total questions with masterTag novel:', novelRegex);
  const sampleNovel = await db.collection('questionbanks').findOne({ masterTag: { $regex: 'novel', $options: 'i' } });
  console.log('Sample novel question tags & chapters:', {
    masterTag: sampleNovel?.masterTag,
    mainTag: sampleNovel?.mainTag,
    chapter: sampleNovel?.chapter,
    term: sampleNovel?.term,
  });
  
  const allTags = await db.collection('questionbanks').distinct('masterTag');
  console.log('Distinct masterTags in DB:', allTags);
  
  process.exit(0);
}
check();

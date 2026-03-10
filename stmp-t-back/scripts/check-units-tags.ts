import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const mainTags = await db.collection('questionbanks').distinct('mainTag', { masterTag: { $in: ['Grammar', 'Voca', 'Vocabulary'] }});
  console.log(mainTags);
  process.exit(0);
}
check();

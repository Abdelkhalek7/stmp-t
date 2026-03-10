import mongoose from 'mongoose';
import fs from 'fs';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const mainTags = await db.collection('questionbanks').distinct('mainTag', { masterTag: { $in: ['Grammar', 'Voca', 'Vocabulary'] }});
  fs.writeFileSync('out-tags.json', JSON.stringify(mainTags, null, 2), 'utf8');
  process.exit(0);
}
check();

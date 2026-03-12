import mongoose from 'mongoose';
import fs from 'fs';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  const q = await db.collection('questionbanks').findOne({ masterTag: "Grammar" });
  
  fs.writeFileSync('out5.json', JSON.stringify(q, null, 2), 'utf8');
  process.exit(0);
}
check();

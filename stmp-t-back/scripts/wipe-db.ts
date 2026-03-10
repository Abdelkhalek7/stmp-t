import mongoose from 'mongoose';

async function wipeAndReimport() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  console.log('🔗 Connected to MongoDB');

  const result = await mongoose.connection.db!.collection('questionbanks').deleteMany({});
  console.log('🗑️ Deleted ' + result.deletedCount + ' questions from the database.');

  process.exit(0);
}

wipeAndReimport().catch(console.error);

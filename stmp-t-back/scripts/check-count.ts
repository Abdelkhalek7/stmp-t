import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const count = await mongoose.connection.db!.collection('questionbanks').countDocuments();
  console.log('Total Questions in questionbanks:', count);
  process.exit(0);
}
check();

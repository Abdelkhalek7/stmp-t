import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const questions = await mongoose.connection.db!.collection('questionbanks').find({}).limit(5).toArray();
  console.log('Sample Questions:', JSON.stringify(questions, null, 2));
  
  const novelCount = await mongoose.connection.db!.collection('questionbanks').countDocuments({ masterTag: { $regex: 'novel', $options: 'i' } });
  console.log('Novel count:', novelCount);

  const unitCount = await mongoose.connection.db!.collection('questionbanks').countDocuments({ unit: { $exists: true, $ne: null } });
  console.log('Unit count:', unitCount);

  process.exit(0);
}
check();

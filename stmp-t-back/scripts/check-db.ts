import mongoose from 'mongoose';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const colls = await mongoose.connection.db!.listCollections().toArray();
  console.log('Collections:', colls.map(c => c.name));
  const users = await mongoose.connection.db!.collection('users').find({}).toArray();
  console.log('Users:', users.map(u => ({ email: u.email, role: u.role, password: u.password.substring(0, 10) + '...' })));
  process.exit(0);
}
check();

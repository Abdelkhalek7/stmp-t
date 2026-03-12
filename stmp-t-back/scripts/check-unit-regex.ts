import mongoose from 'mongoose';
import fs from 'fs';

async function check() {
  await mongoose.connect('mongodb://localhost:27017/stmp-t');
  const db = mongoose.connection.db!;
  
  const units = [1, 2];
  const unitWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const unitPatterns = units.filter(u => unitWords[u]).map(u => `unit ${unitWords[u]}`).join('|');
      
  const unitCondition = {
    $or: [
      { unit: { $in: units } },
      { mainTag: { $regex: `^(${unitPatterns})$`, $options: 'i' } }
    ]
  };

  const dbFilter = { grade: 1, term: 1, $or: unitCondition.$or };
  
  const count = await db.collection('questionbanks').countDocuments(dbFilter);
  console.log(`Matched ${count} questions for unit regex ${unitPatterns}`);
  
  if (count === 0) {
     const matchingJustGrade = await db.collection('questionbanks').find({grade: 1, term: 1}).limit(2).toArray();
     fs.writeFileSync('out6.json', JSON.stringify(matchingJustGrade, null, 2), 'utf8');
     console.log('Saved 2 random grade 1 term 1 questions to out6.json for inspection');
  }

  process.exit(0);
}
check();

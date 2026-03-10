import fs from 'fs';

fetch('http://127.0.0.1:3005/api/exams', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OWFkZWFmZTc5ZDlmN2E1NzRjMmVhOTEiLCJlbWFpbCI6ImFkbWluQHN0bXAuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzczMDA2MzUxLCJleHAiOjE3NzM2MTExNTF9.nx4uIl8c1XUvHFM8duntdVoNIQzXf5gtJxsPl1FN71s'
  },
  body: JSON.stringify({
    title: 'Combined Exam Final Test',
    type: 'customized',
    duration: 60,
    numberOfQuestions: 10,
    numberOfNovelQuestions: 2,
    level: 'all',
    category: 'both',
    units: [1, 2],
    chapters: [1, 2],
    year: 1,
    term: 1
  })
}).then(r => r.json().then(j => {
  fs.writeFileSync('out7.json', JSON.stringify({status: r.status, body: j}, null, 2));
  console.log('Saved respons to out7.json');
})).catch(console.error);

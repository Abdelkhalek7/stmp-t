const fs = require('fs');
const XLSX = require('xlsx');

const workbook = XLSX.readFile('../Units_1_sec_1_term.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

console.log('File:', '../Units_1_sec_1_term.xlsx');
console.log('Columns:', Object.keys(rows[0] || {}));
console.log('First Row:', JSON.stringify(rows[0], null, 2));

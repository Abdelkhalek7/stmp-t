import * as XLSX from 'xlsx';
import * as path from 'path';

const file = process.argv[2] || '../Units_1_sec_1_term.xlsx';
const absolutePath = path.resolve(process.cwd(), file);
const workbook = XLSX.readFile(absolutePath);
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
console.log('File:', file);
console.log('Columns:', Object.keys(rows[0] || {}));
console.log('First Row:', JSON.stringify(rows[0], null, 2));

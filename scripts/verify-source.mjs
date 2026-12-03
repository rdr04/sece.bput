import fs from 'node:fs';
import crypto from 'node:crypto';
const files=JSON.parse(fs.readFileSync('docs/source-integrity.json','utf8'));
for(const [file,expected] of Object.entries(files)){
 const actual=crypto.createHash('sha256').update(fs.readFileSync('SECE-Final-UI/'+file)).digest('hex');
 if(actual!==expected)throw new Error('Reference changed: '+file);
}
console.log(`${Object.keys(files).length} reference files unchanged (SHA-256).`);

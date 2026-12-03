import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const skip = new Set(['node_modules','.git','.next','.security-private']);
export function walk(dir) { return fs.existsSync(dir) ? fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => skip.has(e.name) ? [] : e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name).replaceAll('\\','/')]) : []; }
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const manifest = JSON.parse(fs.readFileSync('docs/backend/public-assets.json','utf8'));
const errors=[];
for(const file of walk('public')) {
 if(manifest[file]!==hash(file)) errors.push(`${file}: unapproved public asset or changed content`);
 if(/\.(?:env|sql|bak|map|zip|xlsx|pem|key)$/i.test(file)) errors.push(`${file}: forbidden public extension`);
 if(file.endsWith('.csv')) {
  const lines=fs.readFileSync(file,'utf8').trim().split(/\r?\n/);
  if(lines[0]!=='registration_number,full_name'||lines.slice(1).some(l=>!/^DEMO[A-Z0-9]+,Sample [A-Za-z ]+$/.test(l))) errors.push(`${file}: non-fictional CSV`);
 }
}
for(const file of Object.keys(manifest)) if(!fs.existsSync(file)) errors.push(`${file}: approved asset missing`);
const secretPatterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, /sb_secret_[A-Za-z0-9_-]{20,}/, /(?:sk_live_|AKIA)[A-Za-z0-9]{16,}/, /postgres(?:ql)?:\/\/[^\s:'"]+:[^\s@'"]+@/, /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}/];
let count=0;
for(const file of walk('.')) {
 if(/\.(png|webp|jpg|woff2?|mp4|ico)$/i.test(file)||file.includes('package-lock.json'))continue;
 const value=fs.readFileSync(file,'utf8'); count++;
 if(secretPatterns.some(p=>p.test(value))) errors.push(`${file}: potential credential (value withheld)`);
 if(/(?:^|\/)\.env(?:\.|$)/.test(file)&&!file.endsWith('.env.example')) errors.push(`${file}: private environment file requires deployment exclusion`);
}
if(process.argv.includes('--build')) {
 if(!fs.existsSync('.next/BUILD_ID'))errors.push('Production build missing');
 const built=(dir)=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?built(path.join(dir,e.name)):[path.join(dir,e.name)]):[];
 for(const file of [...built('.next/static'),...built('out'),...built('dist')]) {
  if(/\.(map|csv|sql|bak|env|pem|key)$/i.test(file))errors.push(`${file}: forbidden deployed artifact`);
  if(/\.(js|html|json|txt)$/.test(file)) {const value=fs.readFileSync(file,'utf8');if(secretPatterns.some(p=>p.test(value))||/sece-student-session|sece-final-ui-demo-v2/.test(value))errors.push(`${file}: sensitive or demo bundle content`);}
 }
}
console.log(JSON.stringify({scannedTextFiles:count,publicAssets:Object.keys(manifest).length,errors},null,2));
process.exitCode=errors.length?1:0;

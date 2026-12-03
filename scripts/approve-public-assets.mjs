import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name).replaceAll('\\','/')]);
fs.writeFileSync('docs/backend/public-assets.json',JSON.stringify(Object.fromEntries(walk('public').map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')])),null,2));

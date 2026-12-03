import sharp from 'sharp';
import {readdir,mkdir,stat,writeFile} from 'node:fs/promises';
const dir='public/Volunteers';await mkdir(`${dir}/optimized`,{recursive:true});const manifest={};
for(const file of (await readdir(dir)).filter(f=>/\.jpe?g$/i.test(f))){
 const stem=file.replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9_-]/g,'-');
 const record={originalBytes:(await stat(`${dir}/${file}`)).size};
 for(const [label,width] of [['small',360],['large',720]]){
  const name=`${stem}-${width}.webp`;await sharp(`${dir}/${file}`).rotate().resize({width,withoutEnlargement:true}).webp({quality:82}).toFile(`${dir}/optimized/${name}`);
  record[label]=`/Volunteers/optimized/${name}`;record[`${label}Bytes`]=(await stat(`${dir}/optimized/${name}`)).size;
 }
 manifest[`/Volunteers/${file}`]=record;
}
await writeFile('src/features/website/volunteer-media.json',JSON.stringify(manifest,null,2));
await writeFile('artifacts/scroll-audit/volunteer-media.json',JSON.stringify(manifest,null,2));
console.log(Object.values(manifest).reduce((s,m)=>({original:s.original+m.originalBytes,large:s.large+m.largeBytes,small:s.small+m.smallBytes}),{original:0,large:0,small:0}));

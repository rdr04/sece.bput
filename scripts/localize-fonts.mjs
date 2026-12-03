import {readFile,mkdir,writeFile} from 'node:fs/promises';
const dir='public/fonts/sece';await mkdir(dir,{recursive:true});
let css=await readFile('artifacts/scroll-audit/google-fonts.css','utf8');
const urls=[...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g))];
await Promise.all(urls.map(async(url,i)=>{
 const response=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`${response.status} ${url}`);
 const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length<1000)throw Error(`Invalid font: ${url}`);
 const name=`font-${String(i+1).padStart(2,'0')}.ttf`;await writeFile(`${dir}/${name}`,bytes);
 css=css.split(url).join(`/fonts/sece/${name}`);
}));
await Promise.all(['bricolagegrotesque','instrumentserif','sora'].map(async family=>{
 const response=await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`License unavailable: ${family}`);await writeFile(`${dir}/${family}-OFL.txt`,await response.text());
}));
await writeFile(`${dir}/fonts.css`,css);console.log(`Saved ${urls.length} fonts with licenses.`);

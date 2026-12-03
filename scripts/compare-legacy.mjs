import { chromium } from '@playwright/test';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
const out='docs/readiness-evidence';await mkdir(out,{recursive:true});
const browser=await chromium.launch();const results=[];
for (const [slug,year,id] of [['rudra-prasad-dutta',2024,'preview-ts-2024'],['biswajit-lenka',2023,'preview-gs-2023']]) {
 for(const [label,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
  for(const source of ['reference','next']) {
   const page=await browser.newPage({viewport:{width,height}});
   if(source==='reference') {
    await page.route('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/*',async route=>route.fulfill({body:await readFile('node_modules/gsap/dist/'+new URL(route.request().url()).pathname.split('/').at(-1)),contentType:'text/javascript'}));
    await page.goto('file:///C:/Users/rudra/Downloads/sece-legacy-ece-build%20(1).html#batch/'+year+'/student/'+id,{waitUntil:'load'});
   }else await page.goto('http://127.0.0.1:3101/dev/legacy?profile='+slug);
   await page.locator('.badge-turn').waitFor();await page.waitForTimeout(5100);
   await page.locator('.badge-stage').screenshot({path:`${out}/${slug}-${label}-${source}-identity.png`});
   results.push({slug,label,source,geometry:await page.locator('.badge-stage').evaluate(stage=>Object.fromEntries(['badge-stage','badge-assembly','identity-drop','badge-turn','profile-name'].map(c=>{const e=c==='badge-stage'?stage:stage.querySelector('.'+c);const r=e.getBoundingClientRect();return [c,{width:r.width,height:r.height}]})))});
   await page.close();
  }
 }
}
await writeFile(out+'/reference-comparison.json',JSON.stringify(results,null,2));await browser.close();

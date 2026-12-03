import { chromium } from '@playwright/test';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
const out='docs/readiness-evidence'; await mkdir(out,{recursive:true});
const browser=await chromium.launch();const results=[];
for (const [slug,year,id] of [['rudra-prasad-dutta',2024,'preview-ts-2024'],['biswajit-lenka',2023,'preview-gs-2023']]) {
 for(const [label,width,height] of [['desktop',1440,900],['tall-desktop',1440,1080],['tablet',768,1024],['mobile',390,844]]) {
  const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:3101/dev/legacy?profile=${slug}`,{waitUntil:'domcontentloaded'});
  await page.locator('.badge-turn').waitFor();await page.waitForTimeout(5000);
  await page.screenshot({path:`${out}/${slug}-${label}.png`,fullPage:true});
  await page.getByRole('button',{name:/Flip card/}).click();await page.waitForTimeout(1000);
  const rear=await page.locator('.badge-rear').evaluate(e=>getComputedStyle(e).opacity);
  await page.getByRole('button',{name:/Replay/}).click();await page.waitForTimeout(5000);
  results.push({slug,label,errors,rearAfterFlip:rear,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});
  await page.close();
 }
}
await writeFile(`${out}/profiles.json`,JSON.stringify(results,null,2));await browser.close();

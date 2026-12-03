import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch();
const page = await browser.newPage(); const messages=[];
page.on('console',m=>{if(m.type()==='error')messages.push(m.text())});page.on('pageerror',e=>messages.push(e.message));
await page.goto('http://127.0.0.1:3101/',{waitUntil:'domcontentloaded'});await page.waitForTimeout(4000);
await writeFile('docs/hydration-diagnosis.txt',messages.join('\n\n'));
await browser.close();

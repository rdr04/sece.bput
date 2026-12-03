import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const phase=process.argv[2]||'before',out=`artifacts/scroll-audit/fullscreen-${phase}`;await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:false,args:['--window-size=1440,900']}),page=await browser.newPage({viewport:null});
const cdp=await page.context().newCDPSession(page);await page.goto('http://localhost:3217');await page.waitForFunction(()=>window.__lenis&&window.ScrollTrigger?.getAll().some(t=>t.trigger?.id==='hero'));await page.waitForTimeout(2500);
const {windowId}=await cdp.send('Browser.getWindowForTarget');
const modes=[['communities','#cm-shell'],['events','#ev-stage'],['volunteers','.ec-volunteers']];const results=[];
async function sample(selector){return page.evaluate(selector=>{const root=document.querySelector(selector),r=root.getBoundingClientRect(),t=window.ScrollTrigger.getAll().find(t=>t.trigger===root),stage=root.querySelector('#cm-stage');const start=t?t.start:r.top+scrollY;const distance=t?t.end-t.start:stage?root.offsetHeight-stage.offsetHeight:root.offsetHeight;return {scrollY,viewport:{width:innerWidth,height:innerHeight},start,distance,progress:(scrollY-start)/distance,rect:r.toJSON(),community:document.querySelector('#communities').dataset.activeCommunity,event:document.querySelector('.ev-current').textContent,overflow:document.documentElement.scrollWidth-innerWidth,detached:window.ScrollTrigger.getAll().filter(t=>!t.trigger?.isConnected).length};},selector);}
for(const [name,selector] of modes){
 await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}});await cdp.send('Browser.setWindowBounds',{windowId,bounds:{width:1440,height:900}});await page.waitForTimeout(1000);
 let geom=await sample(selector);await page.evaluate(y=>window.__lenis.scrollTo(y,{immediate:true,force:true}),geom.start+geom.distance*.5);await page.waitForTimeout(1300);
 const before=await sample(selector);await page.screenshot({path:`${out}/${name}-normal.png`});
 await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'fullscreen'}});await page.waitForTimeout(1500);
 const fullscreen=await sample(selector),fullWindow=await cdp.send('Browser.getWindowForTarget');await page.screenshot({path:`${out}/${name}-fullscreen.png`});
 await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}});await page.waitForTimeout(1500);
 const restored=await sample(selector);await page.screenshot({path:`${out}/${name}-restored.png`});
 results.push({name,before,fullscreen,fullWindow,restored,progressDrift:Math.abs(fullscreen.progress-before.progress),restoreDrift:Math.abs(restored.progress-before.progress)});
 console.log(name,results.at(-1));await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
}
await browser.close();

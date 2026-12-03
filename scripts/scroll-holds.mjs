import {chromium} from 'playwright';
import {writeFile,mkdir} from 'node:fs/promises';
const out='artifacts/scroll-audit/final';await mkdir(`${out}/screenshots/holds`,{recursive:true});
const browser=await chromium.launch(),results=[];
for(const [width,height] of [[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[2560,1080]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<=1024,isMobile:width<=1024});const checks=[];
 await page.goto('http://localhost:3217');await page.waitForFunction(()=>window.__lenis&&window.ScrollTrigger?.getAll().some(t=>t.trigger?.id==='hero'));await page.waitForTimeout(2500);
 const jump=y=>page.evaluate(y=>window.__lenis.scrollTo(y,{immediate:true,force:true}),y);
 const hod=await page.evaluate(()=>{const t=window.ScrollTrigger.getAll().find(t=>t.trigger?.id==='vision');return t?{start:t.start,end:t.end}:null;});
 if(hod)for(const fraction of [0,.5,1,.5]){
  await jump(hod.start+(hod.end-hod.start)*fraction);await page.waitForTimeout(1250);
  const actual=await page.evaluate(()=>{const t=window.ScrollTrigger.getAll().find(t=>t.trigger?.id==='vision');return {trigger:t.progress,animation:t.animation.progress(),rect:t.pin.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth-innerWidth};});
  checks.push({id:`hod-${fraction}`,result:Math.abs(actual.trigger-actual.animation)<.03&&actual.overflow<=1?'PASS':'FAIL',actual});
  await page.screenshot({path:`${out}/screenshots/holds/${width}-hod-${fraction}.png`,scale:'css'});
 }
 for(let chapter=0;chapter<7;chapter++){
  const target=await page.evaluate(index=>{
   const root=document.querySelector('#sece-team'),shell=root.querySelector('.ec-scroll'),scene=root.querySelectorAll('.ec-scene')[index],nav=parseFloat(getComputedStyle(root).getPropertyValue('--ec-nav'));
   if(root.classList.contains('ec-enhanced'))return shell.getBoundingClientRect().top+scrollY-nav+parseFloat(root.style.getPropertyValue('--ec-travel'))*(index+.5)/7;
   const wrapper=scene.parentElement;
   if(wrapper.classList.contains('ec-mobile-sweep-active'))return wrapper.getBoundingClientRect().top+scrollY-nav+(wrapper.offsetHeight-scene.offsetHeight)*.45;
   return scene.getBoundingClientRect().top+scrollY+scene.offsetHeight/2-innerHeight/2;
  },chapter);
  await jump(target);await page.waitForTimeout(450);
  const cards=await page.locator('.ec-scene').nth(chapter).locator('.ec-card').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {rect:r.toJSON(),opacity:+getComputedStyle(e).opacity,visibleWidth:Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))/r.width,visibleHeight:Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/r.height};}));
  checks.push({id:`council-readable-hold-${chapter}`,result:cards.every(c=>c.opacity>.8&&c.visibleWidth>.9&&c.visibleHeight>.65)?'PASS':'FAIL',target,cards});
  await page.screenshot({path:`${out}/screenshots/holds/${width}-council-${chapter}.png`,scale:'css'});
 }
 results.push({width,height,checks});await writeFile(`${out}/hold-results.json`,JSON.stringify(results,null,2));await page.close();console.log(width,checks.filter(c=>c.result==='FAIL').map(c=>c.id));
}
await browser.close();

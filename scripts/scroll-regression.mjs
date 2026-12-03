import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/scroll-audit/final';
await mkdir(`${out}/screenshots`,{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900}});
const results=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
const check=(id,pass,actual)=>{results.push({id,result:pass?'PASS':'FAIL',actual});console.log(id,pass?'PASS':'FAIL');};
async function ready(){await page.waitForFunction(()=>window.__lenis&&window.ScrollTrigger?.getAll().some(t=>t.trigger?.id==='hero'));await page.waitForTimeout(2200);}
async function jump(y){await page.evaluate(y=>window.__lenis.scrollTo(y,{immediate:true,force:true}),y);}
const state=()=>page.evaluate(()=>({triggers:window.ScrollTrigger.getAll().length,detached:window.ScrollTrigger.getAll().filter(t=>!t.trigger?.isConnected).length,engine:!!window.__lenis}));
await page.goto('http://localhost:3217');await ready();
const initial=await state();
const geometry=await page.evaluate(async()=>{
 const root=document.querySelector('#sece-team');let mutations=0;
 const o=new MutationObserver(()=>mutations++);o.observe(root,{attributes:true,attributeFilter:['style','class']});
 window.__lenis.scrollTo(1200,{immediate:true});await new Promise(r=>setTimeout(r,1200));o.disconnect();
 return {mutations,travel:root.style.getPropertyValue('--ec-travel')};
});check('SCROLL-001-navbar-does-not-rebuild-council',geometry.mutations===0,geometry);
for(let i=0;i<3;i++){
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('sece:navigate',{detail:{path:'/events'}})));
 await page.waitForURL('**/events');await page.waitForTimeout(1200);
 const away=await state();check(`route-${i}-away-cleanup`,away.detached===0&&!away.engine,away);
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('sece:navigate',{detail:{path:'/'}})));
 await page.waitForURL('http://localhost:3217/');await ready();
 const back=await state();check(`route-${i}-return`,back.detached===0&&back.engine&&back.triggers===initial.triggers,back);
}
check('SCROLL-002-hydration-errors',errors.length===0,errors);
// Sample every active scrub trigger in both directions; separate initial and settled values.
const maps=await page.evaluate(()=>window.ScrollTrigger.getAll().map((t,i)=>({i,start:t.start,end:t.end,scrub:t.vars.scrub,section:t.trigger?.id||t.trigger?.className})).filter(t=>t.scrub));
const checkpoints=[];
for(const t of maps){
 for(const direction of ['forward','reverse']){
  const fractions=direction==='forward'?[0,.25,.5,.75,1]:[1,.75,.5,.25,0];
  for(const fraction of fractions){
   await jump(t.start+(t.end-t.start)*fraction);await page.waitForTimeout(100);
   const sample=()=>page.evaluate(i=>{const t=window.ScrollTrigger.getAll()[i];return {scroll:window.__lenis.scroll,progress:t.progress,animation:t.animation?.progress(),pin:t.pin?.getBoundingClientRect().toJSON(),spacer:t.spacer?.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth-innerWidth};},t.i);
   const immediate=await sample();await page.waitForTimeout((typeof t.scrub==='number'?t.scrub*1000:0)+150);const settled=await sample();
   checkpoints.push({section:t.section,direction,fraction,immediate,settled});
   check(`scrub-${t.i}-${direction}-${fraction}`,settled.overflow<=1&&Math.abs((settled.animation??settled.progress)-settled.progress)<.03,settled);
  }
 }
 await page.screenshot({path:`${out}/screenshots/trigger-${t.i}.png`});
}
// Council has a native sticky master timeline, so it needs a separate map.
const council=await page.evaluate(()=>{const root=document.querySelector('#sece-team'),shell=root.querySelector('.ec-scroll');return {start:shell.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).getPropertyValue('--ec-nav')),travel:parseFloat(root.style.getPropertyValue('--ec-travel'))};});
const poses=[];
for(const direction of ['forward','reverse'])for(const chapter of (direction==='forward'?[0,1,2,3,4,5,6]:[6,5,4,3,2,1,0])){
 await jump(council.start+council.travel*(chapter+.5)/7);await page.waitForTimeout(350);
 const pose=await page.evaluate(()=>[...document.querySelectorAll('.ec-scene')].map(s=>({opacity:+getComputedStyle(s).opacity,visibility:getComputedStyle(s).visibility,cards:[...s.querySelectorAll('.ec-card')].map(c=>({transform:getComputedStyle(c).transform,opacity:getComputedStyle(c).opacity}))})));
 poses.push({direction,chapter,pose});check(`council-${direction}-${chapter}`,pose[chapter].opacity>.99&&pose.every((p,i)=>i===chapter||p.opacity<.01),pose.map(p=>p.opacity));
 await page.screenshot({path:`${out}/screenshots/council-${direction}-${chapter}.png`});
}
check('council-reversible',poses.slice(0,7).every(p=>JSON.stringify(p.pose)===JSON.stringify(poses.find(x=>x.direction==='reverse'&&x.chapter===p.chapter).pose)),poses);
const beforeResize=await state();
for(let i=0;i<10;i++){await page.setViewportSize({width:i%2?1440:1366,height:900});await page.waitForTimeout(400);}
const afterResize=await state();check('resize-no-detached-triggers',afterResize.detached===0,{beforeResize,afterResize});
await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(700);
check('reduced-motion-inertia-disabled',await page.evaluate(()=>!window.__lenis.options.smoothWheel),await state());
await writeFile(`${out}/regression-results.json`,JSON.stringify({results,errors,checkpoints,poses,limitations:['Headless Chromium; viewport emulation only','Physical touch, F11, browser zoom and physical-device FPS not tested']},null,2));
await browser.close();

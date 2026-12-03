import {chromium} from 'playwright';
import {writeFile,mkdir} from 'node:fs/promises';
const out='artifacts/scroll-audit/final';await mkdir(`${out}/screenshots`,{recursive:true});
const results=[];
for(const channel of ['chromium','msedge']){
 let browser;
 try{browser=await chromium.launch(channel==='chromium'?{}:{channel});}catch(error){results.push({channel,result:'NOT TESTED',reason:error.message});continue;}
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3217');await page.waitForFunction(()=>window.__lenis&&window.ScrollTrigger?.getAll().some(t=>t.trigger?.id==='hero'));await page.waitForTimeout(3000);
 const check=(id,pass,actual)=>results.push({channel,id,result:pass?'PASS':'FAIL',actual});
 const jump=y=>page.evaluate(y=>window.__lenis.scrollTo(y,{immediate:true,force:true}),y);
 const y=()=>page.evaluate(()=>scrollY);
 await page.screenshot({path:`${out}/screenshots/${channel}-hero-settled.png`});
 check('hero-cta-readable',await page.locator('.nh-cta').evaluate(e=>+getComputedStyle(e).opacity>.95),await page.locator('.nh-cta').evaluate(e=>({opacity:getComputedStyle(e).opacity,children:[...e.children].map(c=>getComputedStyle(c).opacity)})));
 for(const key of ['ArrowDown','PageDown','Space','End','Home']){
  await jump(2000);await page.keyboard.press(key);await page.waitForTimeout(600);const position=await y();check(`keyboard-${key}`,key==='Home'?position<100:key==='End'?position>2000:position>2000,{position});
 }
 await jump(1000);await page.mouse.move(20,450);
 for(const delta of [30,120,800,1800,-1600,-400,100,-100]){await page.mouse.wheel(0,delta);await page.waitForTimeout(60);}
 await page.waitForTimeout(1500);const a=await y();await page.waitForTimeout(500);const b=await y();check('wheel-reversal-settles',Math.abs(a-b)<=2,{a,b});
 await page.evaluate(()=>{document.querySelector('#dialog').showModal();});await page.waitForTimeout(100);
 check('dialog-lock',await page.evaluate(()=>window.__lenis.isStopped),{});
 await page.evaluate(()=>{document.querySelector('#dialog').close();});await page.waitForTimeout(100);
 check('dialog-unlock',await page.evaluate(()=>!window.__lenis.isStopped),{});
 await page.keyboard.press('End');await page.waitForTimeout(1800);
 await page.screenshot({path:`${out}/screenshots/${channel}-footer.png`});
 const footer=await page.locator('#sece-footer').evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),position:getComputedStyle(e).position,opacity:getComputedStyle(e.querySelector('.ft-inner')).opacity}));
 check('footer-reachable',footer.rect.bottom<=902&&footer.rect.bottom>0&&footer.rect.top<900,footer);
 await page.setViewportSize({width:390,height:844});await jump(2000);await page.waitForTimeout(800);
 await page.locator('.sn-menu').click();await page.waitForTimeout(700);check('mobile-menu-lock',await page.evaluate(()=>window.__lenis.isStopped),{});
 await page.keyboard.press('Escape');await page.waitForTimeout(700);check('mobile-menu-unlock',await page.evaluate(()=>!window.__lenis.isStopped),{});
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const before=await y();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:25,y:650}]});
 for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:25,y:650-i*60}]});await page.waitForTimeout(30);}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(600);const after=await y();check('emulated-touch-vertical',after>before,{before,after});
 await page.setViewportSize({width:844,height:390});await page.waitForTimeout(800);check('orientation-overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),{});
 check('runtime-errors',errors.length===0,errors);
 await browser.close();
}
await writeFile(`${out}/input-results.json`,JSON.stringify(results,null,2));console.log(results);

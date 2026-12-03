import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/scroll-audit/final';await mkdir(`${out}/screenshots/devices`,{recursive:true});
const profiles=[['small-mobile',360,800,3],['mobile',390,844,3],['large-mobile',430,932,3],['tablet-portrait',768,1024,2],['tablet-landscape',1024,768,2],['laptop',1366,768,1],['desktop',1440,900,1],['full-hd',1920,1080,1],['ultrawide',2560,1080,1]];
const browser=await chromium.launch(),results=[];
for(const [profile,width,height,dpr] of profiles){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<=1024,hasTouch:width<=1024});
 const page=await context.newPage(),checks=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 const check=(id,pass,actual)=>checks.push({id,result:pass?'PASS':'FAIL',actual});
 try{
 await page.goto('http://localhost:3217');await page.waitForFunction(()=>window.__lenis&&window.ScrollTrigger?.getAll().some(t=>t.trigger?.id==='hero'));await page.waitForTimeout(2500);
 const jump=y=>page.evaluate(y=>window.__lenis.scrollTo(y,{immediate:true,force:true}),y);
 const sections=await page.evaluate(()=>[...document.querySelectorAll('#website-main > section, #website-main > div > section, #sece-footer')].filter(e=>e.id).map(e=>({id:e.id,top:e.id==='sece-footer'?document.documentElement.scrollHeight-innerHeight:e.getBoundingClientRect().top+scrollY,height:e.offsetHeight})));
 const sectionResults=[];
 for(const section of sections){
  await jump(section.top);await page.waitForTimeout(1150);
  const geometry=await page.evaluate(id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();return {rect:r.toJSON(),scrollY,overflow:document.documentElement.scrollWidth-innerWidth,detached:window.ScrollTrigger.getAll().filter(t=>!t.trigger?.isConnected).length};},section.id);
  check(`${section.id}-layout`,geometry.overflow<=1&&geometry.detached===0,geometry);
  const screenshot=`screenshots/devices/${profile}-${section.id}.png`;await page.screenshot({path:`${out}/${screenshot}`});sectionResults.push({...section,...geometry,screenshot});
 }
 // Native sticky Council and ScrollTrigger pins use different controllers.
 const council=await page.evaluate(()=>{const root=document.querySelector('#sece-team'),shell=root.querySelector('.ec-scroll');return {enhanced:root.classList.contains('ec-enhanced'),start:shell.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(root).getPropertyValue('--ec-nav')),travel:parseFloat(root.style.getPropertyValue('--ec-travel'))||0};});
 if(council.enhanced){
  for(let chapter=6;chapter>=0;chapter--){await jump(council.start+council.travel*(chapter+.5)/7);await page.waitForTimeout(350);const opacities=await page.locator('.ec-scene').evaluateAll(es=>es.map(e=>+getComputedStyle(e).opacity));check(`council-reverse-${chapter}`,opacities[chapter]>.99&&opacities.every((o,i)=>i===chapter||o<.01),opacities);}
 }else{
  const scenes=await page.locator('.ec-scene').evaluateAll(es=>es.map((e,i)=>({i,top:e.getBoundingClientRect().top+scrollY,height:e.offsetHeight})));
  for(const scene of scenes){await jump(scene.top);await page.waitForTimeout(350);const r=await page.locator('.ec-scene').nth(scene.i).evaluate(e=>({height:e.offsetHeight,visibility:getComputedStyle(e).visibility,width:e.offsetWidth}));check(`council-mobile-${scene.i}`,r.height>0&&r.visibility!=='hidden'&&r.width<=innerWidthSafe(width),r);await page.screenshot({path:`${out}/screenshots/devices/${profile}-council-${scene.i}.png`});}
 }
 await jump(1000);await page.waitForTimeout(400);
 if(width<=1024){
  const cdp=await context.newCDPSession(page);const before=await page.evaluate(()=>scrollY);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:20,y:height*.7}]});
  for(let i=1;i<=5;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:20,y:height*.7-i*45}]});await page.waitForTimeout(30);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(450);const after=await page.evaluate(()=>scrollY);check('touch-scroll',after>before,{before,after});
 }else{await page.mouse.move(20,400);const before=await page.evaluate(()=>scrollY);await page.mouse.wheel(0,600);await page.waitForTimeout(1100);const after=await page.evaluate(()=>scrollY);check('wheel-scroll',after>before,{before,after});}
 await page.locator('.sn-menu').click();await page.waitForTimeout(700);check('menu-opens',await page.locator('.sn-menu').getAttribute('aria-expanded')==='true',{});
 await page.keyboard.press('Escape');await page.waitForTimeout(700);check('menu-unlocks',await page.evaluate(()=>!window.__lenis.isStopped&&document.body.style.position!=='fixed'),{});
 if(width<=1024){await page.setViewportSize({width:height,height:width});await page.waitForTimeout(900);check('orientation',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&window.ScrollTrigger.getAll().every(t=>t.trigger?.isConnected)),{});}
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(600);check('reduced-motion',await page.evaluate(()=>!window.__lenis.options.smoothWheel),{});
 check('runtime-errors',errors.length===0,errors);
 results.push({profile,viewport:{width,height},deviceScaleFactor:dpr,physicalDevice:false,checks,sections:sectionResults});
 }catch(error){results.push({profile,viewport:{width,height},checks,error:error.message,result:'INCOMPLETE'});}
 await writeFile(`${out}/device-results.json`,JSON.stringify(results,null,2));
 await context.close();console.log(profile,checks.filter(c=>c.result==='PASS').length,'passed',checks.filter(c=>c.result==='FAIL').length,'failed');
}
await browser.close();
function innerWidthSafe(width){return width+1;}

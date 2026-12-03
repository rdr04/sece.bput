import { chromium, firefox, webkit } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const phase=process.argv[2]||'baseline';
const out=`artifacts/scroll-audit/${phase}`;
await mkdir(`${out}/screenshots`,{recursive:true});
await mkdir(`${out}/traces`,{recursive:true});
await mkdir(`${out}/recordings`,{recursive:true});
const save=(name,data)=>writeFile(`${out}/${name}.json`,JSON.stringify(data,null,2));
const results=[], maps=[], logs=[];
for(const [name,engine] of Object.entries(process.env.AUDIT_QUICK ? {chromium} : {chromium,firefox,webkit})){
 let browser;
 try {browser=await engine.launch();}catch(e){results.push({browser:name,status:'NOT TESTED',reason:e.message});continue;}
 const sizes=process.env.AUDIT_QUICK?[[1440,900]]:name==='chromium'?[[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[2560,1080]]:[[1440,900]];
 try { for(const [width,height] of sizes){
 const context=await browser.newContext({viewport:{width,height}});
 const page=await context.newPage();
 page.on('pageerror',e=>logs.push({name,width,error:e.message}));
 page.on('console',m=>{if(['error','warning'].includes(m.type()))logs.push({name,width,type:m.type(),text:m.text()});});
 await page.addInitScript(()=>{
  window.audit={shifts:[],longTasks:[],frames:[],record:false};
  for(const type of ['layout-shift','longtask'])try{new PerformanceObserver(list=>list.getEntries().forEach(e=>{
   if(type==='layout-shift')window.audit.shifts.push({value:e.value,time:e.startTime,recent:e.hadRecentInput,y:scrollY,sources:e.sources?.map(s=>({node:s.node?.id||s.node?.className,previous:s.previousRect,current:s.currentRect}))});
   else if(window.audit.record)window.audit.longTasks.push({time:e.startTime,duration:e.duration});
  })).observe({type,buffered:true});}catch{}
  let last;function frame(t){if(window.audit.record&&last)window.audit.frames.push(t-last);last=t;requestAnimationFrame(frame)}requestAnimationFrame(frame);
 });
 await page.goto('http://localhost:3217',{waitUntil:'networkidle'});
 await page.waitForTimeout(2500);
 const readMap=()=>page.evaluate(()=> (window.ScrollTrigger?.getAll()||[]).map((t,i)=>({id:t.vars.id||i,section:t.trigger?.closest('section')?.id,trigger:t.trigger?.id||t.trigger?.className,start:t.start,end:t.end,distance:t.end-t.start,pin:!!t.pin,pinSpacing:t.vars.pinSpacing??true,scrub:t.vars.scrub??false,toggleActions:t.vars.toggleActions,progress:t.progress,duration:t.animation?.duration(),spacerHeight:t.spacer?.offsetHeight,reverse:t.vars.scrub?'scroll-linked':t.vars.toggleActions||'default',targets:(t.animation?.getChildren?.(true,true,false)||[t.animation]).filter(Boolean).flatMap(a=>a.targets?.()||[]).filter(e=>e instanceof Element).map(e=>e.id||e.className)})));
 const map=await readMap();
 await page.screenshot({path:`${out}/screenshots/${name}-${width}-top.png`});
 const trace=name==='chromium'&&width===1440?await context.newCDPSession(page):null;
 if(trace)await trace.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing',transferMode:'ReturnAsStream'});
 await page.evaluate(()=>window.audit.record=true);
 for(let i=0;i<65;i++){await page.mouse.wheel(0,320);await page.waitForTimeout(35);}
 for(let i=0;i<20;i++){await page.mouse.wheel(0,-500);await page.waitForTimeout(35);}
 await page.evaluate(()=>window.audit.record=false);
 if(trace){const done=new Promise(resolve=>trace.once('Tracing.tracingComplete',resolve));await trace.send('Tracing.end');const {stream}=await done;let data='';for(;;){const chunk=await trace.send('IO.read',{handle:stream});data+=chunk.data;if(chunk.eof)break;}await writeFile(`${out}/traces/${name}-${width}.json`,data);await trace.send('IO.close',{handle:stream});}
 const metrics=await page.evaluate(()=>{
  const a=window.audit;let max=0,sum=0,start=0,last=0;
  for(const s of a.shifts.filter(s=>!s.recent)){if(s.time-last>1000||s.time-start>5000){sum=0;start=s.time;}sum+=s.value;last=s.time;max=Math.max(max,sum);}
  const f=a.frames,sorted=[...f].sort((a,b)=>a-b);
  const supported = PerformanceObserver.supportedEntryTypes;
  return {cls:supported.includes('layout-shift')?max:null,cumulativeInstability:supported.includes('layout-shift')?a.shifts.reduce((s,e)=>s+e.value,0):null,rafFps:1000/(f.reduce((a,b)=>a+b,0)/f.length),framesOver33Percent:100*f.filter(x=>x>33.3).length/f.length,p95:sorted[Math.floor(f.length*.95)],longTasks:supported.includes('longtask')?a.longTasks.length:null,overflow:document.documentElement.scrollWidth-innerWidth,triggerCount:window.ScrollTrigger?.getAll().length,detachedTriggers:window.ScrollTrigger?.getAll().filter(t=>!t.trigger?.isConnected).length,shifts:a.shifts};
 });
 results.push({browser:name,width,height,...metrics});
 maps.push({browser:name,width,height,initialTriggerCount:map.length,triggers:await readMap()});
 await save('metrics',results);await save('scroll-map',maps);await save('console-log',logs);
 await page.screenshot({path:`${out}/screenshots/${name}-${width}-scrolled.png`});
 await context.close();
 console.log(name,width,JSON.stringify({...metrics,shifts:metrics.shifts.length}));
 }} catch(error) {results.push({browser:name,status:'NOT TESTED',reason:error.message});await save('metrics',results);}
 await browser.close().catch(()=>{});
}
await save('metrics',results);await save('scroll-map',maps);await save('console-log',logs);
await writeFile(`${out}/scroll-map.md`,maps.map(m=>`## ${m.browser} ${m.width} × ${m.height}\n\n| Trigger | Section | Start | End | Pin | Scrub |\n|---|---|---:|---:|---|---|\n${m.triggers.map(t=>`| ${t.id} | ${t.section||t.trigger} | ${t.start} | ${t.end} | ${t.pin} | ${t.scrub} |`).join('\n')}`).join('\n\n'));

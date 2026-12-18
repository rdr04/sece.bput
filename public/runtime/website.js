/* Each landing-page mount owns its listeners, observers, clocks and GSAP context. */
window.__seceMountWebsite = function mountWebsite() {
  const cleanups = [], frames = new Map(), timers = new Set();
  let disposed = false;
  const scope = gsap.context(() => {});
  const owned = callback => scope.add(null, function(...args) {
    if (!disposed) return callback.apply(this, args);
  });
  function listen(target, type, callback, options) {
    if (!target) return;
    const handler = owned(callback);
    target.addEventListener(type, handler, options);
    const remove = () => target.removeEventListener(type, handler, options);
    cleanups.push(remove);
    return remove;
  }
  let frameId = 0, frameTickerActive = false;
  function flushFrames(time) {
    const batch = [...frames.values()]; frames.clear();
    batch.forEach(callback => callback(time * 1000));
    if (!frames.size) {
      gsap.ticker.remove(flushFrames);
      frameTickerActive = false;
    }
  }
  function requestAnimationFrame(callback) {
    if (disposed) return 0;
    const id = ++frameId;
    frames.set(id, owned(callback));
    // Re-registering a listener from inside itself makes GSAP visit it again
    // in the SAME tick. Keep it registered while work is queued for next tick.
    if (!frameTickerActive) {
      frameTickerActive = true;
      gsap.ticker.add(flushFrames);
    }
    return id;
  }
  function cancelAnimationFrame(id) { frames.delete(id); }
  // Non-pinned sections can initialize near entry without changing page geometry.
  function near(selector, callback) {
    const element = document.querySelector(selector);
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      owned(callback)();
    }, { rootMargin: '1000px 0px' });
    observer.observe(element);
  }
  function setTimeout(callback, delay) {
    if (disposed) return 0;
    const id = window.setTimeout(owned(() => { timers.delete(id); callback(); }), delay);
    timers.add(id); return id;
  }
  function clearTimeout(id) { timers.delete(id); window.clearTimeout(id); }
  const IntersectionObserver = class extends window.IntersectionObserver {
    constructor(callback, options) { super(owned(callback), options); cleanups.push(() => this.disconnect()); }
  };
  const ResizeObserver = class extends window.ResizeObserver {
    constructor(callback, options) { super(owned(callback), options); cleanups.push(() => this.disconnect()); }
  };
  scope.add(() => {
const details={about:['Make Your Degree impossible to ignore.','SECE is a proposed student and faculty community at BPUT, Rourkela, bridging academic knowledge and hands-on engineering.'],activities:['Learn. Research. Build.','Explore technical workshops, student projects, research collaboration and faculty mentorship.'],portals:['One identity. Three workspaces.','Students, faculty and council members will have dedicated workspaces.'],join:['Your journey starts here.','Membership will connect eligible students and faculty with projects, activities and learning opportunities.']};const dialog=document.getElementById('dialog');document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=owned((e)=>{e.preventDefault();const d=details[b.dataset.dialog];document.getElementById('title').textContent=d[0];document.getElementById('detail').textContent=d[1];dialog.showModal()}));dialog.querySelector('.close').onclick=owned(()=>dialog.close());

;
(()=>{
/* Navbar clearance is reserved in CSS; its morph does not change section layout. */
const shell=document.querySelector('#nh-shell'),hero=document.querySelector('#hero'),nav=document.querySelector('.nh-nav'),next=document.querySelector('#next'),cards=[...hero.querySelectorAll('.nh-cw')],reduce=matchMedia('(prefers-reduced-motion:reduce)'),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const qs=(q)=>hero.querySelector(q),all=(q)=>[...hero.querySelectorAll(q)];
function split(el,characters=false){const text=el.textContent.trim();el.setAttribute('aria-label',text);el.replaceChildren();text.split(/\s+/).forEach((word,i)=>{if(i)el.append(' ');let w=document.createElement('span');w.className=characters?'nh-ew':'nh-w';w.setAttribute('aria-hidden','true');if(characters){for(const c of word){const ch=document.createElement('span');ch.className='nh-ch';ch.textContent=c;w.append(ch)}}else w.textContent=word;el.append(w)})}
split(qs('.nh-eyebrow'),true);split(qs('.nh-lede'));split(next.querySelector('p'));
all('.nh-card img').forEach(img=>{const fallback=()=>{if(img.dataset.fallback){img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=img.dataset.fallback;delete img.dataset.fallback}};listen(img,'error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback()});
const motion=document.createElement('button');motion.className='nh-motion';motion.type='button';motion.textContent='Ⅱ';motion.setAttribute('aria-label','Pause image motion');hero.append(motion);let paused=false,visible=true,tv=1,lastY=scrollY,last=performance.now(),mqpos=0,raf=0;
const fl=cards.map((c,i)=>({el:c.querySelector('.nh-fl'),z:-1000+i/cards.length*1250,k:.8+(i*37%5)/10}));
const FAR=-1500,NEAR=500,mark=qs('.nh-mark'),h1=qs('h1'),lines=all('.nh-ln>span'),lede=all('.nh-lede .nh-w'),cta=qs('.nh-cta'),mq=qs('.nh-mq'),nw=[...next.querySelectorAll('.nh-w')];
const short=()=>innerHeight<=580&&(innerWidth<=820||innerWidth>innerHeight);const gs=!!(window.gsap&&window.ScrollTrigger);let intro=null,pin=null,nt=null,mqTween=null;
function idle(dt){if(paused||reduce.matches||!visible)return;tv+=(1-tv)*.05;const d=Math.min(dt,50)/1000*85*tv;for(const o of fl){o.z+=d*o.k;if(o.z>NEAR)o.z-=NEAR-FAR;if(o.z<FAR)o.z+=NEAR-FAR;const a=Math.min(1,(o.z-FAR)/350)*Math.min(1,(NEAR-o.z)/250);o.el.style.transform=`translate3d(0,0,${o.z}px)`;o.el.style.opacity=Math.max(0,a)}if(mqTween)mqTween.timeScale(tv);else{mqpos=(mqpos+dt/16000*tv+1)%1;mq.style.transform=`translateX(${-50*mqpos}%)`}}
function nativeScroll(){if(reduce.matches||short())return;const p=clamp(-shell.getBoundingClientRect().top/Math.max(1,shell.offsetHeight-hero.offsetHeight));lines.forEach((l,i)=>l.style.transform=`translateX(${(i?14:-14)*p}%)`);cta.style.opacity=1-clamp(p/.5);cta.style.transform=`translateY(${-50*clamp(p/.5)}px)`;lede.forEach((w,i)=>{let q=clamp((p-i*.01)/.5);w.style.opacity=1-q;w.style.transform=`translateY(${-40*q}px)`});mark.style.transform=`translateY(${-14*p}%) scale(${1+.3*p})`;h1.style.opacity=1-clamp((p-.65)/.35);cards.forEach(c=>c.style.transform=`translate(${+c.dataset.dx*8*p}%,${+c.dataset.dy*8*p}%)`);const r=next.getBoundingClientRect(),q=clamp((innerHeight*.8-r.top)/(r.height+innerHeight*.2));nw.forEach((w,i)=>w.style.opacity=.18+.82*clamp(q*nw.length-i));}
function onScroll(){const now=performance.now(),y=scrollY,d=y-lastY;if(visible&&Math.abs(d)>0)tv=Math.sign(d)*(1+Math.min(Math.abs(d)/Math.max(8,now-last)*4,7));lastY=y;last=now;if(!gs)nativeScroll()}
listen(window,'scroll',onScroll,{passive:true});listen(window,'resize',()=>{if(!gs)nativeScroll()},{passive:true});
function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
function start(){if(!raf&&!paused&&visible&&!reduce.matches&&document.visibilityState!=='hidden')raf=requestAnimationFrame(tick)}
function tick(t){raf=0;let dt=Math.min(50,t-(tick.prev||t));tick.prev=t;idle(dt);start()}
motion.onclick=owned(()=>{paused=!paused;motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-label',paused?'Play image motion':'Pause image motion');if(mqTween){if(paused)mqTween.pause();else mqTween.resume()}if(paused)stop();else start()});
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(mqTween){if(!visible||paused)mqTween.pause();else mqTween.resume()}if(visible)start();else stop()},{threshold:0}).observe(hero);
listen(document,'visibilitychange',()=>{if(document.visibilityState==='hidden')stop();else start()});
if(!reduce.matches){if(gs){gsap.registerPlugin(ScrollTrigger);nt=gsap.fromTo(nw,{opacity:.18},{opacity:1,ease:'none',stagger:.12,scrollTrigger:{trigger:next,start:'top 80%',end:'bottom 60%',scrub:true}});mqTween=gsap.to(mq,{xPercent:-50,duration:16,ease:'none',repeat:-1});
}else{shell.classList.add('nh-native');const ease='cubic-bezier(.16,1,.3,1)';all('.nh-card').forEach((el,i)=>el.animate([{transform:'translateY(160px) scale(.55)',opacity:0},{transform:'none',opacity:1}],{duration:1600,delay:100+i*90,easing:ease}));all('.nh-ch').forEach((el,i)=>el.animate([{transform:'translateY(120%)',opacity:0},{transform:'none',opacity:1}],{duration:1000,delay:500+i*18,easing:ease}));lines.forEach((el,i)=>el.animate([{transform:'translateY(115%)'},{transform:'none'}],{duration:1300,delay:600+i*140,easing:ease}));nativeScroll()}
start()}else fl.forEach(o=>o.el.style.opacity='.8');
listen(reduce,'change',e=>{if(e.matches){stop();intro?.progress(1).kill();pin?.scrollTrigger?.kill(true);pin?.kill();nt?.scrollTrigger?.kill();nt?.kill();mqTween?.kill();shell.classList.remove('nh-native');[nav,mark,h1,cta,...lines,...lede,...cards,...fl.map(o=>o.el),...nw,...all('.nh-card,.nh-ch,.nh-cta>*'),mq].forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.removeAttribute('style')})}else start()});
})();

;

(()=>{
 const shell=document.querySelector('#vision-shell'),section=document.querySelector('#vision'),stage=section.querySelector('.vision-stage'),title=section.querySelector('.vision-title'),words=[...title.querySelectorAll('.vision-word')],inner=words.map(w=>w.firstElementChild),hint=section.querySelector('.vision-hint'),portrait=section.querySelector('.vision-portrait'),mq=matchMedia('(prefers-reduced-motion: reduce)');
 const profile=section.querySelector('.leader-profile'), profileLines=[...profile.querySelectorAll('.profile-reveal')];
 const marquee=document.querySelector('.marquee'),mt=marquee.querySelector('.marquee-toggle');listen(mt,'click',()=>{let off=marquee.classList.toggle('is-paused');mt.textContent=off?'▶':'Ⅱ';mt.setAttribute('aria-label',off?'Play marquee':'Pause marquee');mt.title=off?'Play marquee':'Pause marquee'});
 const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t,power=t=>1-Math.pow(1-t,3),ink='#080808',blue=getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()||'#0071e3';let timeline=null,geom=null,resizeTimer=0,mode='',pending=0;
 function measure(){
   const w=stage.clientWidth,h=stage.clientHeight, mobile=innerWidth<=820;
   // Measure actual rendered glyph widths; fit both poses on screen, including small phones.
   let fs=Math.min(160,Math.max(48,innerWidth*.12),h/5.65);
   title.style.fontSize=fs+'px';
   let widths=words.map(el=>el.offsetWidth), step=fs*1.01, offsets=words.map((_,i)=>w*(mobile?.045:.10)*i);
   let fit=Math.min(1,...widths.map((ww,i)=>(w-offsets[i]-4)/ww));
   if(fit<1){fs*=fit;title.style.fontSize=fs+'px';widths=words.map(el=>el.offsetWidth);step=fs*1.01;}
   const ht=Math.max(...words.map(el=>el.offsetHeight)),gap=fs*.10,total=widths.reduce((a,b)=>a+b,0)+gap*4,scale=Math.min(1,w/total),rowY=(h-ht*scale)/2;
   let cursor=(w-total*scale)/2;const maxWidth=Math.max(...widths.map((ww,i)=>ww+offsets[i]));const stackX=Math.max(0,(w-maxWidth)/2),stackY=Math.max(0,(h-(4*step+ht))/2);
   const areaX=mobile?w*.04:w*.52,areaW=mobile?w*.92:w*.46,areaH=mobile?h*.49:h*.90;
   const endIndent=areaW*(mobile?.055:.075), endScale=Math.min(1,areaH/(4*step+ht),...widths.map((ww,i)=>(areaW-endIndent*i-5)/ww));
   const endY=mobile?Math.max(0,(areaH-(4*step+ht)*endScale)/2):(h-(4*step+ht)*endScale)/2;
   geom=widths.map((ww,i)=>{const g={sx:cursor,sy:rowY+(ht-words[i].offsetHeight)*scale/2,s:scale,x:stackX+offsets[i],y:stackY+i*step,ex:areaX+endIndent*i,ey:endY+i*step*endScale,es:endScale};cursor+=(ww+gap)*scale;return g;});
 }
 function nativeDraw(){pending=0;if(mode!=='native')return;const p=clamp(-shell.getBoundingClientRect().top/(shell.offsetHeight-section.offsetHeight||1)),t=p*5.65;
   const c=power(clamp((t-2.5)/.75)),r=power(clamp((t-2.72)/.85));
   words.forEach((w,i)=>{const g=geom[i],a=i===0?1:clamp((t-(i-1)*.3125)/.3125),b=power(clamp((t-1.25-i*.15)/.65));w.style.transform=`translate3d(${mix(mix(g.sx,g.x,b),g.ex,c)}px,${mix(mix(g.sy,g.y,b),g.ey,c)}px,0) scale(${mix(mix(g.s,1,b),g.es,c)})`;inner[i].style.transform=`translate3d(${mix(-80,0,a)}px,0,0)`;inner[i].style.opacity=a;inner[i].style.filter=`blur(${mix(12,0,a)}px)`;inner[i].style.color=i===1?blue:ink;});
   const out=power(clamp((t-3.7)/.48));title.style.opacity=1-out; title.style.transform=`translate3d(0,${-22*out}px,0)`;profile.style.visibility=t>=3.75?'visible':'hidden';profileLines.forEach((el,i)=>{const u=power(clamp((t-3.95-i*.22)/.68));el.style.opacity=u;el.style.transform=`translate3d(0,${(1-u)*35}px,0)`;});
   portrait.style.opacity=r;portrait.style.transform=`translate3d(${mix(-9,0,r)}%,${mix(12,0,r)}%,0) scale(${mix(.96,1,r)})`;portrait.style.clipPath=`inset(${mix(100,0,r)}% 0 0 0)`;hint.style.opacity=1-clamp(t/.2);
 }
 function schedule(){if(mode==='native'&&!pending)pending=requestAnimationFrame(nativeDraw)}
 function reset(){if(timeline){timeline.scrollTrigger?.kill(true);timeline.revert();timeline=null;}shell.classList.remove('native-pin','static-vision');title.style.removeProperty('font-size');[...words,...inner,hint,portrait,title,profile,...profileLines].forEach(e=>{['transform','opacity','filter','color','translate','scale','rotate','clip-path','visibility'].forEach(k=>e.style.removeProperty(k))});}
 function build(){reset();if(mq.matches||innerWidth<=820||matchMedia('(pointer: coarse)').matches){mode='static';shell.classList.add('static-vision');return;}
   if(window.gsap&&window.ScrollTrigger){mode='gsap';gsap.registerPlugin(ScrollTrigger);measure();
     gsap.set(words,{x:i=>geom[i].sx,y:i=>geom[i].sy,scale:i=>geom[i].s,transformOrigin:'0 0'});gsap.set(inner,{x:i=>i===0?0:-80,opacity:i=>i===0?1:0,filter:i=>i===0?'blur(0px)':'blur(12px)',color:i=>i===1?blue:ink});
     timeline=gsap.timeline({scrollTrigger:{trigger:section,start:'top top',end:'+=300%',pin:true,pinType:'transform',scrub:1,anticipatePin:1}});
     timeline.addLabel('horizontal',0).to(hint,{opacity:0,duration:.2,ease:'none'},0).to(inner.slice(1),{x:0,opacity:1,filter:'blur(0px)',duration:.3125,stagger:.3125,ease:'none'},'horizontal');
     timeline.addLabel('vertical',1.25).to(words,{x:i=>geom[i].x,y:i=>geom[i].y,scale:1,duration:.65,stagger:.15,ease:'power3.out'},'vertical');
     gsap.set(portrait,{xPercent:-9,yPercent:12,scale:.96,opacity:0,clipPath:'inset(100% 0 0 0)'});
     timeline.addLabel('portrait',2.5).to(words,{x:i=>geom[i].ex,y:i=>geom[i].ey,scale:i=>geom[i].es,duration:.75,ease:'power3.out'},'portrait')
       .to(portrait,{xPercent:0,yPercent:0,scale:1,opacity:1,clipPath:'inset(0% 0 0 0)',duration:.85,ease:'power3.out'},'portrait+=0.22')
       .addLabel('identity',3.7)
       .to(title,{y:-22,opacity:0,duration:.48,ease:'power2.inOut'},'identity')
       .set(profile,{visibility:'visible'},'identity+=0.05')
       .fromTo(profileLines,{y:35,opacity:0},{y:0,opacity:1,duration:.68,stagger:.22,ease:'power3.out'},'identity+=0.25')
       .to({}, {duration:.58});
     ScrollTrigger.refresh();
   }else{mode='native';shell.classList.add('native-pin');measure();nativeDraw();}
 }
 let lastWidth=innerWidth,lastHeight=innerHeight;listen(window,'scroll',schedule,{passive:true});listen(window,'resize',()=>{const w=innerWidth,h=innerHeight;if(w===lastWidth&&Math.abs(h-lastHeight)<150&&(h<=580)===(lastHeight<=580))return;lastWidth=w;lastHeight=h;clearTimeout(resizeTimer);resizeTimer=setTimeout(build,150)},{passive:true});listen(mq,'change',build);
 build();if(document.fonts)document.fonts.ready.then(owned(()=>build()));
})();

;

// One read phase and one write phase for all entrance observers. Multiple
// artwork layers often share a card; measure that card only once per frame.
const entryRecords = new Set();
let entryFrame = 0;
function checkEntries() {
  entryFrame = 0;
  const rectangles = new Map(), changes = [], height = innerHeight;
  for (const record of entryRecords) {
    const {el, ratio} = record;
    if (!rectangles.has(el)) rectangles.set(el, el.getBoundingClientRect());
    const rect = rectangles.get(el);
    const visible = rect.bottom > 0 && rect.top < height * ratio && rect.width > 0 && rect.height > 0;
    if (visible && !record.entered) changes.push([record, true]);
    else if (record.entered && (rect.bottom <= 0 || rect.top >= height)) changes.push([record, false]);
  }
  for (const [record, entered] of changes) {
    record.entered = entered;
    record.el.dataset.scrollEntered = String(entered);
    if (entered) {
      record.el.dataset.entryCount = String(+(record.el.dataset.entryCount || 0) + 1);
      record.callback();
    } else record.reset?.();
  }
}
function scheduleEntries() { if (!entryFrame && entryRecords.size) entryFrame = requestAnimationFrame(checkEntries); }
const entryObserver = new IntersectionObserver(scheduleEntries, {threshold: 0});
listen(window, 'scroll', scheduleEntries, {passive: true});
listen(window, 'resize', scheduleEntries, {passive: true});
window.seceScrollEntry = function(el, callback, ratio = .9, reset) {
  const record = {el, callback, ratio, reset, entered: false};
  entryRecords.add(record); entryObserver.observe(el); scheduleEntries();
  return () => {
    entryRecords.delete(record);
    if (![...entryRecords].some(other => other.el === el)) entryObserver.unobserve(el);
  };
};

near('#research',()=>{const root=document.querySelector('#research'),shell=root.querySelector('.shell'),head=root.querySelector('.head'),cards=[...root.querySelectorAll('[data-card]')],layers=[...root.querySelectorAll('.layer')],reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const cleanups=[],anims=[],gs=!!(window.gsap&&window.ScrollTrigger);let ctx=null;
 const lines=[...head.querySelectorAll('.ln>span')],fades=[...head.querySelectorAll('[data-fade]')];
 const textFor=c=>[...c.querySelectorAll('.idx,.txt h3,.txt .d,.txt .tags')];
 function entry(el,fn,ratio=.9,reset){cleanups.push(seceScrollEntry(el,fn,ratio,reset))}
 function native(el,from,to,options){Object.assign(el.style,from);const play=()=>{el.getAnimations().forEach(a=>a.cancel());const a=el.animate([from,to],{...options,fill:'both'});anims.push(a);a.onfinish=()=>{Object.keys(from).forEach(k=>el.style[k]='');a.cancel()}};return play;}
 function setup(){if(reduce.matches)return;
 if(gs){ctx=gsap.context(()=>{
  const shellTween=gsap.fromTo(shell,{scale:.96,borderRadius:72},{scale:1,borderRadius:getComputedStyle(shell).borderRadius,duration:1,ease:'power3.out',paused:true,clearProps:'transform,borderRadius'});entry(shell,()=>shellTween.restart(),.95,()=>shellTween.pause(0));
  const title=gsap.timeline({paused:true}).fromTo(lines,{yPercent:110},{yPercent:0,duration:.9,stagger:.12,ease:'power4.out',clearProps:'transform'}).fromTo(fades,{opacity:0,y:20},{opacity:1,y:0,duration:.7,stagger:.1,ease:'power2.out',clearProps:'transform,opacity'},'-=.6');entry(head,()=>title.restart(),.8,()=>title.pause(0));
  gsap.set(cards,{opacity:0,y:80,scale:.96,rotate:i=>i%2?2:-2});
  const ready=new Set();let batchFrame=0;
  function flush(){batchFrame=0;const batch=[...ready];ready.clear();gsap.to(batch,{opacity:1,y:0,scale:1,rotate:0,duration:.9,stagger:.12,ease:'power3.out',clearProps:'transform'});batch.forEach((card,i)=>{gsap.to(textFor(card),{y:0,opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.72,delay:.16+i*.12,stagger:.075,ease:'power3.out',clearProps:'transform,opacity,clipPath'})})}
  cards.forEach(card=>{gsap.set(textFor(card),{y:20,opacity:0,clipPath:'inset(0% 0% 100% 0%)'});entry(card,()=>{gsap.set(card,{opacity:0,y:80,scale:.96,rotate:cards.indexOf(card)%2?2:-2});gsap.set(textFor(card),{y:20,opacity:0,clipPath:'inset(0% 0% 100% 0%)'});ready.add(card);if(!batchFrame)batchFrame=requestAnimationFrame(flush)},.9,()=>{gsap.killTweensOf([card,...textFor(card)]);gsap.set(card,{opacity:0,y:80,scale:.96});gsap.set(textFor(card),{y:20,opacity:0,clipPath:'inset(0% 0% 100% 0%)'})})});
  layers.forEach((l,i)=>{const d=+l.dataset.depth||.2,card=l.closest('[data-card]');let parallax=null;entry(card,()=>{if(parallax)return;parallax=gsap.fromTo(l,{y:-d*50},{y:d*50,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:.6,invalidateOnRefresh:true}});},.98);
   const f=l.querySelector('.fl');if(f){const floating=gsap.to(f,{y:(i%2?-1:1)*8,rotate:(i%2?-1:1)*2.5,duration:3+i%3,ease:'sine.inOut',yoyo:true,repeat:-1,paused:true});
    // Keep the notes' entrance and floating transforms on separate elements.
    if(l.classList.contains('note')){const child=document.createElement('span');child.className='sece-note-entry';while(f.firstChild)child.append(f.firstChild);f.append(child);}
    if('IntersectionObserver' in window){const o=new IntersectionObserver(([e])=>{if(e.isIntersecting)floating.resume();else floating.pause()});o.observe(card);cleanups.push(()=>o.disconnect())}else entry(card,()=>floating.play(),.98);
   }
  });
  const notes=root.querySelectorAll('.note .sece-note-entry');if(notes.length){const noteTween=gsap.fromTo(notes,{y:-90,opacity:0},{y:0,opacity:1,duration:1,ease:'back.out(1.3)',stagger:.15,paused:true,clearProps:'transform,opacity'});entry(root.querySelector('.c5'),()=>noteTween.restart(),.75,()=>noteTween.pause(0))}
  if(matchMedia('(hover:hover) and (min-width:1024px)').matches){cards.forEach(card=>{const art=card.querySelectorAll('.layer svg');if(!art.length)return;const qx=gsap.quickTo(art,'x',{duration:.5}),qy=gsap.quickTo(art,'y',{duration:.5});const move=e=>{const r=card.getBoundingClientRect();qx((e.clientX-r.left)/r.width*28-14);qy((e.clientY-r.top)/r.height*28-14)},leave=()=>{qx(0);qy(0)};const removeMove=listen(card,'mousemove',move),removeLeave=listen(card,'mouseleave',leave);cleanups.push(()=>{removeMove();removeLeave()})})}
 },root);}
 else{
  const ease='cubic-bezier(.32,.72,0,1)';entry(shell,native(shell,{transform:'scale(.96)'},{transform:'scale(1)'},{duration:1000,easing:ease}),.95);
  const plays=lines.map((e,i)=>native(e,{transform:'translateY(110%)'},{transform:'translateY(0)'},{duration:900,delay:i*120,easing:ease}));const fadePlays=fades.map((e,i)=>native(e,{opacity:'0',transform:'translateY(20px)'},{opacity:'1',transform:'translateY(0)'},{duration:700,delay:420+i*100,easing:ease}));entry(head,()=>[...plays,...fadePlays].forEach(f=>f()),.8);
  cards.forEach((c,i)=>{const play=native(c,{opacity:'0',transform:`translateY(80px) scale(.96) rotate(${i%2?2:-2}deg)`},{opacity:'1',transform:'none'},{duration:900,easing:ease});const texts=textFor(c).map((el,j)=>native(el,{opacity:'0',transform:'translateY(20px)',clipPath:'inset(0% 0% 100% 0%)'},{opacity:'1',transform:'none',clipPath:'inset(0% 0% 0% 0%)'},{duration:720,delay:160+j*75,easing:ease}));entry(c,()=>{play();texts.forEach(f=>f())},.9)});
 }
 }
 setup();listen(reduce,'change',()=>{if(reduce.matches){cleanups.splice(0).forEach(f=>f());ctx?.revert();anims.forEach(a=>a.cancel());[shell,...lines,...fades,...cards,...cards.flatMap(textFor),...layers,...root.querySelectorAll('.fl,.sece-note-entry')].forEach(e=>['opacity','transform','clip-path','border-radius'].forEach(k=>e.style.removeProperty(k)));} });
 document.querySelectorAll('[data-dialog="activities"]').forEach(b=>{b.removeAttribute('data-dialog');b.onclick=owned(()=>root.scrollIntoView({behavior:reduce.matches?'instant':'smooth'}))});
});

;

near('#projects',()=>{const P=[{"title": "Smart irrigation controller", "category": "Embedded systems", "desc": "A concept for monitoring soil conditions and controlling irrigation with a microcontroller.", "hue": 350, "x": 0.66, "y": 0.6, "width": 15, "aspect": 0.6, "speed": 1.15, "image": "/images/169a5987445cb39b80e1.svg"}, {"title": "Wireless sensor network", "category": "Communication systems", "desc": "A concept for exchanging environmental measurements between low-power nodes.", "hue": 215, "x": 0.02, "y": 0.5, "width": 15, "aspect": 0.88, "speed": 0.9, "image": "/images/094f18a82d36a85271a4.svg"}, {"title": "FPGA signal analyzer", "category": "VLSI & digital design", "desc": "A concept for processing and displaying digital signals on programmable hardware.", "hue": 150, "x": 0.3, "y": 0.28, "width": 9.5, "aspect": 0.75, "speed": 1.3, "image": "/images/e498c92d09556353f944.svg"}, {"title": "Autonomous line-following robot", "category": "Robotics", "desc": "A concept for a sensor-guided mobile robot that follows a marked track.", "hue": 40, "x": 0.56, "y": 0.02, "width": 22, "aspect": 0.6, "speed": 0.8, "image": "/images/bb34d76ea9f69ca3d073.svg"}, {"title": "IoT energy monitor", "category": "Internet of Things", "desc": "A concept for measuring electrical usage and visualizing readings.", "hue": 260, "x": 0.15, "y": 0.02, "width": 17, "aspect": 0.7, "speed": 1, "image": "/images/169a5987445cb39b80e1.svg"}, {"title": "Assistive robotic arm", "category": "Robotics", "desc": "A concept for a small educational robotic arm with controlled movement.", "hue": 190, "x": 0.88, "y": 0.1, "width": 13, "aspect": 1.2, "speed": 1.2, "image": "/images/bb34d76ea9f69ca3d073.svg"}, {"title": "Digital audio equalizer", "category": "Signal processing", "desc": "A concept for exploring frequency filtering and audio processing.", "hue": 20, "x": 0.4, "y": 0.78, "width": 10, "aspect": 0.9, "speed": 0.85, "image": "/images/094f18a82d36a85271a4.svg"}, {"title": "Smart campus dashboard", "category": "Software & IoT", "desc": "A concept for visualizing campus sensor data in one interface.", "hue": 300, "x": 0.86, "y": 0.62, "width": 12, "aspect": 0.75, "speed": 1, "image": "/images/169a5987445cb39b80e1.svg"}, {"title": "Low-power weather station", "category": "Embedded systems", "desc": "A concept for collecting temperature and humidity measurements.", "hue": 100, "x": 0.12, "y": 0.8, "width": 11, "aspect": 0.65, "speed": 1.25, "image": "/images/169a5987445cb39b80e1.svg"}, {"title": "Antenna simulation toolkit", "category": "Communication systems", "desc": "A concept for comparing antenna radiation patterns in simulation.", "hue": 230, "x": 0.74, "y": 0.3, "width": 8, "aspect": 0.8, "speed": 0.95, "image": "/images/094f18a82d36a85271a4.svg"}, {"title": "Edge AI sensor classifier", "category": "AI & computing", "desc": "A concept for classifying sensor readings on a compact computing platform.", "hue": 60, "x": 0.24, "y": 0.58, "width": 8, "aspect": 0.7, "speed": 1.1, "image": "/images/e498c92d09556353f944.svg"}, {"title": "Digital logic learning kit", "category": "VLSI & digital design", "desc": "A concept for practicing combinational and sequential logic.", "hue": 330, "x": 0.92, "y": 0.86, "width": 10, "aspect": 0.6, "speed": 0.9, "image": "/images/e498c92d09556353f944.svg"}],root=document.querySelector('#projects'),stage=root.querySelector('#project-stage'),trail=root.querySelector('.project-trail'),modal=root.querySelector('#project-detail'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=(v,min,max)=>((v-min)%(max-min)+(max-min))%(max-min)+min,mix=(a,b,t)=>a+(b-a)*t;
let mode='explore',W=0,H=0,TW=1,TH=1,maxW=0,maxH=0,SMAX=0,LL=1,LP=0,T={x:0,y:0,s:0},C={x:0,y:0,s:0},frame=0,last=0,visible=true,moving=false,token=0,down=false,dragged=false,lx=0,ly=0,moved=0,active=null,closing=false;
const items=P.map(p=>{const el=document.createElement('button');el.className='project-item';el.type='button';el.setAttribute('aria-label',p.title+' — illustrative project');const im=document.createElement('img');im.className='project-img';im.src=p.image;im.alt='';im.draggable=false;const cap=document.createElement('span');cap.className='project-cap';const arrow=document.createElement('b');arrow.textContent='↳ ';const name=document.createElement('em');name.textContent=p.title;const desc=document.createElement('span');desc.className='project-description';desc.textContent=p.desc;const status=document.createElement('span');status.className='project-description';status.textContent='Illustrative concept · student project showcase';const tags=document.createElement('span');tags.className='project-tags';tags.textContent='◇ '+p.category;cap.append(arrow,name,desc,status,tags);el.append(im,cap);stage.append(el);let it={p,el,im,cap,m:1,A:null,B:null,x:0,y:0,w:1,h:1,ct:0};el.onclick=owned(()=>{if(!dragged)open(it)});return it});
const touchGrid=()=>mode==='grid'&&matchMedia('(pointer:coarse)').matches;function layout(){stage.style.height='';W=stage.clientWidth;H=stage.clientHeight;maxW=0;maxH=0;const k=W<700?1.9:1;items.forEach(it=>{it.ew=W*it.p.width/100*k;it.eh=it.ew*it.p.aspect;maxW=Math.max(maxW,it.ew);maxH=Math.max(maxH,it.eh)});TW=W+maxW+60;TH=H+maxH+60;items.forEach(it=>{it.bx=it.p.x*TW;it.by=it.p.y*TH});let pad=Math.max(20,W*.04),n=items.length;
if(mode==='list'){let gap=Math.max(48,W*.05),x=0;LP=Math.max(...items.map(it=>it.ew*1.25))+gap;items.forEach(it=>{let w=it.ew*1.25,h=it.eh*1.25;it.B={x,y:H*.47-h/2,w,h,ct:h+12,loop:true};x+=w+gap});LL=x;}
else if(mode==='grid'){let cols=W<700?1:W<1100?2:3,cw=(W-pad*2)/cols,area=Math.min(cw*.66,H*.4),rh=area+(W<700?270:300),top=40;stage.style.setProperty('--cw',(cw-20)+'px');items.forEach((it,i)=>{let w=Math.max(.42,Math.min(1,it.p.width/20))*cw*.78,h=w*it.p.aspect;if(h>area){h=area;w=h/it.p.aspect}it.B={x:pad+(i%cols)*cw+(cw-w)/2,y:top+Math.floor(i/cols)*rh+(area-h)/2,w,h,ct:area/2+h/2+34}});if(touchGrid()){stage.style.height=(top+Math.ceil(n/cols)*rh+36)+'px';SMAX=0;}else SMAX=Math.max(0,top+Math.ceil(n/cols)*rh-H);T.s=clamp(T.s,0,SMAX);C.s=clamp(C.s,0,SMAX)}else items.forEach(it=>it.B=null)}
function render(t){frame=0;let dt=Math.min(50,t-(last||t-16));last=t;const f=reduce.matches?1:1-Math.exp(-dt/1000*6);for(const k of ['x','y','s'])C[k]+=(T[k]-C[k])*f;items.forEach(it=>{let ex=wrap(it.bx+C.x*it.p.speed,-maxW,TW-maxW),ey=wrap(it.by+C.y*it.p.speed,-maxH,TH-maxH);let b=it.B?{...it.B}: {x:ex,y:ey,w:it.ew,h:it.eh,ct:it.eh+12};if(it.B){if(b.loop)b.x=wrap(b.x-C.s,-LP,LL-LP);else b.y-=C.s}let a=it.A||b;for(const k of ['x','y','w','h','ct'])it[k]=mix(a[k],b[k],it.m);it.el.style.transform=`translate3d(${it.x}px,${it.y}px,0)`;it.el.style.width=it.w+'px';it.el.style.height=it.h+'px';it.cap.style.top=it.ct+'px'});if(visible&&(moving||Math.abs(T.x-C.x)+Math.abs(T.y-C.y)+Math.abs(T.s-C.s)>.05))kick()}
function kick(){if(!frame&&visible)frame=requestAnimationFrame(render)}
function setMode(m){if(mode===m)return;const id=++token;if(window.gsap)gsap.killTweensOf(items);items.forEach(it=>{it.A={x:it.x,y:it.y,w:it.w,h:it.h,ct:it.ct};it.m=0});mode=m;stage.dataset.mode=m;T.s=C.s=0;layout();root.querySelectorAll('.project-modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));root.querySelector('.project-guide').textContent=m==='grid'?(touchGrid()?'Scroll page · Select a project':'Scroll within gallery · Select a project'):m==='list'?'Drag horizontally · Select a project':'Drag to explore · Select a project';moving=!reduce.matches;if(reduce.matches){items.forEach(it=>it.m=1);kick();return}if(window.gsap){gsap.to(items,{m:1,duration:1.1,ease:'expo.inOut',stagger:.035,overwrite:true,onUpdate:kick,onComplete:()=>{if(id===token){moving=false;kick()}}})}else{let start=performance.now();function step(t){if(id!==token)return;items.forEach((it,i)=>{let q=clamp((t-start-i*35)/900,0,1);it.m=q===0||q===1?q:q<.5?Math.pow(2,20*q-10)/2:(2-Math.pow(2,-20*q+10))/2});kick();if(items.some(it=>it.m<1))requestAnimationFrame(step);else{moving=false;kick()}}requestAnimationFrame(step)}kick()}
root.querySelectorAll('.project-modes button').forEach(b=>b.onclick=owned(()=>setMode(b.dataset.mode)));root.querySelector('#project-count').onclick=owned(()=>setMode('grid'));
listen(stage,'pointerdown',e=>{if(e.button!==0||touchGrid())return;down=true;dragged=false;lx=e.clientX;ly=e.clientY;moved=0});listen(window,'pointermove',e=>{if(!down)return;let dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<=6)return;dragged=true;if(mode==='explore'){T.x+=dx;if(e.pointerType!=='touch')T.y+=dy}else if(mode==='list')T.s-=dx;else T.s=clamp(T.s-dy,0,SMAX);kick()});listen(window,'pointerup',()=>{down=false;setTimeout(()=>dragged=false,0)});listen(window,'pointercancel',()=>{down=false;dragged=false});
listen(stage,'wheel',e=>{if(e.ctrlKey||modal.open)return;let k=e.deltaMode===1?16:e.deltaMode===2?H:1,dx=e.deltaX*k,dy=e.deltaY*k;let engaged=stage.contains(document.activeElement)||e.shiftKey;if(mode==='grid'){let next=clamp(T.s+dy,0,SMAX);if(next===T.s)return;T.s=next}else if(mode==='list'){if(!engaged&&Math.abs(dx)<=Math.abs(dy))return;T.s+=dx+dy}else{if(!engaged&&Math.abs(dx)<=Math.abs(dy))return;T.x-=dx;T.y-=dy}e.preventDefault();kick()},{passive:false});
listen(stage,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageDown','PageUp'].includes(e.key))return;let n=['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1;if(mode==='grid')T.s=clamp(T.s+n*(e.key.startsWith('Page')?H*.8:80),0,SMAX);else if(mode==='list')T.s+=n*100;else if(['ArrowLeft','ArrowRight'].includes(e.key))T.x-=n*90;else T.y-=n*90;e.preventDefault();kick()});
let lc='';listen(stage,'pointermove',e=>{if(reduce.matches||e.pointerType!=='mouse'||modal.open)return;let r=stage.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/13),y=Math.floor((e.clientY-r.top)/13),cell=x+','+y;if(cell===lc)return;lc=cell;for(let i=0;i<5;i++){let p=document.createElement('i');p.className='project-pixel';p.style.left=(x+Math.round((Math.random()-.5)*5))*13+'px';p.style.top=(y+Math.round((Math.random()-.5)*5))*13+'px';trail.append(p);setTimeout(()=>p.remove(),1300)}});
function clip(it){let a=it.el.getBoundingClientRect();return `inset(${clamp(a.top,0,innerHeight)}px ${clamp(innerWidth-a.right,0,innerWidth)}px ${clamp(innerHeight-a.bottom,0,innerHeight)}px ${clamp(a.left,0,innerWidth)}px)`}
function open(it){if(modal.open||closing)return;active=it;modal.querySelector('img').src=it.p.image;modal.querySelector('h2').textContent=it.p.title;modal.querySelector('.project-detail-meta').textContent=it.p.category;modal.querySelector('.project-detail-desc').textContent=it.p.desc;modal.showModal();if(reduce.matches)return;if(window.gsap){gsap.fromTo(modal,{clipPath:clip(it)},{clipPath:'inset(0px)',duration:.9,ease:'expo.inOut',clearProps:'clipPath'});gsap.fromTo(modal.querySelectorAll('.project-detail-inner>*'),{y:40,opacity:0},{y:0,opacity:1,duration:.8,stagger:.08,delay:.45,ease:'power3.out'})}else modal.animate([{clipPath:clip(it)},{clipPath:'inset(0px)'}],{duration:650,easing:'cubic-bezier(.76,0,.24,1)'})}
function close(){if(!modal.open||closing)return;closing=true;let done=()=>{modal.close();modal.style.removeProperty('clip-path');closing=false;active?.el.focus({preventScroll:true})};if(reduce.matches||!active){done();return}if(window.gsap){gsap.killTweensOf(modal);gsap.to(modal,{clipPath:clip(active),duration:.7,ease:'expo.inOut',onComplete:done})}else{let a=modal.animate([{clipPath:'inset(0px)'},{clipPath:clip(active)}],{duration:450,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});a.onfinish=()=>{done();a.cancel()}}}modal.querySelector('.project-back').onclick=owned(close);listen(modal,'cancel',e=>{e.preventDefault();close()});

layout();render(performance.now());listen(window,'resize',()=>{layout();kick()},{passive:true});
const hasGS=!!(window.gsap&&window.ScrollTrigger),projectClean=[],projectAnims=[];
const heading=root.querySelector('.project-heading'),headingTitle=heading.querySelector('h2'),headingLabel=heading.querySelector('.project-label'),headingCopy=heading.querySelector(':scope > p'),center=[...root.querySelectorAll('.project-center h3,.project-center p')],top=root.querySelector('.project-top'),modes=root.querySelector('.project-modes');
const pics=items.map(i=>i.im);const introTargets=[headingTitle,headingLabel,headingCopy,...center,top,modes,...pics];
const gate=(el,fn,ratio)=>projectClean.push(seceScrollEntry(el,fn,ratio));
function nativeTween(el,from,to,opts){Object.assign(el.style,from);return ()=>{el.getAnimations().forEach(a=>a.cancel());const a=el.animate([from,to],{...opts,fill:'both'});projectAnims.push(a);a.onfinish=()=>{Object.keys(from).forEach(k=>el.style[k]='');a.cancel()}};}
if(!reduce.matches){
 if(hasGS){
  const headTL=gsap.timeline({paused:true}).fromTo(headingTitle,{y:30,opacity:0,clipPath:'inset(0% 0% 100% 0%)'},{y:0,opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.9,ease:'power4.out',clearProps:'transform,opacity,clipPath'}).fromTo([headingLabel,headingCopy],{y:20,opacity:0},{y:0,opacity:1,duration:.7,stagger:.1,ease:'power2.out',clearProps:'transform,opacity'},'-=.6');gate(heading,()=>headTL.restart(),.8);
  const gallery=gsap.fromTo(pics,{clipPath:'inset(100% 0 0 0)',scale:1.2},{clipPath:'inset(0% 0 0 0)',scale:1,duration:1.3,ease:'expo.out',stagger:{each:.08,from:'random'},clearProps:'clipPath,transform',paused:true});
  const centerTL=gsap.fromTo(center,{y:24,opacity:0},{y:0,opacity:1,duration:1,stagger:.12,ease:'power3.out',delay:.35,clearProps:'transform,opacity',paused:true});gate(stage,()=>{gallery.restart();centerTL.restart()},.88);
  [top,modes].forEach(el=>{const t=gsap.fromTo(el,{y:24,opacity:0},{y:0,opacity:1,duration:1,ease:'power3.out',clearProps:'transform,opacity',paused:true});gate(el,()=>t.restart(),.95)});
 }else{const ease='cubic-bezier(.32,.72,0,1)';const h=nativeTween(headingTitle,{transform:'translateY(30px)',opacity:'0',clipPath:'inset(0% 0% 100% 0%)'},{transform:'none',opacity:'1',clipPath:'inset(0% 0% 0% 0%)'},{duration:900,easing:ease});const a=[headingLabel,headingCopy].map((e,i)=>nativeTween(e,{transform:'translateY(20px)',opacity:'0'},{transform:'none',opacity:'1'},{duration:700,delay:350+i*100,easing:ease}));gate(heading,()=>{h();a.forEach(f=>f())},.8);
  const gallery=pics.map((e,i)=>nativeTween(e,{clipPath:'inset(100% 0 0 0)',transform:'scale(1.2)'},{clipPath:'inset(0% 0 0 0)',transform:'scale(1)'},{duration:1300,delay:i*80,easing:'cubic-bezier(.16,1,.3,1)'}));const ct=center.map((e,i)=>nativeTween(e,{transform:'translateY(24px)',opacity:'0'},{transform:'none',opacity:'1'},{duration:1000,delay:350+i*120,easing:ease}));gate(stage,()=>[...gallery,...ct].forEach(f=>f()),.88);[top,modes].forEach(el=>gate(el,nativeTween(el,{transform:'translateY(24px)',opacity:'0'},{transform:'none',opacity:'1'},{duration:1000,easing:ease}),.95));
 }
}
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)kick();else if(frame){cancelAnimationFrame(frame);frame=0;}},{threshold:0}).observe(stage);
listen(reduce,'change',()=>{if(reduce.matches){projectClean.splice(0).forEach(f=>f());if(window.gsap)gsap.killTweensOf(introTargets);projectAnims.forEach(a=>a.cancel());introTargets.forEach(e=>['opacity','transform','clip-path'].forEach(k=>e.style.removeProperty(k)));}});
if(reduce.matches)setMode('grid');});

;
;

(()=>{
 const root=document.querySelector('#communities');if(!root)return;
 const shell=root.querySelector('#cm-shell'),stage=root.querySelector('#cm-stage'),list=root.querySelector('#cm-list'),count=root.querySelector('#cm-cur'),bar=root.querySelector('#cm-bar');
 const items=[...root.querySelectorAll('.cm-it')].map(el=>({el,hw:el.querySelector('.cm-hw'),hd:el.querySelector('.cm-hd'),bd:el.querySelector('.cm-bd'),bgi:el.querySelector('.cm-bgi'),png:el.querySelector('.cm-png'),ph:el.querySelector('.cm-ph'),tx:[...el.querySelectorAll('.cm-cat,.cm-tx h3,.cm-ds,.cm-ex')]}));
 const hasGS=!!(window.gsap&&window.ScrollTrigger),reduce=matchMedia('(prefers-reduced-motion: reduce)'),ctx=hasGS?gsap.context(()=>{},root):null,mm=hasGS?gsap.matchMedia():null;
 let current=-1,transition=null,motionEnabled=!reduce.matches;
 root.classList.add('cm-js');
 if(mm){mm.add('(prefers-reduced-motion: reduce)',()=>{motionEnabled=false;return()=>{motionEnabled=true}});}
 function updateProgress(index){count.textContent=index<0?'01':String(index+1).padStart(2,'0');bar.style.transform=`scaleX(${index<0?0:(index+1)/items.length})`;}
 function setActive(next,instant=false){
   next=Math.max(-1,Math.min(items.length-1,next));
   if(next===current&&!instant)return;
   transition?.kill();transition=null;
   const heights=items.map(item=>item.bd.hidden?0:item.bd.getBoundingClientRect().height);
   const previous=current;current=next;updateProgress(next);
   items.forEach((item,index)=>{
     const opening=index===next,wasOpen=heights[index]>0;
     item.hd.setAttribute('aria-expanded',String(opening));item.el.classList.toggle('active',opening);
     item.bd.inert=!opening;item.bd.setAttribute('aria-hidden',String(!opening));
     item.hd.setAttribute('aria-controls',item.bd.id);item.bd.setAttribute('aria-labelledby',item.hd.id);
     if(opening){item.bd.hidden=false;item.bd.style.visibility='visible';}
     else if(wasOpen){item.bd.hidden=false;item.bd.style.visibility='visible';}
     else{item.bd.hidden=true;item.bd.style.visibility='hidden';item.bd.style.height='0px';}
   });
   if(instant||!motionEnabled||!hasGS){items.forEach((item,index)=>{const opening=index===next;item.bd.hidden=!opening;item.bd.style.visibility=opening?'visible':'hidden';item.bd.style.height=opening?'auto':'0px';item.bd.inert=!opening;item.bd.setAttribute('aria-hidden',String(!opening));item.hd.setAttribute('aria-expanded',String(opening));item.el.classList.toggle('active',opening);item.hd.querySelector('.cm-ar').style.transform=opening?'rotate(45deg)':'';item.bgi.style.removeProperty('transform');item.bgi.style.removeProperty('opacity');item.png.style.removeProperty('transform');item.png.style.removeProperty('opacity');item.tx.forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('opacity');el.style.removeProperty('visibility')});});if(!instant){window.__lenis?.resize?.();if(hasGS)ScrollTrigger.refresh();}return;}
   ctx.add(()=>{
     const tl=gsap.timeline({defaults:{overwrite:'auto'},onComplete:()=>{
       items.forEach((item,index)=>{if(index!==current){item.bd.hidden=true;item.bd.style.visibility='hidden';item.bd.style.height='0px';}item.bgi.style.removeProperty('will-change');item.png.style.removeProperty('will-change');item.tx.forEach(el=>el.style.removeProperty('will-change'));});
       const lenis=window.__lenis;if(lenis?.resize)lenis.resize();ScrollTrigger.refresh();
     }});transition=tl;
     items.forEach((item,index)=>{
       const opening=index===next,wasOpen=heights[index]>0;
       gsap.to(item.hd.querySelector('.cm-ar'),{rotation:opening?45:0,duration:.35,ease:'power2.out',overwrite:'auto'});
       if(opening){
         gsap.set(item.bd,{height:heights[index]||0,visibility:'visible'});item.bd.hidden=false;
         tl.to(item.bd,{height:'auto',duration:.7,ease:'power3.inOut'},0);
         item.bgi.style.willChange='transform,opacity';item.png.style.willChange='transform,opacity';item.tx.forEach(el=>el.style.willChange='transform,opacity');
         tl.fromTo(item.bgi,{scale:1.08,autoAlpha:0},{scale:1,autoAlpha:1,duration:.7,ease:'power3.out'},.05)
           .fromTo(item.png,{scale:1.08,autoAlpha:0},{scale:1,autoAlpha:1,duration:.7,ease:'power3.out'},.05)
           .fromTo(item.tx,{yPercent:40,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.55,stagger:.06,ease:'power3.out',clearProps:'transform,opacity,visibility'},.2);
       }else if(wasOpen){
         item.bd.inert=true;
         tl.to(item.tx,{autoAlpha:0,duration:.2,ease:'power2.out'},0)
           .to(item.bd,{height:0,duration:.5,ease:'power3.inOut'},0);
       }
     });
   });
 }
 items.forEach((item,index)=>{
   item.bd.hidden=false;item.bd.style.height='auto';item.bd.style.visibility='visible';item.bd.inert=false;
   item.bd.setAttribute('aria-hidden','false');item.hd.setAttribute('aria-expanded','true');item.bd.setAttribute('aria-labelledby',item.hd.id);
   listen(item.hd,'click',()=>setActive(current===index?-1:index));
   listen(item.hd,'keydown',event=>{let target;if(event.key==='ArrowDown')target=(index+1)%items.length;else if(event.key==='ArrowUp')target=(index+items.length-1)%items.length;else if(event.key==='Home')target=0;else if(event.key==='End')target=items.length-1;else return;event.preventDefault();items[target].hd.focus();});
   listen(item.el.querySelector('.cm-ex'),'click',()=>{const dialog=document.querySelector('#dialog');if(!dialog)return;document.querySelector('#title').textContent=item.el.querySelector('.cm-t').textContent;document.querySelector('#detail').textContent=item.el.querySelector('.cm-ds').textContent+' Community participation and facilities are proposed and subject to SECE approval.';dialog.showModal();});
   listen(item.ph,'pointermove',event=>{if(reduce.matches||event.pointerType!=='mouse')return;const rect=item.ph.getBoundingClientRect();if(hasGS)gsap.to(item.png,{x:(event.clientX-rect.left)/rect.width*40-20,duration:.6,ease:'power3.out',overwrite:'auto'});});
   listen(item.ph,'pointerleave',()=>{if(hasGS)gsap.to(item.png,{x:0,duration:.6,ease:'power3.out',overwrite:'auto'});});
 });
 function refresh(){if(hasGS)ScrollTrigger.refresh();window.__lenis?.resize?.();}
 listen(window,'resize',refresh,{passive:true});listen(window.visualViewport,'resize',refresh,{passive:true});
 listen(reduce,'change',()=>{if(reduce.matches){transition?.kill();transition=null;setActive(current,true);}});
 setActive(0,true);
 if(ctx)cleanups.push(()=>ctx.revert());if(mm)cleanups.push(()=>mm.revert());
})();;

;

(()=>{
 const root=document.querySelector('#events');if(!root)return;
 root.classList.add('ev-carousel-ready');
 const stage=root.querySelector('#ev-stage'),viewport=root.querySelector('.ev-viewport'),track=root.querySelector('.ev-track'),cards=[...root.querySelectorAll('.ev-card')],prev=root.querySelector('.ev-prev'),next=root.querySelector('.ev-next'),counter=root.querySelector('.ev-current'),bar=root.querySelector('.ev-progress i'),foot=root.querySelector('.ev-foot'),head=root.querySelector('.ev-head'),dialog=root.querySelector('.ev-detail'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),hasGS=!!(window.gsap&&window.ScrollTrigger),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 if(!cards.length)return;
 let active=0,step=0,maxX=0,pointer=null,moved=false,startX=0,startY=0,lastX=0,lastTime=0,velocity=0,resizeObserver;
 const images=cards.map(card=>card.querySelector('.ev-media img'));
 cards.forEach((card,index)=>{card.querySelector('img').style.pointerEvents='none';card.querySelector('img').draggable=false;card.setAttribute('aria-label',`${index+1} of ${cards.length}`);});
 const setX=hasGS?gsap.quickSetter(track,'x','px'):value=>{track.style.transform=`translate3d(${value}px,0,0)`};
 function measure(){const first=cards[0],style=getComputedStyle(track);step=first.getBoundingClientRect().width+(parseFloat(style.columnGap)||parseFloat(style.gap)||0);maxX=Math.max(0,track.scrollWidth-viewport.clientWidth);}
 function status(index){active=clamp(index,0,cards.length-1);counter.textContent=String(active+1).padStart(2,'0');prev.disabled=active===0;next.disabled=active===cards.length-1;cards.forEach((card,i)=>{card.setAttribute('aria-current',i===active?'true':'false');});if(hasGS&&!reduce.matches)gsap.to(bar,{scaleX:(active+1)/cards.length,duration:.5,ease:'power2.out',overwrite:'auto'});else bar.style.transform=`scaleX(${(active+1)/cards.length})`;}
 function go(index,animate=true){index=clamp(index,0,cards.length-1);status(index);const x=-Math.min(index*step,maxX);track.style.willChange='transform';if(hasGS&&!reduce.matches&&animate){gsap.to(track,{x,duration:.8,ease:'power3.out',overwrite:'auto',onComplete:()=>track.style.removeProperty('will-change')});}else{if(hasGS)gsap.set(track,{x});else setX(x);track.style.removeProperty('will-change');}if(hasGS&&!reduce.matches){cards.forEach((card,i)=>{gsap.to(card,{scale:i===index?1:.97,duration:.6,ease:'power2.out',overwrite:'auto'});const title=card.querySelector('h3'),desc=card.querySelector('p');if(i===index){gsap.fromTo([title,desc],{yPercent:20,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.6,stagger:.05,ease:'power2.out',overwrite:'auto'});}});images.forEach((img,i)=>gsap.to(img,{x:i===index?0:(i<index?'-4%':'4%'),duration:.8,ease:'power2.out',overwrite:'auto'}));}}
 listen(prev,'click',()=>go(active-1));listen(next,'click',()=>go(active+1));
 listen(viewport,'keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();go(active+(event.key==='ArrowRight'?1:-1));}});
 listen(viewport,'pointerdown',event=>{if(!event.isPrimary||event.button!==0)return;pointer=event.pointerId;moved=false;startX=lastX=event.clientX;startY=event.clientY;lastTime=performance.now();velocity=0;});
 listen(viewport,'pointermove',event=>{if(pointer!==event.pointerId)return;const dx=event.clientX-startX,dy=event.clientY-startY;if(!moved&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){moved=true;if(hasGS)gsap.killTweensOf(track);viewport.setPointerCapture(pointer);track.style.willChange='transform';viewport.classList.add('is-dragging');}if(!moved)return;event.preventDefault();const elapsed=Math.max(1,performance.now()-lastTime);velocity=(event.clientX-lastX)/elapsed;lastX=event.clientX;lastTime=performance.now();let x=-active*step+dx;if(x>0)x*=.28;if(x< -maxX)x=-maxX+(x+maxX)*.28;setX(x);});
 const finishPointer=event=>{if(pointer!==event.pointerId)return;const dx=event.clientX-startX;if(moved){if(Math.abs(velocity)>.4)go(active+(velocity<0?1:-1));else if(Math.abs(dx)>step*.2)go(active+(dx<0?1:-1));else go(active);}pointer=null;viewport.classList.remove('is-dragging');track.style.removeProperty('will-change');};
 listen(viewport,'pointerup',finishPointer);listen(viewport,'pointercancel',finishPointer);
 listen(viewport,'click',event=>{if(moved){event.preventDefault();event.stopPropagation();moved=false;}},true);
 listen(viewport,'wheel',event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY)&&Math.abs(event.deltaX)>8){go(active+(event.deltaX>0?1:-1));}}, {passive:true});
 cards.forEach((card,index)=>listen(card.querySelector('button'),'click',()=>{dialog.querySelector('h2').textContent=card.querySelector('h3').textContent;dialog.querySelector('.ev-detail-description').textContent=card.querySelector('.ev-content p').textContent;dialog.querySelector('.ev-detail-tags').textContent=['Embedded systems · Hardware','Teamwork · Prototyping','Research · Technical talks','Demonstrations · Innovation'][index];dialog.querySelector('.ev-detail-image').src=images[index].currentSrc||images[index].src;dialog.showModal();}));listen(dialog.querySelector('.close'),'click',()=>dialog.close());
 const revealCtx=hasGS?gsap.context(()=>{gsap.registerPlugin(ScrollTrigger);const tl=gsap.timeline({scrollTrigger:{trigger:stage,start:'top 80%',once:true}});tl.fromTo(head.querySelectorAll('h2,.ev-intro,.ev-note'),{yPercent:30,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.8,stagger:.1,ease:'power3.out'}).fromTo(cards,{xPercent:8,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:.9,stagger:.12,ease:'power3.out'},.2).fromTo(foot,{autoAlpha:0},{autoAlpha:1,duration:.5,ease:'power3.out'},'>' );},root):null;
 measure();status(0);if(hasGS)gsap.set(track,{x:0});
 if(typeof ResizeObserver!=='undefined'){resizeObserver=new ResizeObserver(()=>{const old=step;measure();if(Math.abs(old-step)>.5)go(active,false);});resizeObserver.observe(viewport);cleanups.push(()=>resizeObserver.disconnect());}
 if(revealCtx)cleanups.push(()=>revealCtx.revert());
})();;

;

near('#achievements',()=>{const root=document.querySelector('#achievements'),head=root.querySelector('.ac-head'),rows=[...root.querySelectorAll('.ac-row')],dialog=root.querySelector('.ac-dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),hasGS=!!(window.gsap&&window.ScrollTrigger);let previous=null;const animations=new Map();
function clear(el){const a=animations.get(el);if(a){a.forEach(x=>{if(x.kill)x.kill();else x.cancel()});animations.delete(el)}el.querySelectorAll('[data-ac-motion]').forEach(x=>{x.style.removeProperty('transform');x.style.removeProperty('opacity')})}
function reveal(el,lines,others){clear(el);if(reduced.matches)return;[...lines,...others].forEach(x=>x.dataset.acMotion='');if(hasGS){const tl=gsap.timeline({defaults:{ease:'power3.out'}});if(lines.length)tl.fromTo(lines,{yPercent:108},{yPercent:0,duration:.9,stagger:.12,clearProps:'transform'},0);if(others.length)tl.fromTo(others,{y:24,opacity:0},{y:0,opacity:1,duration:.72,stagger:.085,clearProps:'transform,opacity'},.12);animations.set(el,[tl]);}else{const a=[...lines.map((x,i)=>x.animate([{transform:'translateY(108%)'},{transform:'none'}],{duration:900,delay:i*120,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'})),...others.map((x,i)=>x.animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:720,delay:120+i*85,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'}))];animations.set(el,a)}}
function entry(el,cb){if(window.seceScrollEntry)seceScrollEntry(el,cb,.88,()=>clear(el));else{let shown=false;new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!shown){shown=true;cb()}else if(!e.isIntersecting){shown=false;clear(el)}})).observe(el)}}
entry(head,()=>reveal(head,[...head.querySelectorAll('.ac-mask>span')],[...head.querySelectorAll('.ac-kicker,.ac-intro')]));rows.forEach(row=>{entry(row,()=>reveal(row,[],[...row.querySelectorAll('.ac-no,.ac-title,.ac-desc,.ac-meta')]));const button=row.querySelector('.ac-trigger'),float=row.querySelector('.ac-float');listen(row,'pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches)return;const r=row.getBoundingClientRect();row.style.setProperty('--ac-x',Math.max(-22,Math.min(22,(e.clientX-r.left-r.width/2)*.055))+'px');row.style.setProperty('--ac-y',Math.max(-14,Math.min(14,(e.clientY-r.top-r.height/2)*.14))+'px')});listen(row,'pointerleave',()=>{row.style.removeProperty('--ac-x');row.style.removeProperty('--ac-y')});const openPreview=(trigger)=>{if(dialog.open)return;previous=trigger;resetZoom();dialog.querySelector('h3').textContent=row.querySelector('.ac-type').textContent;dialog.querySelector('.ac-detail-cert').replaceChildren(float.querySelector('svg').cloneNode(true));dialog.querySelector('.ac-detail-text').textContent=row.querySelector('.ac-desc').textContent;dialog.showModal();document.documentElement.classList.add('ac-modal-open');dialog.scrollTop=0;if(!reduced.matches){if(hasGS)gsap.fromTo(dialog,{opacity:0,y:22,scale:.97},{opacity:1,y:0,scale:1,duration:.45,ease:'power3.out',clearProps:'transform,opacity'});else dialog.animate([{opacity:0,transform:'translateY(22px) scale(.97)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.32,.72,0,1)'})}};listen(button,'click',()=>openPreview(button));const touch=row.querySelector('.ac-touch-trigger');listen(touch,'click',()=>openPreview(touch));listen(row.querySelector('.ac-arrow'),'click',()=>openPreview(touch));});const zoom=dialog.querySelector('.ac-zoom'),cert=dialog.querySelector('.ac-detail-cert');function resetZoom(){cert.classList.remove('ac-enlarged');cert.scrollLeft=0;zoom.setAttribute('aria-pressed','false');zoom.textContent='Enlarge certificate'}listen(zoom,'click',()=>{const on=cert.classList.toggle('ac-enlarged');zoom.setAttribute('aria-pressed',String(on));zoom.textContent=on?'Fit to screen':'Enlarge certificate';if(!on)cert.scrollLeft=0});listen(dialog.querySelector('.close'),'click',()=>dialog.close());listen(dialog,'close',()=>{document.documentElement.classList.remove('ac-modal-open');resetZoom();if(previous)previous.focus({preventScroll:true})});listen(dialog,'click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});listen(reduced,'change',()=>{[head,...rows].forEach(clear)});
});

;



;

(()=>{const root=document.querySelector('#workspaces'),stage=root.querySelector('.ws-stage'),cards=[...root.querySelectorAll('.ws-card')],head=root.querySelector('.ws-head'),lines=[...head.querySelectorAll('.ws-mask>*')],lead=[head.querySelector('.ws-kicker'),head.querySelector('.ws-lede')],note=root.querySelector('.ws-note'),footer=document.querySelector('#sece-footer'),dialog=root.querySelector('.ws-dialog'),reduce=matchMedia('(prefers-reduced-motion:reduce)'),wide=matchMedia('(min-width:1100px) and (min-height:640px)'),gs=!!(window.gsap&&window.ScrollTrigger);let ctx=null,observer=null,raf=0,resizeTimer=0,triggerButton=null,entryAnims=[];const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),part=(p,a,b)=>ease((p-a)/(b-a));
const details=cards.map(c=>({title:c.querySelector('h3').textContent,desc:c.querySelector('.ws-card-copy p').textContent,domain:c.querySelector('.ws-domain').textContent,features:[...c.querySelectorAll('li')].map(e=>e.textContent),image:c.querySelector('.ws-dashboard').src}));
function open(i,b){const d=details[i];if(!d)return;triggerButton=b;dialog.querySelector('h3').textContent=d.title;const body=dialog.querySelector('.ws-dialog-body');body.replaceChildren();const img=new Image();img.src=d.image;img.alt=d.title+' dashboard concept';const desc=document.createElement('p');desc.textContent=d.desc;const list=document.createElement('ul');d.features.forEach(f=>{const li=document.createElement('li');li.textContent=f;list.append(li)});const domain=document.createElement('p');domain.textContent='Proposed address: '+d.domain;body.append(img,desc,list,domain);dialog.showModal();dialog.scrollTop=0;document.documentElement.classList.add('ws-modal-open');if(!reduce.matches){if(gs)gsap.fromTo(dialog,{y:20,opacity:0,scale:.97},{y:0,opacity:1,scale:1,duration:.4,ease:'power3.out',clearProps:'transform,opacity'});else dialog.animate([{opacity:0,transform:'translateY(20px) scale(.97)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.32,.72,0,1)'})}}
document.querySelectorAll('[data-ws-open]').forEach(b=>listen(b,'click',()=>{if(b.dataset.wsOpen==='0'){location.href='/login';return}open(+b.dataset.wsOpen,b)}));listen(dialog.querySelector('.ws-close'),'click',()=>dialog.close());listen(dialog,'close',()=>{document.documentElement.classList.remove('ws-modal-open');triggerButton?.focus({preventScroll:true})});listen(dialog,'click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
const allMotion=[...lines,...lead,note,...cards,...cards.flatMap(c=>[c.querySelector('.ws-dashboard'),c.querySelector('.ws-icon'),c.querySelector('.ws-card-copy')]),...footer.querySelectorAll('.ft-brand,.ft-links>div,.ft-word,.ft-bottom')];
function clear(){ctx?.revert();ctx=null;observer?.disconnect();observer=null;cancelAnimationFrame(raf);raf=0;entryAnims.forEach(a=>a.cancel());entryAnims=[];root.classList.remove('ws-pin','ws-native');allMotion.forEach(e=>{for(const k of ['transform','opacity','clip-path','visibility','pointer-events'])e.style.removeProperty(k)})}
function draw(p){p=clamp(p);lines.forEach((el,i)=>{const q=part(p,0+i*.045,.22+i*.05);el.style.transform=`translateY(${(1-q)*105}%)`;el.style.opacity=q});lead.forEach((e,i)=>{const q=part(p,.04+i*.035,.26+i*.035);e.style.opacity=q;e.style.transform=`translateY(${(1-q)*20}px)`});cards.forEach((c,i)=>{const q=part(p,.18+i*.045,.62+i*.06),appear=part(p,.12+i*.035,.32+i*.04),dist=c.offsetWidth+24;c.style.transform=`translate3d(${(1-i)*dist*.72*(1-q)}px,${(1-q)*(35+i*15)}px,0) scale(${.78+.22*q}) rotate(${(i-1)*5*(1-q)}deg)`;c.style.opacity=appear;c.style.pointerEvents=p>.78?'auto':'none';const pic=c.querySelector('.ws-dashboard'),icon=c.querySelector('.ws-icon'),copy=c.querySelector('.ws-card-copy'),a=part(p,.35+i*.045,.71+i*.05),b=part(p,.40+i*.04,.79+i*.045),t=part(p,.43+i*.045,.84+i*.04);pic.style.clipPath=`inset(${100*(1-a)}% 0 0 0 round 10px)`;icon.style.opacity=b;icon.style.transform=`translate3d(0,${(1-b)*65}px,0) rotate(${(1-b)*-17}deg) scale(${.65+.35*b})`;copy.style.opacity=t;copy.style.transform=`translateY(${22*(1-t)}px)`});note.style.opacity=part(p,.72,.95)}
function native(){raf=0;if(!root.classList.contains('ws-native'))return;draw(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-stage.offsetHeight))}function tick(){if(!gs&&!raf&&root.classList.contains('ws-native'))raf=requestAnimationFrame(native)}
function enter(el,children){if(footer.contains(el))return;if(gs){const tl=gsap.timeline({scrollTrigger:{trigger:el,start:footer.contains(el)?'top 98%':'top 94%',end:footer.contains(el)?'bottom top':'bottom 10%',toggleActions:footer.contains(el)?'play none restart none':'play reverse play reverse'},defaults:{duration:.7,ease:'power3.out'}});children.forEach((v,i)=>tl.fromTo(v.e,v.from,v.to||{opacity:1,y:0},i*.08));}else{observer.observe(el);el._wsEntry=children}}
function init(){if(root.dataset.hydrated!=='true')return;clear();if(reduce.matches)return;if(!gs){observer=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const list=e.target._wsEntry||[];list.forEach((v,i)=>{const x=v.e;if(x._wsAnim)x._wsAnim.cancel();const from={opacity:v.from.opacity??1,transform:`translateY(${v.from.y||0}px) scale(${v.from.scale||1}) rotate(${v.from.rotation||0}deg)`};if(v.from.clipPath)from.clipPath=v.from.clipPath;const to={opacity:1,transform:'none'};if(v.from.clipPath)to.clipPath='inset(0% 0 0 0)';x._wsAnim=x.animate([from,to],{duration:720,delay:i*80,easing:'cubic-bezier(.32,.72,0,1)'});entryAnims.push(x._wsAnim)})}),{threshold:.05})}
const setup=()=>{const st=getComputedStyle(stage),inner=stage.querySelector('.ws-inner'),fits=inner.offsetHeight+parseFloat(st.paddingTop)+parseFloat(st.paddingBottom)<=Math.min(stage.clientHeight,innerHeight)+1;if(wide.matches&&fits){root.classList.add('ws-native');if(gs){const state={p:0};draw(0);gsap.to(state,{p:1,ease:'none',onUpdate:()=>draw(state.p),scrollTrigger:{trigger:root,start:'top top',end:'bottom bottom',scrub:.65,invalidateOnRefresh:true,onRefresh:()=>draw(state.p)}})}else{native()}}else{enter(head,[...lines.map(e=>({e,from:{y:48,opacity:0}})),...lead.map(e=>({e,from:{y:18,opacity:0}}))]);cards.forEach(c=>{const pic=c.querySelector('.ws-dashboard'),ico=c.querySelector('.ws-icon'),copy=c.querySelector('.ws-card-copy');enter(c,[{e:c,from:{opacity:0,y:24}},{e:pic,from:{clipPath:'inset(100% 0 0 0)'},to:{clipPath:'inset(0% 0 0 0)'}},{e:ico,from:{opacity:0,y:48,rotation:-16,scale:.65},to:{opacity:1,y:0,rotation:0,scale:1}},{e:copy,from:{opacity:0,y:20}}])})}enter(footer.querySelector('.ft-top'),[...footer.querySelectorAll('.ft-brand,.ft-links>div')].map(e=>({e,from:{opacity:0,y:25}})));enter(footer.querySelector('.ft-word-wrap'),[{e:footer.querySelector('.ft-word'),from:{y:90,opacity:0}}]);enter(footer.querySelector('.ft-bottom'),[{e:footer.querySelector('.ft-bottom'),from:{y:15,opacity:0}}])};if(gs){ctx=gsap.context(setup);ScrollTrigger.refresh()}else setup()}
function schedule(){clearTimeout(resizeTimer);resizeTimer=setTimeout(init,140)}listen(wide,'change',schedule);listen(reduce,'change',init);listen(window,'scroll',tick,{passive:true});listen(window,'resize',schedule,{passive:true});listen(document,'fullscreenchange',schedule);listen(window.visualViewport,'resize',schedule,{passive:true});document.fonts?.ready.then(owned(schedule));if(root.dataset.hydrated==='true')init();else listen(root,'sece:hydrated',init,{once:true});})();

;
if(!document.querySelector('.nh-nav[data-react-nav="true"]'))(()=>{
const nav=document.querySelector('.nh-nav'),panel=document.getElementById('sn-panel'),button=nav.querySelector('.sn-menu'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:950px)'),hasGS=!!(window.gsap&&window.ScrollTrigger);let frame=0,anim=null,menuAnim=null,opened=false,version=0;const state={p:0};
const clamp=v=>Math.max(0,Math.min(1,v));let target=clamp(scrollY/150),last=0,quick=null;
function paint(p){const w=document.documentElement.clientWidth,gap=mobile.matches?(w<=360?6:10):Math.max(24,(w-1220)/2),y=mobile.matches?8:12;nav.style.setProperty('--sn-p',p.toFixed(4));nav.style.setProperty('--sn-inset',`${p*gap}px`);nav.style.setProperty('--sn-y',`${p*y}px`);nav.style.setProperty('--sn-radius',`${p*(mobile.matches?28:36)}px`);nav.style.setProperty('--sn-alpha',(.93-.13*p).toFixed(3));nav.style.setProperty('--sn-shadow',(.105*p).toFixed(3));const r=nav.getBoundingClientRect();document.documentElement.style.setProperty('--sn-panel-top',`${Math.max(0,r.bottom)+9}px`);document.documentElement.style.setProperty('--sn-panel-right',`${Math.max(10,w-r.right)}px`);}
function nativeFrame(t){frame=0;const dt=last?Math.min(50,t-last):16.7;last=t;state.p+=(target-state.p)*(1-Math.exp(-dt/65));if(Math.abs(state.p-target)<.001)state.p=target;paint(state.p);if(state.p!==target)frame=requestAnimationFrame(nativeFrame);else last=0;}
function resetMotion(){cancelAnimationFrame(frame);frame=0;last=0;quick?.tween?.kill();quick=null;target=clamp(scrollY/150);state.p=target;paint(state.p);if(hasGS&&!reduce.matches)quick=gsap.quickTo(state,'p',{duration:.4,ease:'power3.out',onUpdate:()=>paint(state.p)});}
function queue(){target=clamp(scrollY/150);if(reduce.matches){state.p=target;paint(state.p)}else if(quick){quick(target)}else if(!frame){frame=requestAnimationFrame(nativeFrame)}}
listen(window,'scroll',queue,{passive:true});listen(window,'resize',()=>{paint(state.p);queue()},{passive:true});listen(window.visualViewport,'resize',()=>paint(state.p),{passive:true});listen(reduce,'change',resetMotion);resetMotion();
function setMenu(on,focus=false){if(on&&!mobile.matches)return;if(on===opened)return;opened=on;const id=++version;menuAnim?.kill?.();menuAnim?.cancel?.();button.setAttribute('aria-expanded',String(on));button.setAttribute('aria-label',on?'Close navigation menu':'Open navigation menu');if(on){panel.hidden=false;panel.inert=false}else panel.inert=true;const done=()=>{if(id!==version)return;if(!on){panel.hidden=true;panel.removeAttribute('style')}else{panel.style.removeProperty('opacity');panel.style.removeProperty('transform');panel.style.removeProperty('visibility')}};if(reduce.matches){done()}else if(hasGS){if(on){menuAnim=gsap.fromTo(panel,{autoAlpha:0,y:-10,scale:.96},{autoAlpha:1,y:0,scale:1,duration:.38,ease:'power3.out',overwrite:true,onComplete:done});gsap.fromTo(panel.querySelectorAll('a'),{opacity:0,y:-7},{opacity:1,y:0,stagger:.022,duration:.3,ease:'power2.out',overwrite:true})}else menuAnim=gsap.to(panel,{autoAlpha:0,y:-8,scale:.97,duration:.23,ease:'power2.in',overwrite:true,onComplete:done})}else if(panel.animate){menuAnim=panel.animate(on?[{opacity:0,transform:'translateY(-10px) scale(.96)'},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-8px) scale(.97)'}],{duration:on?320:210,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'});menuAnim.onfinish=()=>{menuAnim.cancel();done()}}else done();if(focus&&!on)button.focus({preventScroll:true});}
listen(mobile,'change',e=>{if(!e.matches)setMenu(false);paint(state.p)});listen(button,'click',()=>setMenu(!opened));listen(document,'pointerdown',e=>{if(opened&&!panel.contains(e.target)&&!button.contains(e.target))setMenu(false)});listen(document,'keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();setMenu(false,true)}});panel.querySelectorAll('a').forEach(a=>listen(a,'click',()=>setMenu(false,true)));nav.querySelectorAll('a').forEach(a=>listen(a,'click',()=>setMenu(false)));listen(window,'hashchange',()=>setMenu(false));
})();
;
(()=>{const wrap=document.querySelector('#sece-footer .ft-word-wrap'),word=wrap.querySelector('.ft-word');let r=0;function fit(){r=0;word.style.removeProperty('--ft-fit');const size=parseFloat(getComputedStyle(word).fontSize),w=word.offsetWidth,available=wrap.clientWidth-2;if(w>available&&available>0)word.style.setProperty('--ft-fit',Math.floor(size*available/w)+'px')}function request(){if(!r)r=requestAnimationFrame(fit)}listen(window,'resize',request,{passive:true});listen(document,'fullscreenchange',request);document.fonts?.ready.then(owned(request));if(window.ResizeObserver)new ResizeObserver(request).observe(wrap);fit()})();

  });
  return () => {
    disposed = true;
    cleanups.reverse().forEach(cleanup => cleanup());
    gsap.ticker.remove(flushFrames);
    frames.clear();
    timers.forEach(id => window.clearTimeout(id));
    scope.revert();
    delete window.seceScrollEntry;
  };
};

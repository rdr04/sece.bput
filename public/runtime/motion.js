/* One frame loop, persistent velocity, no input locks. GSAP owns scroll scenes;
   this controller owns only explicitly requested interaction properties. */
(()=>{
  const presets={snappy:{stiffness:500,damping:35,mass:.7},smooth:{stiffness:300,damping:30,mass:1},spatial:{stiffness:220,damping:28,mass:1},elastic:{stiffness:350,damping:22,mass:.8}};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), states=new Map(),callbacks=new Map();let frame=0,last=0;
  function paint(el,key,value){if(key==='x')el.style.translate=`${value}px 0`;else if(key==='y')el.style.translate=`0 ${value}px`;else if(key==='scaleX')el.style.scale=`${value} 1`;else if(key==='width')el.style.width=`${value}px`;else el.style[key]=String(value)}
  function tick(time){const dt=Math.min((time-last)/1000||1/60,1/30);last=time;
    for(const [el,properties] of states){if(!el.isConnected){states.delete(el);callbacks.delete(el);continue}
      for(const [key,s] of properties){const {stiffness:k,damping:d,mass:m}=s.preset;
        // Small integration substeps keep high-stiffness presets stable on slow frames.
        for(let i=0;i<4;i++){s.v+=(-k*(s.value-s.target)-d*s.v)/m*dt/4;s.value+=s.v*dt/4}
        if(Math.abs(s.v)<.001&&Math.abs(s.value-s.target)<.001){s.value=s.target;properties.delete(key)}paint(el,key,s.value);
      }if(!properties.size){states.delete(el);const done=callbacks.get(el);callbacks.delete(el);done?.()}
    }frame=states.size?requestAnimationFrame(tick):0;
  }
  function to(el,values,preset='smooth',done){if(!el)return;callbacks.delete(el);let properties=states.get(el)||new Map();
    for(const [key,target] of Object.entries(values)){if(reduced.matches){paint(el,key,target);properties.delete(key);continue}
      const current=properties.get(key),parsed=parseFloat(el.style[key==='x'||key==='y'?'translate':key==='scaleX'?'scale':key]);properties.set(key,current?{...current,target,preset:presets[preset]}:{value:Number.isFinite(parsed)?parsed:(key==='scale'||key==='scaleX'||key==='opacity'?1:0),target,v:0,preset:presets[preset]});
    }if(properties.size){states.set(el,properties);if(done)callbacks.set(el,done);if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}else done?.();
  }
  reduced.addEventListener('change',()=>{for(const [el,properties] of states)for(const [key,s] of properties)paint(el,key,s.target);states.clear();cancelAnimationFrame(frame);frame=0;const done=[...callbacks.values()];callbacks.clear();done.forEach(fn=>fn())});
  let pressed=null;
  function release(){if(pressed){to(pressed,{scale:1},'snappy');pressed=null}}
  document.addEventListener('pointerdown',e=>{const button=e.target.closest('button:not(:disabled),a.sece-action');if(!button||e.button!==0)return;release();pressed=button;to(button,{scale:.985},'snappy')},{passive:true});
  document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});window.addEventListener('blur',release);
  document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&e.target.matches('button:not(:disabled)')){pressed=e.target;to(pressed,{scale:.985},'snappy')}});
  document.addEventListener('keyup',release);
  document.addEventListener('toggle',e=>{if(e.target.matches?.('.sece-experience details[open]')){const panel=e.target.querySelector('.sece-menu');if(panel){panel.style.translate='0 -4px';to(panel,{y:0},'smooth')}}},true);
  window.SECEMotion={to,presets,reduced};
})();

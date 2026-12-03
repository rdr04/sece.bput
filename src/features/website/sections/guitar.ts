import { gsap } from "gsap";
import { stringShape, vibrationAt, crossing } from "./guitarMath";

type StringState = {
  el: HTMLButtonElement; path: SVGPathElement; label: HTMLElement;
  frequency: number; bounds: DOMRect; x: number; amplitude: number;
  started: number; held: boolean; timeline?: gsap.core.Timeline;
};
type Track = { x:number; y:number; time:number; string?:StringState; originY:number; moved:boolean; touch:boolean };

/** One controller per instrument: event-driven rendering, native touch scrolling,
 * reusable SVG paths and audio-thread synthesis of the original nine harmonics. */
export function mountGuitar(root: HTMLElement) {
  const abort = new AbortController();
  const listen = <K extends keyof DocumentEventMap>(target: EventTarget, name: K, handler: (event: DocumentEventMap[K]) => void) =>
    target.addEventListener(name, handler as EventListener, {passive:true, signal:abort.signal});
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const button = root.querySelector<HTMLButtonElement>("[data-guitar-sound], #guitarSound")!;
  const hint = root.querySelector<HTMLElement>("[data-string-hint], #stringHint")!;
  const strings: StringState[] = [...root.querySelectorAll<HTMLButtonElement>(".guitar-string")].map((el,i)=>({
    el, path:el.querySelector<SVGPathElement>("path")!, label:el.querySelector<HTMLElement>(".string-note")!,
    frequency:[164.8138,195.9977,246.9417][i], bounds:el.getBoundingClientRect(), x:.5, amplitude:0, started:0, held:false,
  }));
  const tracks = new Map<number,Track>();
  const voices = new Set<()=>void>();
  let audio: AudioContext | undefined, master: GainNode | undefined;
  let sound=false, disposed=false, visible=true, frame=0, epoch=0;
  const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
  function measure() { if(visible) strings.forEach(s=>{s.bounds=s.el.getBoundingClientRect()}); }
  function soundUI() { button.setAttribute("aria-pressed",String(sound)); button.textContent=sound?"Sound on \u266b":"Sound off \u266b"; hint.textContent=sound?"Pluck or swipe across the strings":"Sound muted"; }
  function clearLabels() { strings.forEach(s=>{s.timeline?.kill();s.timeline=undefined;gsap.set(s.label,{opacity:0,y:0,scale:1})}); }
  function reset() {
    epoch++; cancelAnimationFrame(frame); frame=0; clearLabels();
    for(const [id,track] of tracks) if(track.string?.el.hasPointerCapture(id)) track.string.el.releasePointerCapture(id);
    tracks.clear();
    strings.forEach(s=>{s.amplitude=0;s.held=false;s.path.setAttribute("d","M0 15L400 15");s.el.classList.remove("is-plucked")});
  }
  function reveal(s:StringState) {
    s.timeline?.kill();
    s.timeline=gsap.timeline();
    if(reduced.matches) s.timeline.set(s.label,{opacity:1}).set(s.label,{opacity:0},.3);
    else s.timeline.to(s.label,{opacity:1,y:-4,scale:1,duration:.14,ease:"power2.out"})
      .to(s.label,{opacity:0,y:-9,duration:.35,delay:.3,ease:"power2.out"});
  }
  function play(s:StringState,x:number,velocity:number) {
    if(!sound || !audio || !master || audio.state!=="running" || disposed || document.hidden) return;
    const t=audio.currentTime, duration=1.55;
    const filter=audio.createBiquadFilter(), envelope=audio.createGain();
    filter.type="lowpass";filter.frequency.value=2800;
    envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(1,t+.004);
    envelope.gain.setValueAtTime(1,t+duration-.05);envelope.gain.linearRampToValueAtTime(0,t+duration);
    filter.connect(envelope);envelope.connect(master);
    const oscillators:OscillatorNode[]=[], gains:GainNode[]=[];
    for(let h=1;h<=9;h++) {
      const oscillator=audio.createOscillator(), gain=audio.createGain();
      oscillator.frequency.value=s.frequency*h;
      const amplitude=Math.sin(Math.PI*h*clamp(x,.09,.91))/(h*h)*(.22+.25*clamp(velocity,0,1));
      gain.gain.setValueAtTime(amplitude,t);gain.gain.setTargetAtTime(0,t,1/(3+h*.65));
      oscillator.connect(gain);gain.connect(filter);oscillator.start(t);oscillator.stop(t+duration);
      oscillators.push(oscillator);gains.push(gain);
    }
    let stopped=false;
    const stop=()=>{if(stopped)return;stopped=true;oscillators.forEach(o=>{o.onended=null;try{o.stop()}catch{}o.disconnect()});gains.forEach(g=>g.disconnect());filter.disconnect();envelope.disconnect();voices.delete(stop)};
    oscillators[0].onended=stop;voices.add(stop);reveal(s);
  }
  async function enableAudio() {
    const AC=window.AudioContext || (window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!AC){hint.textContent="Audio is not supported in this browser";return false;}
    try {
      if(!audio) {
        audio=new AC({latencyHint:"interactive"});master=audio.createGain();master.gain.value=.24;
        const compressor=audio.createDynamicsCompressor();compressor.threshold.value=-22;compressor.ratio.value=5;
        master.connect(compressor);compressor.connect(audio.destination);
      }
      if(audio.state!=="running") await audio.resume();
      return !disposed;
    } catch { hint.textContent="Audio unavailable. Try enabling sound again.";return false; }
  }
  function draw(s:StringState,amplitude:number) { s.path.setAttribute("d",stringShape(s.x,reduced.matches?0:amplitude)); }
  function tick(time:number) {
    frame=0;let active=false;
    for(const s of strings) {
      if(!s.amplitude || s.held) continue;
      const amplitude=vibrationAt(s.amplitude,(time-s.started)/1000);
      draw(s,amplitude);
      if(amplitude===0 && time-s.started>=1050){s.amplitude=0;s.el.classList.remove("is-plucked")}else active=true;
    }
    if(active && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function start() {if(!frame && !reduced.matches && visible)frame=requestAnimationFrame(tick);}
  function pluck(s:StringState,x:number,direction=1,velocity=.7,trusted=false) {
    s.x=clamp(x,.04,.96);s.amplitude=direction*(9+12*clamp(velocity,0,1));s.started=performance.now();s.held=false;
    s.el.classList.add("is-plucked");draw(s,s.amplitude);
    if(reduced.matches){s.amplitude=0;s.el.classList.remove("is-plucked")}else start();
    if(sound && trusted && audio?.state!=="running") {
      const generation=epoch;void enableAudio().then(ok=>{if(ok && generation===epoch)play(s,x,velocity)});
    } else play(s,x,velocity);
  }
  listen(button,"click",()=>{
    sound=!sound;epoch++;clearLabels();soundUI();
    if(sound) {const generation=epoch;void enableAudio().then(ok=>{if(generation!==epoch)return;if(!ok){sound=false;soundUI()}else master?.gain.setTargetAtTime(.24,audio!.currentTime,.015)})}
    else if(audio && master) {master.gain.setTargetAtTime(0,audio.currentTime,.015);}
  });
  for(const s of strings) {
    gsap.set(s.label,{opacity:0,scale:.92});
    listen(s.el,"pointerdown",e=>{
      if(e.button!==0)return; measure();
      tracks.set(e.pointerId,{x:e.clientX,y:e.clientY,time:performance.now(),string:s,originY:e.clientY,moved:false,touch:e.pointerType==="touch"});
      pluck(s,(e.clientX-s.bounds.left)/s.bounds.width,1,.7,e.isTrusted);
      if(e.isTrusted)navigator.vibrate?.(5);
    });
    // Native button click is the single keyboard/assistive-technology activation path.
    listen(s.el,"click",e=>{if(e.detail===0)pluck(s,.45,1,.7,e.isTrusted)});
  }
  listen(document,"pointermove",e=>{
    if(!visible || document.hidden)return;
    let track=tracks.get(e.pointerId);
    if(!track){if(e.pointerType==="touch")return;track={x:e.clientX,y:e.clientY,time:performance.now(),originY:e.clientY,moved:false,touch:false};tracks.set(e.pointerId,track);return;}
    const now=performance.now(),dy=e.clientY-track.y;
    // Touch pan-y remains browser-owned. It sends pointercancel when scrolling wins.
    if(track.string && e.buttons===1 && !track.touch) {
      const s=track.string,delta=e.clientY-track.originY;
      if(Math.abs(delta)>3 && Math.abs(delta)<30){
        track.moved=true;s.held=true;s.amplitude=clamp(delta,-27,27);s.x=clamp((e.clientX-s.bounds.left)/s.bounds.width,.04,.96);draw(s,s.amplitude);
        if(!s.el.hasPointerCapture(e.pointerId))s.el.setPointerCapture(e.pointerId);
      } else if(Math.abs(delta)>=30 && s.held){s.held=false;s.started=now;start();}
    }
    if(Math.abs(dy)>.5)for(const s of strings){
      if(s===track.string)continue;
      const x=crossing(track.x,track.y,e.clientX,e.clientY,s.bounds);
      if(x!==null)pluck(s,x,Math.sign(dy),clamp(Math.abs(dy)/Math.max(1,now-track.time)*.65,.2,1),e.isTrusted);
    }
    track.x=e.clientX;track.y=e.clientY;track.time=now;
  });
  const release=(e:PointerEvent)=>{
    const track=tracks.get(e.pointerId),s=track?.string;
    if(s){if(s.el.hasPointerCapture(e.pointerId))s.el.releasePointerCapture(e.pointerId);if(s.held){s.held=false;s.started=performance.now();start()}}
    tracks.delete(e.pointerId);
  };
  listen(document,"pointerup",release);listen(document,"pointercancel",release);
  listen(window,"blur",reset);listen(document,"pointerleave",reset);
  listen(document,"visibilitychange",()=>{if(document.hidden){reset();voices.forEach(stop=>stop());void audio?.suspend().catch(()=>{})}});
  listen(window,"scroll",()=>{measure();tracks.clear()});listen(window,"resize",()=>{reset();measure()});
  reduced.addEventListener("change",reset,{signal:abort.signal});
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure();else reset()});visibility.observe(root);
  const resize=new ResizeObserver(measure);resize.observe(root);
  soundUI();
  return {reset,destroy:()=>{disposed=true;abort.abort();visibility.disconnect();resize.disconnect();reset();voices.forEach(stop=>stop());void audio?.close().catch(()=>{})}};
}


// @ts-nocheck
"use client";
// Original event artwork and imperative animation engine retained for visual fidelity.
// GSAP owns scroll-linked scenes; browser scrolling remains native.
import { useEffect, useRef } from "react";
import { mountGuitar } from "./guitar";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=Bricolage+Grotesque:wght@400;600;700;800&display=swap');

.sece-events{--blue:#0071e3;--deep:#003b78;--paper:#fff;--ink:#0071e3;--pad:clamp(20px,3.2vw,64px);--line:rgba(0,113,227,.34)}.sece-events *{box-sizing:border-box}.sece-events{scroll-behavior:auto}.sece-events{margin:0;background:var(--blue);color:var(--ink);font:400 15px/1.55 Sora,Arial,sans-serif}.sece-events button,.sece-events a{font:inherit;color:inherit}.sece-events button{cursor:pointer}.sece-events a{text-decoration:none}.sece-events button{background:none;border:0}.sece-events button:focus-visible,.sece-events a:focus-visible{outline:2px solid currentColor;outline-offset:5px}.sece-events h1,.sece-events h2,.sece-events h3,.sece-events p{margin:0}.sece-events h1,.sece-events h2,.sece-events h3{font-family:"Bricolage Grotesque",Sora,Arial,sans-serif;font-weight:700;line-height:.99;letter-spacing:-.055em}.sece-events h1{font-size:clamp(47px,7.9vw,150px)}.sece-events h2{font-size:clamp(35px,4.8vw,85px)}.sece-events h3{font-size:clamp(26px,3.5vw,62px)}.sece-events .eyebrow{font-size:10px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}.sece-events .muted{opacity:.75}.sece-events .serif{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;letter-spacing:-.035em}.sece-events .main{position:relative;z-index:2;background:var(--paper)}.sece-events .wrap{padding-left:var(--pad);padding-right:var(--pad)}.sece-events .feature{display:grid;grid-template-columns:55fr 45fr;gap:clamp(15px,2vw,40px);padding-bottom:clamp(60px,8vw,130px)}.sece-events .feature .copy,.sece-events .archive .copy,.sece-events .news-list{display:flex;flex-direction:column;min-width:0}.sece-events .copy .eyebrow{margin-bottom:14px}.sece-events .copy h2,.sece-events .copy h3{max-width:720px}.sece-events .copy p{max-width:43ch;margin-top:16px;line-height:1.5;font-size:clamp(13px,1.35vw,20px)}.sece-events .copy .rule{height:1px;background:currentColor;opacity:.4;margin-bottom:17px}.sece-events .arrow{margin-top:auto;align-self:flex-end;font-size:clamp(13px,1.5vw,22px);font-weight:700;display:inline-flex;gap:.5em;padding:24px 0 0;text-align:right}.sece-events .arrow span{display:inline-block;transition:transform .25s}.sece-events .arrow:hover span,.sece-events .arrow:focus-visible span{transform:translateX(.35em)}.sece-events .frame{display:block;position:relative;background:currentColor;padding:5px;aspect-ratio:1.65;overflow:hidden;isolation:isolate;clip-path:polygon(0 0,50% 0,100% 0,100% 50%,100% 100%,50% 100%,0 100%,0 50%)}.sece-events .frame svg{width:100%;height:100%;display:block;pointer-events:none}.sece-events .frame .art{width:100%;height:100%;object-fit:cover;display:block}.sece-events .archive-head{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:24px;padding:30px var(--pad) 42px}.sece-events .progressline{height:1px;background:var(--line);position:relative;overflow:hidden}.sece-events .progressline b{display:block;width:13%;height:2px;background:var(--blue);transform:translateX(0)}.sece-events .filterbar{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:0 var(--pad) 22px;font-size:12px}.sece-events .filterbar button{border:1px solid var(--line);border-radius:30px;padding:6px 12px}.sece-events .filterbar button[aria-pressed=true]{background:var(--blue);color:white}.sece-events .filterbar input{margin-left:auto;border:0;border-bottom:1px solid var(--line);padding:8px 0;background:white;color:var(--blue);font:inherit;max-width:180px}.sece-events .archive{margin:0 var(--pad);border-top:1px solid var(--line)}.sece-events .archive-row{border-bottom:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;gap:3vw;padding:16px 0 24px;align-items:stretch;min-height:220px}.sece-events .archive-row:nth-child(3n/**/+2){grid-template-columns:1.35fr .65fr}.sece-events .archive-row:nth-child(3n){grid-template-columns:.8fr 1.2fr}.sece-events .archive-row .frame{min-width:0;align-self:center}.sece-events .archive-row[hidden]{display:none}.sece-events .archive-row .copy{padding:6px 0}.sece-events .archive-row .copy p{font-size:clamp(12px,1.1vw,16px)}.sece-events .empty{padding:30px 0}.sece-events .blue-section{background:var(--blue);color:white}.sece-events .work{display:grid;grid-template-columns:1fr 1fr;gap:5vw;padding-top:clamp(42px,6vw,95px);padding-bottom:clamp(70px,10vw,155px);margin-top:100px}.sece-events .work .copy{min-height:260px}.sece-events .work p{max-width:46ch}.sece-events .news{padding-top:25px;padding-bottom:clamp(65px,8vw,130px)}.sece-events .news>h2{margin-bottom:28px}.sece-events .news .feature{padding:0 0 65px}.sece-events .stackrow{display:grid;grid-template-columns:55fr 45fr;gap:3vw;align-items:stretch}.sece-events .stack{position:relative;min-height:clamp(240px,29vw,490px);isolation:isolate}.sece-events .stackcard{position:absolute;width:25%;aspect-ratio:.73;left:var(--x);top:var(--y);transform:rotate(var(--r));padding:3px;background:white;box-shadow:0 3px 15px #00346735;transform-origin:center;z-index:var(--z);color:var(--blue)}.sece-events .stackcard svg{display:block;width:100%;height:100%}.sece-events .news-list h3{font-size:clamp(25px,3vw,45px);margin-bottom:12px}.sece-events .newsline{position:relative;display:flex;justify-content:space-between;gap:12px;text-align:left;padding:14px 0 20px;font-size:14px;width:100%}.sece-events .newsline small{font-size:9px;opacity:.78;white-space:nowrap}.sece-events .newsline svg{position:absolute;bottom:0;left:0;width:100%;height:20px;overflow:visible;pointer-events:none}.sece-events .newsline path{fill:none;stroke:#ffffff99;stroke-width:1;vector-effect:non-scaling-stroke}.sece-events .footer{position:fixed;z-index:0;bottom:0;left:0;right:0;background:var(--blue);color:white;padding:40px var(--pad) 20px;overflow:hidden}.sece-events .footer-top{display:flex;justify-content:space-between;gap:20px;align-items:end}.sece-events .footer-word{font-family:"Bricolage Grotesque",Sora,Arial,sans-serif;line-height:.78;font-size:clamp(95px,24vw,520px);font-weight:800;letter-spacing:-.09em;white-space:nowrap;position:relative;margin:30px 0 25px}.sece-events .footer-doodle{width:clamp(48px,11vw,160px);height:auto;position:absolute;right:5%;top:20%;color:white}.sece-events .footer-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px;border-top:1px solid #fff7;padding-top:15px;font-size:11px}.sece-events .spacer{position:relative;z-index:1;pointer-events:none}.sece-events .cursor,.sece-events .ringcursor{position:fixed;left:0;top:0;z-index:1000;pointer-events:none;border-radius:50%;display:none;transform:translate(-50%,-50%)}.sece-events .cursor{opacity:0;width:6px;height:6px;background:var(--blue)}.sece-events .ringcursor{width:34px;height:34px;border:1px solid var(--blue);opacity:0}.sece-events .cursor.white{background:white}.sece-events .ringcursor.white{border-color:white}.sece-events .detail{padding:130px var(--pad) 90px;min-height:90vh}.sece-events .detail-grid{display:grid;grid-template-columns:55fr 45fr;gap:3vw;margin:30px 0 60px}.sece-events .detail .back{font-size:13px}.sece-events .detail-body{display:grid;grid-template-columns:1fr 1fr;gap:5vw;border-top:1px solid var(--line);padding-top:30px}.sece-events .detail-body p{margin:15px 0}.sece-events .detail-body ol{padding-left:22px}.sece-events .detail-body li{padding:10px 0;border-bottom:1px solid var(--line)}.sece-events .notice{font-size:11px;opacity:.8;margin-top:10px}.sece-events .action{display:inline-block;background:var(--blue);color:white;padding:13px 18px;margin-top:20px;border:1px solid var(--blue)}.sece-events .action:hover{background:white;color:var(--blue)}.sece-events.no-motion *{animation:none!important;transition:none!important;scroll-behavior:auto!important}.sece-events.no-motion .cursor,.sece-events.no-motion .ringcursor{display:none!important} .sece-events [hidden]{display:none!important}
@media(pointer:fine){.sece-events:not(.no-motion) .cursor,.sece-events:not(.no-motion) .ringcursor{display:block}}@media(max-width:800px){.sece-events .feature,.sece-events .stackrow,.sece-events .work,.sece-events .detail-grid,.sece-events .detail-body{grid-template-columns:1fr;gap:20px}.sece-events .feature .copy{min-height:220px}.sece-events .archive-row,.sece-events .archive-row:nth-child(n){grid-template-columns:1fr;min-height:0;gap:15px;padding:20px 0 25px}.sece-events .archive-row .copy{min-height:150px}.sece-events .archive-row .frame{grid-row:1}.sece-events .archive-head{grid-template-columns:1fr .5fr}.sece-events .work{margin-top:65px}.sece-events .work .copy{min-height:210px}.sece-events .stack{min-height:57vw}.sece-events .filterbar input{margin-left:0;width:100%;max-width:none}.sece-events .footer-word{font-size:25vw}.sece-events .footer-top{align-items:start}.sece-events .footer{padding-bottom:48px}.sece-events .newsline small{white-space:normal}.sece-events .detail{padding-top:110px}.sece-events .detail-grid .copy{min-height:230px}}@media(prefers-reduced-motion:reduce){.sece-events *{scroll-behavior:auto!important}.sece-events .cursor,.sece-events .ringcursor{display:none!important}} 

.sece-events .string-controls{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;font-size:10px;color:#e4f2ff}.sece-events .string-controls button{border:1px solid #ffffff80;border-radius:30px;padding:6px 11px;color:white;white-space:nowrap}.sece-events .string-controls button[aria-pressed=true]{background:white;color:var(--blue)}.sece-events .newsline{display:block;padding:0;gap:0}.sece-events .eventline-link{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 0 2px;min-height:38px}.sece-events .eventline-link:hover small{opacity:1}.sece-events .guitar-string{position:relative;display:block;width:100%;height:30px;padding:0;touch-action:pan-y;cursor:crosshair;overflow:visible;border:0}.sece-events .newsline .guitar-string svg{position:absolute;inset:0;width:100%;height:30px;overflow:visible;pointer-events:none}.sece-events .guitar-string path{stroke:#ffffffa0;stroke-width:1.1;stroke-linecap:round}.sece-events .guitar-string.is-plucked path{stroke:#fff;stroke-width:1.6}.sece-events .string-note{position:absolute;right:0;top:15px;transform:translateY(-50%);font-size:9px;letter-spacing:.08em;color:#fff;opacity:0;pointer-events:none;background:var(--blue);padding-left:5px}.sece-events .guitar-string:focus-visible{outline-offset:2px}.sece-events .stackcard{clip-path:polygon(0 0,50% 0,100% 0,100% 50%,100% 100%,50% 100%,0 100%,0 50%)}
@media(max-width:800px){.sece-events .guitar-string{height:36px}.sece-events .newsline .guitar-string svg{height:36px}.sece-events .string-controls{font-size:10px}} @media(prefers-reduced-motion:reduce){.sece-events .guitar-string.is-plucked path{stroke-width:1.6}}

.sece-events .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.sece-events #home>#featured{padding-top:clamp(108px,7.8vw,150px);padding-bottom:clamp(45px,5vw,92px);grid-template-columns:55fr 45fr}
.sece-events #featured .copy p{max-width:none}.sece-events #featured .copy .eyebrow{font-size:clamp(11px,1.3vw,24px);letter-spacing:.12em}.sece-events #featured .copy h2{max-width:none}.sece-events #featured .copy .rule{margin-bottom:clamp(16px,2vw,34px)}
.sece-events #connect{margin-top:0;min-height:clamp(290px,31vw,580px);padding-top:clamp(45px,6vw,110px);padding-bottom:clamp(50px,6vw,110px)}
.sece-events #connect h2{font-size:clamp(52px,8vw,145px)}.sece-events #connect .copy{min-height:0}.sece-events #connect .copy:nth-child(2){padding-top:8px}.sece-events .explore-head{padding-top:clamp(110px,10vw,190px);padding-bottom:clamp(35px,5vw,70px)}.sece-events .explore-head .back{display:inline-block;margin-bottom:28px;font-size:13px}.sece-events .explore-head .eyebrow{margin-bottom:12px}.sece-events .explore-head p:last-child{margin-top:18px}.sece-events .archive-head{padding-top:10px}.sece-events .archive{margin-bottom:clamp(50px,7vw,110px)}.sece-events .news{padding-top:clamp(40px,5vw,90px)}.sece-events .string-controls{justify-content:flex-end}.sece-events .string-controls button{font-size:10px}.sece-events .footer-links{justify-content:space-between}
@media(max-width:800px){.sece-events #home>#featured{grid-template-columns:1fr;padding-top:104px;padding-bottom:44px}.sece-events #featured .copy{min-height:220px}.sece-events #connect{min-height:0;gap:40px}.sece-events #connect .copy{min-height:0}.sece-events #connect .copy:nth-child(2){padding-top:0}.sece-events #connect .arrow{padding-top:24px}.sece-events .explore-head{padding-top:104px}.sece-events .archive-head{grid-template-columns:1fr}.sece-events .footer{padding-top:30px}}

/* Explore-only scroll-responsive media. Keep the layout slot stable; scale the inner wrapper, not the elastic frame. */
.sece-events #explore .archive-row,.sece-events #explore .archive-row:nth-child(n){grid-template-columns:minmax(0,34fr) minmax(0,66fr);align-items:start;gap:3vw}
.sece-events #explore .archive-row .copy{align-self:stretch;min-width:0}
.sece-events #explore .banner-slot{min-width:0;aspect-ratio:1.65;position:relative;align-self:start}
.sece-events #explore .banner-motion{width:100%;height:100%;transform-origin:right top}
.sece-events #explore .banner-motion .frame{width:100%;height:100%;aspect-ratio:auto;display:block}
.sece-events #explore .banner-motion .frame:focus-visible{outline-offset:-4px}
@media(max-width:800px){.sece-events #explore .archive-row,.sece-events #explore .archive-row:nth-child(n){grid-template-columns:minmax(0,1fr);gap:15px}.sece-events #explore .banner-slot{grid-row:1}.sece-events #explore .archive-row .copy{grid-row:2;min-height:150px}.sece-events #explore .banner-motion{transform-origin:center top}}
@media(prefers-reduced-motion:reduce){.sece-events #explore .banner-motion{transform:none!important}}

/* Home composition: featured event → playable poster collection → participation. */
.sece-events #home #news{padding-top:clamp(38px,4.5vw,76px);padding-bottom:clamp(30px,3.4vw,58px)}
.sece-events #home .news-list h3{font-size:clamp(27px,2.65vw,46px);letter-spacing:-.055em}
.sece-events #home .stackrow{align-items:center}
.sece-events #connect{min-height:0;padding-top:clamp(30px,3.2vw,58px);padding-bottom:clamp(54px,5vw,86px)}
.sece-events #connect h2{font-size:clamp(44px,5.6vw,100px)}
.sece-events #connect h3{font-size:clamp(27px,2.8vw,48px)}
.sece-events #connect .copy p{font-size:clamp(13px,1.12vw,18px);line-height:1.55;max-width:48ch}
.sece-events #connect .arrow{font-size:clamp(14px,1.3vw,21px);align-self:flex-start;margin-top:0;padding-top:22px;text-align:left}
.sece-events #connect .copy:nth-child(2){padding-top:3px}
@media(max-width:800px){.sece-events #home #news{padding-top:36px;padding-bottom:24px}.sece-events #home .stackrow{gap:23px}.sece-events #connect{padding-top:30px;gap:30px}.sece-events #connect h2{font-size:clamp(44px,9vw,70px)}.sece-events #connect .copy:nth-child(2){padding-top:0}}

/* Event details directly beneath the original Explore banner. */
.sece-events #explore .archive-entry{border-bottom:1px solid var(--line);padding-bottom:clamp(36px,5vw,76px);scroll-margin-top:100px}
.sece-events #explore .archive-row{border-bottom:0}
.sece-events #explore .inline-details{margin-top:clamp(10px,2vw,30px);padding-top:clamp(24px,2.6vw,42px);scroll-margin-top:100px}
.sece-events #explore .inline-details h2{font-size:clamp(30px,4.4vw,76px)}
.sece-events #explore .inline-details h3{font-size:clamp(26px,3.2vw,57px)}
.sece-events #explore .inline-details p,.sece-events #explore .inline-details li{font-size:clamp(13px,1.15vw,19px)}
.sece-events #explore .inline-details ol{margin-top:22px}
.sece-events #explore .archive-entry+.archive-entry{padding-top:clamp(20px,3vw,46px)}
.sece-events #explore .archive-row .copy{min-height:0}
@media(max-width:800px){.sece-events #explore .inline-details{gap:24px}.sece-events #explore .archive-entry{padding-bottom:35px}.sece-events #explore .archive-entry+.archive-entry{padding-top:18px}}
/* Standalone Events content: site shell owns the navbar. */
.sece-events #home>#featured{padding-top:clamp(30px,4vw,68px)}
.sece-events .explore-head{padding-top:clamp(30px,4vw,68px)}
.sece-events .detail{padding-top:clamp(30px,4vw,68px)}
.sece-events .stackcard img{display:block;width:100%;height:100%;object-fit:contain;background:#092c4c}
.sece-events .past-poster-view{max-width:620px;margin:28px auto 0;aspect-ratio:420/580}
.sece-events .past-poster-view svg,.sece-events .past-poster-view img{width:100%;height:100%;display:block;object-fit:contain}
@media(max-width:800px){.sece-events #home>#featured,.sece-events .explore-head,.sece-events .detail{padding-top:28px}}
.sece-events #eventSummary{padding-top:clamp(12px,2vw,32px);padding-bottom:clamp(40px,6vw,90px)}
.sece-events #eventSummary .inline-details{margin-top:0;scroll-margin-top:20px}
/* Borderless elastic artwork and scroll-linked brush layers. */
.sece-events .frame,.sece-events .stackcard{padding:0;border:0;background:transparent;box-shadow:none}
.sece-events .frame .art{object-fit:contain;background:transparent}
.sece-events .frame svg{width:100%;height:100%}
.sece-events .stackcard img{background:transparent}
.sece-events .brush-section{position:relative;isolation:isolate;overflow:hidden}
.sece-events .brush-section>.brush-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:hidden}
.sece-events .brush-section>:not(.brush-layer){position:relative;z-index:1}
.sece-events .brush-layer .brush-path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:44;visibility:hidden}
.sece-events .brush-mobile{display:none}
.sece-events #featured .frame{align-self:start;min-width:0}
@media(max-width:800px){.sece-events .brush-desktop{display:none}.sece-events .brush-mobile{display:block}.sece-events .brush-layer .brush-path{stroke-width:22}}
@media(prefers-reduced-motion:reduce){.sece-events .brush-layer .brush-path{visibility:visible;stroke-dashoffset:0!important}}

/* Dhun: one quiet, transient music glyph per audible pluck. */
.sece-events .dhun-note{position:absolute;top:50%;z-index:3;pointer-events:none;user-select:none;line-height:1;color:#fff;font-family:Arial,sans-serif;font-size:15px;font-weight:400;opacity:0;transform:translate(-50%,-50%);will-change:transform,opacity}
@media(max-width:800px){.sece-events .dhun-note{font-size:13px}}

/* Restored editorial introduction, independent of the featured hero brush. */
.sece-events #events-intro{background:var(--paper);color:var(--blue);text-align:center;padding:clamp(52px,5.25vw,96px) var(--pad) clamp(16px,1.2vw,24px)}
.sece-events #events-intro .eyebrow{font-size:clamp(10px,.72vw,13px);margin-bottom:clamp(22px,2vw,36px);letter-spacing:.13em}
.sece-events #events-intro h1{font-size:clamp(44px,7.9vw,150px);line-height:1.03;max-width:1600px;margin:0 auto;letter-spacing:-.055em}
.sece-events #events-intro h1 .serif{display:block;line-height:1.03;margin-top:.06em}
.sece-events #events-intro .intro-description{font-size:clamp(13px,.94vw,17px);line-height:1.5;max-width:600px;margin:clamp(20px,2vw,36px) auto 0}
@media(max-width:800px){.sece-events #events-intro{padding:64px 20px 24px}.sece-events #events-intro h1{font-size:clamp(42px,8.4vw,68px);line-height:1.08}.sece-events #events-intro .intro-description{max-width:38ch}}

/* Reference-matched neutral footer; independent orbit transform layers. */
.sece-events .footer{background:#F5F5F7;color:#6E6E73;padding:0 clamp(20px,6.2vw,120px) 26px;overflow:hidden}
.sece-events .footer-stage{position:relative;display:flex;align-items:center;justify-content:center;height:clamp(270px,28.7vw,550px);max-height:72vh;isolation:isolate}
.sece-events .footer-word{display:flex;justify-content:center;align-items:baseline;gap:.018em;color:#DFE3E8;font-size:min(24.2vw,49vh);line-height:.82;letter-spacing:-.065em;margin:0;white-space:nowrap;position:relative}
.sece-events .footer-dot{display:inline-block;width:.093em;height:.093em;border-radius:.025em;background:#0071E3;flex:none;align-self:flex-end;margin:0 0 .06em .024em}
.sece-events .footer-doodle{position:absolute;right:0;top:calc(50% - clamp(32px,4vw,78px));width:clamp(64px,8vw,156px);height:auto;color:#0071E3;overflow:visible;transform-origin:center;z-index:2}
.sece-events .orbit-core,.sece-events .orbit-tilt{transform-box:view-box;transform-origin:50% 50%}
.sece-events .footer-links{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;gap:12px;border-top:1px solid #D9DADD;padding-top:24px;color:#6E6E73;font-size:clamp(11px,.78vw,14px)}
.sece-events .footer-explore{text-align:center}.sece-events .footer-explore:hover{color:#0071E3}
.sece-events .footer-top-button{justify-self:end;display:flex;align-items:center;gap:12px;color:#1D1D1F;background:none;border:0;padding:0;white-space:nowrap}.sece-events .footer-top-button span{display:grid;place-items:center;border:1px solid #D9DADD;background:white;border-radius:50%;width:40px;height:40px;font-size:19px;transition:color .2s,background .2s}.sece-events .footer-top-button:hover span{background:#0071E3;color:white}.sece-events .footer-top-button:focus-visible{outline:2px solid #0071E3;outline-offset:5px}
@media(max-width:800px){.sece-events .footer{padding:0 20px 24px}.sece-events .footer-stage{height:clamp(200px,56vw,380px);max-height:65vh;align-items:flex-start;padding-top:clamp(40px,9vw,70px)}.sece-events .footer-word{font-size:25vw}.sece-events .footer-doodle{width:48px;top:auto;bottom:14px;right:calc(50% - 24px)}.sece-events .footer-links{grid-template-columns:1fr auto;gap:10px;padding-top:16px;font-size:11px}.sece-events .footer-explore{grid-row:2;grid-column:1;text-align:left}.sece-events .footer-top-button{grid-column:2;grid-row:1 / span 2;gap:8px}.sece-events .footer-top-button span{width:32px;height:32px}}
@media(prefers-reduced-motion:reduce){.sece-events .footer-doodle,.sece-events .footer-word,.sece-events .orbit-core,.sece-events .orbit-tilt{transform:none!important}.sece-events .footer-top-button span{transition:none}}

.sece-events{position:relative;isolation:isolate;min-width:0}.sece-events .cursor{display:none!important}
`;

function mountEvents(root: HTMLDivElement) {
  const controller = new AbortController();
  let disposed = false,
    observer;
  const listen = (target, type, handler, options = {}) =>
    target.addEventListener(type, handler, {
      ...options,
      signal: controller.signal,
    });

  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const events = [
    {
      id: "technovation",
      name: "Technovation ’27.",
      type: "Exhibition",
      label: "FLAGSHIP / INNOVATION",
      desc: "An experience built around engineering, creativity and innovation. Discover what happens when ideas become real.",
      short: "TECHNO\nVATION.",
      color: "#062f55",
      accent: "#b7e8ff",
      art: 0,
    },
    {
      id: "code-the-future",
      name: "Code the Future.",
      type: "Hackathon",
      label: "HACKATHON / SOFTWARE",
      desc: "Work together on an engineering challenge, develop a prototype and present your solution.",
      short: "CODE THE\nFUTURE.",
      color: "#131d40",
      accent: "#a4e6ff",
      art: 1,
    },
    {
      id: "circuit-quest",
      name: "Circuit Quest.",
      type: "Competition",
      label: "COMPETITION / ELECTRONICS",
      desc: "Explore circuits, logic and problem solving through a technical competition.",
      short: "CIRCUIT\nQUEST.",
      color: "#075c90",
      accent: "#cde8ff",
      art: 2,
    },
    {
      id: "embedded-systems",
      name: "From circuits to systems.",
      type: "Workshop",
      label: "WORKSHOP / EMBEDDED SYSTEMS",
      desc: "Explore microcontrollers, sensors and practical electronics through guided experiments.",
      short: "EMBEDDED\nSYSTEMS.",
      color: "#073c43",
      accent: "#c2f2cf",
      art: 3,
    },
    {
      id: "project-expo",
      name: "Project Exhibition.",
      type: "Exhibition",
      label: "EXHIBITION / STUDENT PROJECTS",
      desc: "A platform for student ideas, prototypes and engineering innovations.",
      short: "PROJECT\nEXPO.",
      color: "#3e245c",
      accent: "#e8d4ff",
      art: 4,
    },
    {
      id: "research-talk",
      name: "Ideas worth sharing.",
      type: "Seminar",
      label: "SEMINAR / RESEARCH",
      desc: "Explore emerging technologies through talks and discussions with the academic community.",
      short: "IDEAS\nTO ACTION.",
      color: "#145b9c",
      accent: "#e5f4ff",
      art: 5,
    },
    {
      id: "pcb-workshop",
      name: "Design the connections.",
      type: "Workshop",
      label: "WORKSHOP / PCB DESIGN",
      desc: "Discover how a circuit concept becomes a practical board layout.",
      short: "DESIGN\nCONNECTIONS.",
      color: "#203f61",
      accent: "#c9e7f7",
      art: 6,
    },
  ];
  function poster(e, vertical = false) {
    const w = vertical ? 420 : 900,
      h = vertical ? 580 : 545,
      cx = w * 0.67,
      cy = h * 0.46,
      r = Math.min(w, h) * 0.29;
    let art = "";
    if (e.art % 3 === 0) {
      for (let i = 0; i < 9; i++)
        art += `<ellipse cx="${cx}" cy="${cy}" rx="${r * (0.5 + i * 0.075)}" ry="${r * (0.9 - i * 0.035)}" transform="rotate(${i * 19} ${cx} ${cy})" fill="none" stroke="${e.accent}" stroke-width="2" opacity="${0.25 + i * 0.06}"/>`;
      art += `<circle cx="${cx}" cy="${cy}" r="${r * 0.24}" fill="${e.accent}"/>`;
    } else if (e.art % 3 === 1) {
      for (let i = 0; i < 8; i++)
        art += `<rect x="${cx - r * 0.8}" y="${cy - r * 0.8}" width="${r * 1.6}" height="${r * 1.6}" rx="${i * 9}" transform="rotate(${i * 13} ${cx} ${cy})" fill="none" stroke="${e.accent}" opacity=".55" stroke-width="2"/>`;
      art += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="${e.accent}" font-size="${r * 0.55}" font-weight="700">&lt;/&gt;</text>`;
    } else {
      for (let i = 0; i < 8; i++)
        art += `<path d="M${cx - r * 1.4} ${cy - r + i * r * 0.26}h${r * 0.55}l${r * 0.45} ${r * 0.35}h${r * 1.3}" fill="none" stroke="${e.accent}" stroke-width="2" opacity=".6"/><circle cx="${cx - r * 1.4}" cy="${cy - r + i * r * 0.26}" r="4" fill="${e.accent}"/>`;
      art += `<rect x="${cx - r * 0.35}" y="${cy - r * 0.35}" width="${r * 0.7}" height="${r * 0.7}" fill="${e.color}" stroke="${e.accent}" stroke-width="3"/>`;
    }
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Illustrative ${e.name} poster" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" fill="${e.color}"/><g opacity=".13" stroke="${e.accent}">${Array.from({ length: 12 }, (_, i) => `<path d="M${(w * i) / 12} 0V${h}M0 ${(h * i) / 12}H${w}"/>`).join("")}</g><g>${art}</g><text x="${w * 0.045}" y="${h * 0.14}" font-size="${w * 0.1}" font-family="Arial,sans-serif" font-weight="800" letter-spacing="-4" fill="${e.accent}">SECE.</text><text x="${w * 0.95}" y="${h * 0.075}" text-anchor="end" font-size="${w * 0.025}" fill="${e.accent}" font-family="Arial">0${e.art + 1} / 07</text><text x="${w * 0.045}" y="${h * 0.58}" font-size="${w * 0.019}" letter-spacing="2" fill="${e.accent}">${e.type.toUpperCase()} / CONCEPT</text>${e.short
      .split("\n")
      .map(
        (l, i) =>
          `<text x="${w * 0.045}" y="${h * (0.73 + i * 0.135)}" font-size="${w * (vertical ? 0.105 : 0.095)}" font-family="Arial,sans-serif" font-weight="800" letter-spacing="-2" fill="white">${l}</text>`,
      )
      .join(
        "",
      )}<text x="${w * 0.045}" y="${h * 0.96}" font-size="${w * 0.017}" fill="${e.accent}">SOCIETY OF ELECTRONICS &amp; COMMUNICATION ENGINEERING</text></svg>`;
  }
  events.forEach((e, i) => {
    e.pinned = i === 0;
    e.status = i === 0 ? "featured" : "ongoing";
    e.published = true;
  });
  // Sample archived records are independent of the current event editions.
  // Production CMS: replace these with published completed events and their original posterUrl assets.
  const pastEvents = [
    events[6],
    events[4],
    events[5],
    events[3],
    events[2],
    events[1],
  ].map((e) => ({
    ...e,
    id: "past-" + e.id,
    pinned: false,
    status: "past",
    published: true,
    posterUrl: null,
  }));
  function pastArtwork(e) {
    if (e.posterUrl) {
      const img = document.createElement("img");
      img.src = e.posterUrl;
      img.alt = e.name + " — past event poster";
      img.loading = "lazy";
      return img.outerHTML;
    }
    const doc = new DOMParser().parseFromString(
      poster(e, true),
      "image/svg+xml",
    );
    doc.querySelectorAll("text").forEach((t) => t.remove());
    doc.documentElement.setAttribute(
      "aria-label",
      "Sample archived event artwork",
    );
    return new XMLSerializer().serializeToString(doc.documentElement);
  }
  function bannerArtwork(e) {
    if (e.posterUrl) {
      const img = document.createElement("img");
      img.src = e.posterUrl;
      img.alt = e.name + " — event poster";
      img.className = "art";
      img.decoding = "async";
      return img.outerHTML;
    }
    const doc = new DOMParser().parseFromString(poster(e), "image/svg+xml");
    doc.querySelectorAll("text").forEach((t) => t.remove());
    doc.documentElement.setAttribute(
      "aria-label",
      "Sample event artwork without text",
    );
    return new XMLSerializer().serializeToString(doc.documentElement);
  }
  const frame = (e, href = `#event/${e.id}`) =>
    `<a class="frame" href="${href}" aria-label="View ${e.name}">${bannerArtwork(e)}</a>`;
  const copy = (e, heading = "h3", showLink = true) =>
    `<div class="copy"><div class="rule"></div><p class="eyebrow">${e.label}</p><${heading}>${e.name}</${heading}><p>${e.desc}</p><p class="notice">Sample programme · Schedule to be announced</p>${showLink ? `<a class="arrow" href="#event/${e.id}">Explore event <span>→</span></a>` : ""}</div>`;
  const publishedEvents = [...events, ...pastEvents].filter((e) => e.published),
    pinned = publishedEvents.find((e) => e.pinned),
    ongoing = publishedEvents.filter(
      (e) => !e.pinned && e.status === "ongoing",
    );
  function eventBody(e, inline = false) {
    return `<section class="detail-body${inline ? " inline-details" : ""}" id="about-${e.id}" aria-label="About ${e.name}"><div><h2>About the event.</h2><p>${e.desc}</p><p>This is a proposed event layout. Dates, registration availability, venue and eligibility will be published by SECE once confirmed.</p><button class="action" type="button" data-register="${e.id}" aria-controls="regmsg-${e.id}" aria-expanded="false">Registration preview ↗</button><p class="notice" id="regmsg-${e.id}" hidden>Registration is not connected. In production this opens the authorized Student Portal.</p></div><div><h3>Programme outline.</h3><ol><li>Registration and check-in</li><li>Introduction and briefing</li><li>Activity and collaboration</li><li>Presentation and feedback</li><li>Recognition and highlights</li></ol></div></section>`;
  }
  $("#featured").innerHTML = pinned
    ? frame(pinned, `#event/${pinned.id}`) + copy(pinned, "h2")
    : "<p>No featured event yet.</p>";
  $("#archiveRows").innerHTML =
    ongoing
      .map(
        (e) =>
          `<article class="archive-entry" id="entry-${e.id}"><div class="archive-row" data-type="${e.type}" data-name="${e.name.toLowerCase()}">${copy(e, "h3", false)}<div class="banner-slot"><div class="banner-motion">${frame(e, `#about/${e.id}`)}</div></div></div></article>`,
      )
      .join("") +
    (ongoing.length ? "" : '<p class="empty">No ongoing events yet.</p>');
  const stackEvents = publishedEvents
    .filter((e) => e.status === "past" && !e.pinned)
    .slice(0, 6);
  $("#stack").innerHTML = stackEvents
    .map(
      (e, i) =>
        `<a href="#event/${e.id}" class="stackcard" data-id="${e.id}" style="--x:${[0, 26, 52, 13, 39, 65][i]}%;--y:${i < 3 ? 1 : 29}%;--r:${[-3, 2, -2, 3, -2, 3][i]}deg;--z:${i + 1}" aria-label="Explore ${e.name}">${pastArtwork(e)}</a>`,
    )
    .join("");
  $("#newsList").innerHTML = stackEvents
    .slice(-3)
    .map(
      (e, i) =>
        `<div class="newsline" data-id="${e.id}"><a class="eventline-link" href="#event/${e.id}"><span>${e.name}</span><small>${e.type.toUpperCase()} →</small></a><button type="button" class="guitar-string" data-note="${["E3", "G3", "B3"][i]}" aria-label="Pluck ${["E3", "G3", "B3"][i]} guitar string"><svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 15L400 15"/></svg><span class="string-note" aria-hidden="true">${["E3", "G3", "B3"][i]}</span></button></div>`,
    )
    .join("");
  // One continuous hero-only marker path, with a mobile-specific curve.
  function addBrush(section, blue) {
    section.classList.add("brush-section");
    const id = section.id + "-brush";
    const color = blue ? "#ffffff" : "#0071e3",
      tip = blue ? "#ffffff" : "#85bfff";
    section.insertAdjacentHTML(
      "beforeend",
      `<svg class="brush-layer brush-desktop" viewBox="0 0 1920 740" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-desktop" gradientUnits="userSpaceOnUse" x1="0" y1="55" x2="0" y2="710"><stop offset="0" stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${tip}" stop-opacity=".42"/></linearGradient></defs><path class="brush-path" stroke="url(#${id}-desktop)" d="M-35 135 C 230 25 710 12 1010 96 C 1150 135 1020 215 785 320 L 345 660 C 780 575 1220 495 1520 530 C 1710 550 1810 600 1940 690"/></svg><svg class="brush-layer brush-mobile" viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-mobile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".18"/><stop offset="1" stop-color="${tip}" stop-opacity=".42"/></linearGradient></defs><path class="brush-path" stroke="url(#${id}-mobile)" d="M-15 54 C 120 12 285 20 378 95 C 407 124 280 175 190 230 L 35 415 C 135 365 285 390 365 475 C 397 510 355 600 410 680"/></svg>`,
    );
  }
  addBrush($("#featured"), false);
  const heroBrushes = $$("#featured .brush-path").map((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    path.style.visibility = "visible";
    return { path, len };
  });
  let brushRAF = 0,
    brushProgress = 0,
    brushTarget = 0,
    brushTime = 0;
  function heroScrollProgress() {
    const r = $("#featured").getBoundingClientRect(),
      vh = innerHeight;
    const top = r.top + scrollY,
      start = Math.max(0, top - vh * 0.6),
      end = Math.max(start + 1, top + r.height - vh * 0.4);
    return Math.max(0, Math.min(1, (scrollY - start) / (end - start)));
  }
  function paintBrush(progress) {
    heroBrushes.forEach(({ path, len }) => {
      path.style.strokeDashoffset = String(len * (1 - progress));
    });
  }
  function nativeBrush() {
    brushTarget = heroScrollProgress();
    if (brushRAF) return;
    brushTime = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, now - brushTime);
      brushTime = now;
      brushProgress +=
        (brushTarget - brushProgress) * (1 - Math.exp(-dt / 140));
      if (Math.abs(brushTarget - brushProgress) < 0.001) {
        brushProgress = brushTarget;
        paintBrush(brushProgress);
        brushRAF = 0;
        return;
      }
      paintBrush(brushProgress);
      brushRAF = requestAnimationFrame(tick);
    };
    brushRAF = requestAnimationFrame(tick);
  }

  let G = null,
    ST = null,
    ctx = null,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
    route = "",
    frameCleanup = [],
    fallbackRAF = 0;
  let motionOff = reduce;
  const fine = matchMedia("(pointer:fine)").matches;
  const basePoly = [
    0, 0, 50, 0, 100, 0, 100, 50, 100, 100, 50, 100, 0, 100, 0, 50,
  ];
  const poly = (a) =>
    `polygon(${Array.from({ length: 8 }, (_, i) => `${a[2 * i]}% ${a[2 * i + 1]}%`).join(",")})`;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function fit() {
    if (ST) ST.refresh();
  }
  function nativeTween(el, frames, opt) {
    return el.animate(frames, { fill: "forwards", ...opt });
  }
  function bannerStartScale() {
    return matchMedia("(max-width:800px)").matches ? 0.94 : 0.59;
  }
  function bannerProgress(row) {
    return clamp(
      (innerHeight * 0.96 - row.getBoundingClientRect().top) /
        (innerHeight * 0.86),
      0,
      1,
    );
  }
  function clearScroll() {
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    if (brushRAF) cancelAnimationFrame(brushRAF);
    brushRAF = 0;
    brushProgress = brushTarget = 0;
    paintBrush(0);
    if (fallbackRAF) cancelAnimationFrame(fallbackRAF);
    fallbackRAF = 0;
    $$(".archive-row").forEach((x) => (x.style.opacity = ""));
    $$(".banner-motion").forEach((x) => (x.style.transform = ""));
    $(".progressline b").style.transform = "";
  }
  function nativeScroll() {
    if (motionOff) {
      return;
    }
    let vh = innerHeight;
    if (!$("#home").hidden) {
      nativeBrush();
    }
    if (!$("#explore").hidden)
      $$(".archive-row:not([hidden])").forEach((el) => {
        let t = clamp(
          (vh * 0.96 - el.getBoundingClientRect().top) / (vh * 0.38),
          0,
          1,
        );
        el.style.opacity = 0.35 + 0.65 * t;
        const banner = el.querySelector(".banner-motion");
        if (banner) {
          const start = bannerStartScale(),
            p = bannerProgress(el);
          banner.style.transform = `scale(${start + (1 - start) * p})`;
        }
      });
    let ar = $("#archive").getBoundingClientRect(),
      p = clamp((vh - ar.top) / (ar.height + vh), 0, 1);
    $(".progressline b").style.transform = `translateX(${p * 660}%)`;
    let stack = $("#stack");
    if (
      !stack.dataset.entered &&
      stack.getBoundingClientRect().top < vh * 0.85 &&
      !$("#home").hidden
    ) {
      stack.dataset.entered = "1";
      $$(".stackcard").forEach((el, i) =>
        nativeTween(
          el,
          [
            {
              transform: `translateY(90px) rotate(${(i % 2 ? 1 : -1) * 8}deg)`,
              opacity: 0,
            },
            {
              transform: `rotate(${el.style.getPropertyValue("--r")})`,
              opacity: 1,
            },
          ],
          { duration: 650, delay: i * 80, easing: "cubic-bezier(.2,.7,.2,1)" },
        ),
      );
    }
  }
  function setupScroll() {
    clearScroll();
    if (motionOff) {
      return;
    }
    if (G && ST) {
      ctx = G.context(() => {
        if (!$("#home").hidden) {
          G.fromTo(
            heroBrushes.map((b) => b.path),
            { strokeDashoffset: (i) => heroBrushes[i].len },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: "#featured",
                start: "clamp(top 60%)",
                end: "bottom 40%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
        }
        if (!$("#explore").hidden) {
          G.utils.toArray(".archive-row:not([hidden])", root).forEach((row) => {
            G.fromTo(
              row,
              { opacity: 0.35 },
              {
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: row,
                  start: "top 96%",
                  end: "top 58%",
                  scrub: true,
                },
              },
            );
            const banner = row.querySelector(".banner-motion");
            if (banner)
              G.fromTo(
                banner,
                { scale: () => bannerStartScale() },
                {
                  scale: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: row,
                    start: "top 96%",
                    end: "top 10%",
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                },
              );
          });
          G.to(".progressline b", {
            xPercent: 660,
            ease: "none",
            scrollTrigger: {
              trigger: "#archive",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }
        if (!$("#home").hidden && !$("#stack").dataset.entered)
          G.from(".stackcard", {
            y: 90,
            opacity: 0,
            rotation: (i) => (i % 2 ? 8 : -8),
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#stack",
              start: "top 85%",
              once: true,
              onEnter: () => ($("#stack").dataset.entered = "1"),
            },
          });
      }, root);
      ST.refresh();
    } else nativeScroll();
  }
  function listenScroll() {
    if (fallbackRAF) return;
    fallbackRAF = requestAnimationFrame(() => {
      fallbackRAF = 0;
      if (!G || !ST) nativeScroll();
    });
  }
  listen(window, "scroll", listenScroll, { passive: true });
  listen(window, "resize", () => {
    fit();
    listenScroll();
  });
  function bindFrames() {
    frameCleanup.forEach((f) => f());
    frameCleanup = [];
    $$(".frame,.stackcard").forEach((el) => {
      let state = { p: [...basePoly] },
        coords = Object.fromEntries(basePoly.map((v, i) => ["p" + i, v])),
        a = null;
      const draw = () => {
        state.p = basePoly.map((_, i) => coords["p" + i]);
        el.style.clipPath = poly(state.p);
      };
      const move = (e) => {
        if (motionOff || !fine || e.pointerType === "touch") return;
        const r = el.getBoundingClientRect(),
          mx = ((e.clientX - r.left) / r.width) * 100,
          my = ((e.clientY - r.top) / r.height) * 100;
        const target = basePoly.map((v, i) => {
          const j = i - (i % 2),
            x = basePoly[j],
            y = basePoly[j + 1],
            distance = Math.hypot(
              ((x - mx) * r.width) / 100,
              ((y - my) * r.height) / 100,
            ),
            strength = Math.max(
              0,
              1 - distance / (Math.min(r.width, r.height) * 0.85),
            );
          let d = ((i % 2 ? my : mx) - v) * strength * 0.28;
          return v + clamp(d, -9, 9);
        });
        if (G) {
          G.to(coords, {
            ...Object.fromEntries(target.map((v, i) => ["p" + i, v])),
            duration: 0.38,
            ease: "power3.out",
            overwrite: true,
            onUpdate: draw,
          });
        } else {
          a?.cancel();
          a = nativeTween(
            el,
            [
              { clipPath: getComputedStyle(el).clipPath },
              { clipPath: poly(target) },
            ],
            { duration: 220, easing: "ease-out" },
          );
          state.p = target;
        }
      };
      const leave = () => {
        if (G) {
          G.to(coords, {
            ...Object.fromEntries(basePoly.map((v, i) => ["p" + i, v])),
            duration: 1.05,
            ease: "elastic.out(1,.35)",
            overwrite: true,
            onUpdate: draw,
          });
        } else {
          const from = getComputedStyle(el).clipPath;
          a?.cancel();
          const over = basePoly.map((v, i) => v + (v - state.p[i]) * 0.23);
          a = nativeTween(
            el,
            [
              { clipPath: from },
              { clipPath: poly(over), offset: 0.38 },
              { clipPath: poly(basePoly), offset: 0.7 },
              { clipPath: poly(basePoly) },
            ],
            { duration: 800, easing: "ease-out" },
          );
          state.p = [...basePoly];
        }
      };
      listen(el, "pointermove", move);
      listen(el, "pointerleave", leave);
      frameCleanup.push(() => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        a?.cancel();
        if (G) G.killTweensOf(coords);
        el.style.clipPath = poly(basePoly);
      });
    });
  }
  function pop(card, on) {
    if (!card || motionOff || !fine) return;
    const r = parseFloat(card.style.getPropertyValue("--r"));
    card.style.zIndex = on ? "20" : card.style.getPropertyValue("--z");
    if (G)
      G.to(card, {
        scale: on ? 1.06 : 1,
        rotation: on ? r + (card.dataset.id.length % 2 ? 3 : -3) : r,
        y: on ? -10 : 0,
        duration: on ? 0.48 : 0.55,
        ease: on ? "power3.out" : "back.out(1.15)",
        overwrite: "auto",
      });
    else {
      card
        .getAnimations()
        .filter((a) => a.effect?.getKeyframes().some((k) => "transform" in k))
        .forEach((a) => a.cancel());
      nativeTween(
        card,
        [
          { transform: getComputedStyle(card).transform },
          {
            transform: `translateY(${on ? -10 : 0}px) rotate(${on ? r + 3 : r}deg) scale(${on ? 1.06 : 1})`,
          },
        ],
        {
          duration: 450,
          easing: on ? "cubic-bezier(.2,1.6,.4,1)" : "ease-out",
        },
      );
    }
  }
  $$(".stackcard").forEach((c) => {
    listen(c, "pointerenter", () => pop(c, true));
    listen(c, "pointerleave", () => pop(c, false));
    listen(c, "focus", () => pop(c, true));
    listen(c, "blur", () => pop(c, false));
  });
  $$(".newsline").forEach((row) => {
    const card = $(`.stackcard[data-id="${row.dataset.id}"]`);
    listen(row, "pointerenter", () => pop(card, true));
    listen(row, "pointerleave", () => pop(card, false));
    listen(row.querySelector(".eventline-link"), "focus", () =>
      pop(card, true),
    );
    listen(row.querySelector(".eventline-link"), "blur", () =>
      pop(card, false),
    );
  });
  const instrument = mountGuitar($(".news-list"));

  function cursorInit() {
    if (!fine) return;
    const dot = $(".cursor"),
      ring = $(".ringcursor");
    let dx, dy, rx, ry;
    if (G) {
      G.set([dot, ring], { xPercent: -50, yPercent: -50 });
      dx = G.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
      dy = G.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
      rx = G.quickTo(ring, "x", { duration: 0.35, ease: "power3" });
      ry = G.quickTo(ring, "y", { duration: 0.35, ease: "power3" });
    }
    listen(document, "pointermove", (e) => {
      if (motionOff || e.pointerType === "touch") return;
      let over = document.elementFromPoint(e.clientX, e.clientY),
        blue = !!over?.closest("[data-blue]"),
        active = !!over?.closest("a,button,.frame,.newsline,.stackcard");
      if (!root.contains(over)) {
        dot.style.opacity = ring.style.opacity = "0";
        return;
      }
      dot.style.opacity = "1";
      [dot, ring].forEach((el) => el.classList.toggle("white", blue));
      if (G) {
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
        G.to(ring, {
          opacity: active ? 1 : 0,
          scale: active ? 1.2 : 0.65,
          duration: 0.23,
          overwrite: "auto",
        });
      } else {
        dot.style.left = ring.style.left = e.clientX + "px";
        dot.style.top = ring.style.top = e.clientY + "px";
        ring.style.transition = "opacity .2s,transform .2s,left .12s,top .12s";
        ring.style.opacity = active ? "1" : "0";
        ring.style.transform = `translate(-50%,-50%) scale(${active ? 1.2 : 0.65})`;
      }
    });
    listen(document, "pointerleave", () => {
      ring.style.opacity = "0";
      dot.style.opacity = "0";
    });
  }
  function detailHTML(e) {
    return `<a class="back" href="#home">← Events home</a><div class="past-poster-view">${pastArtwork(e)}</div>`;
  }
  // One shared event summary, rendered only after all ongoing banners.
  let selectedEventId = null;
  function selectSummary(e) {
    const host = $("#eventSummary");
    if (!e) {
      host.innerHTML = "";
      selectedEventId = null;
      return;
    }
    if (selectedEventId === e.id) return;
    selectedEventId = e.id;
    host.innerHTML = eventBody(e, true);
  }
  function navigate(initial = false) {
    let h = location.hash.slice(1) || "home";
    if (h === "archive" || h === "news") h = "explore";
    const eventId =
      h.startsWith("event/") || h.startsWith("about/") ? h.split("/")[1] : null;
    const event = publishedEvents.find((e) => e.id === eventId);
    const currentEvent = event && (event.pinned || event.status === "ongoing");
    const isExplore = h === "explore" || !!currentEvent;
    const isDetail =
      !isExplore && (h.startsWith("event/") || h.startsWith("about/"));
    const sameView = !$("#explore").hidden && isExplore;
    if (h === route && !initial) return;
    route = h;
    instrument.reset();
    clearScroll();
    $("#listing").hidden = isDetail;
    $("#detail").hidden = !isDetail;
    $("#home").hidden = isDetail || isExplore;
    $("#explore").hidden = isDetail || !isExplore;
    if (isExplore) {
      selectSummary(currentEvent ? event : ongoing[0] || pinned);
    }
    if (isDetail) {
      $("#detail").innerHTML =
        event?.status === "past"
          ? detailHTML(event)
          : `<a class="back" href="#connect">← Back</a><h1 style="margin-top:25px">Propose an event.</h1><p style="margin:20px 0">Share an idea with the society through the Student Portal.</p><p class="notice">Student Portal integration is not connected in this preview.</p>`;
    } else if (!isExplore && h !== "connect") {
      delete $("#stack").dataset.entered;
    }
    fit();
    const target =
      h === "connect"
        ? $("#connect")
        : currentEvent && !event.pinned
          ? $("#eventSummary")
          : null;
    const y = target
      ? Math.max(0, target.getBoundingClientRect().top + scrollY - 20)
      : 0;
      window.scrollTo({
        top: y,
        behavior: sameView && !motionOff ? "smooth" : "instant",
      });
    bindFrames();
    setupScroll();
  }
  listen(document, "click", (e) => {
    const b = e.target.closest?.("[data-register]");
    if (!b || !root.contains(b)) return;
    const panel = b
      .closest(".detail-body")
      .querySelector('.notice[hidden],p[id^="regmsg-"]');
    if (panel) {
      panel.hidden = false;
      b.setAttribute("aria-expanded", "true");
      fit();
    }
  });
  listen(window, "hashchange", () => navigate());

  {
    G = gsap;
    ST = ScrollTrigger;
    if (G && ST) G.registerPlugin(ST);
    root.classList.toggle("no-motion", motionOff);
    navigate(true);
    cursorInit();
    document.fonts?.ready.then(() => {
      if (!disposed) fit();
    });
    observer = new ResizeObserver(fit);
    observer.observe(root);
    root.dataset.animationEngine = G && ST ? "gsap" : "native-fallback";
  }

  return () => {
    disposed = true;
    controller.abort();
    observer?.disconnect();
    instrument.reset();
    clearScroll();
    frameCleanup.forEach((f) => f());
    instrument.destroy();
    G?.killTweensOf(root.querySelectorAll("*"));
    root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    root.querySelectorAll(".brush-layer").forEach((el) => el.remove());
    root.classList.remove("no-motion");
  };
}

export default function EventsPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return mountEvents(root.current);
  }, []);
  return (
    <div className="sece-events" ref={root}>
      <style>{styles}</style>
      <div className="cursor" aria-hidden="true"></div>
      <div className="ringcursor" aria-hidden="true"></div>
      <div className="main" id="main">
        <div id="listing">
          <div id="home">
            <section id="events-intro" aria-labelledby="events-heading">
              <p className="eyebrow">SECE / EXPERIENCES / 2026—27</p>
              <h1 id="events-heading">
                Events, ideas and <em className="serif">possibilities.</em>
              </h1>
              <p className="intro-description">
                Beyond the classroom. A space for curious minds to build,
                explore and connect.
              </p>
            </section>
            <section className="feature wrap" id="featured"></section>
            <section className="news blue-section wrap" data-blue id="news">
              <div className="stackrow">
                <div className="stack" id="stack"></div>
                <div className="news-list">
                  <h3>Past experiences.</h3>
                  <div className="string-controls">
                    <span
                      id="stringHint"
                      aria-live="polite"
                      className="sr-only"
                    >
                      Tap a string to play
                    </span>
                    <button id="guitarSound" aria-pressed="false">
                      Sound off ♫
                    </button>
                  </div>
                  <div id="newsList"></div>
                </div>
              </div>
            </section>
            <section className="work blue-section wrap" data-blue id="connect">
              <div className="copy">
                <h2>
                  Let's build
                  <br />
                  <em className="serif">together.</em>
                </h2>
                <p>
                  Have an idea for a workshop, competition or technical event?
                  Bring it to the society and help turn it into a shared
                  experience.
                </p>
                <a className="arrow" href="#event/propose">
                  Propose an event <span>→</span>
                </a>
              </div>
              <div className="copy">
                <h3>Want to be part of it?</h3>
                <p>
                  Explore events, find your team and discover what you can
                  create alongside the ECE community.
                </p>
                <a className="arrow" href="#explore">
                  Discover events <span>→</span>
                </a>
              </div>
            </section>
          </div>
          <div id="explore" hidden>
            <div className="explore-head wrap">
              <a href="#home" className="back">
                ← Events home
              </a>
            </div>
            <section id="archive">
              <div className="archive-head">
                <h2>Ongoing events.</h2>
                <div className="progressline" aria-hidden="true">
                  <b></b>
                </div>
              </div>
              <div className="archive" id="archiveRows"></div>
            </section>
            <div className="wrap" id="eventSummary"></div>
          </div>
        </div>
        <article className="detail" id="detail" hidden></article>
      </div>
    </div>
  );
}

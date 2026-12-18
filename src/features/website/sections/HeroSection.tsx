import { HeroArtwork } from './HeroArtwork';
import { HeroReveal } from './HeroReveal';
import { HeroIntro } from './HeroIntro';
import { HeroVideoBackground } from './HeroVideoBackground';

export function HeroSection() { return (<HeroIntro><HeroReveal><section className="nh-hero" id="hero">
    <HeroVideoBackground />
    <div aria-hidden="true" className="nh-video-wash" />
    <div aria-hidden="true" className="nh-mark">SECE</div>
    <div className="nh-cw nh-c7" data-dx={-4} data-dy={-8}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/e498c92d09556353f944.svg" src="https://images.pexels.com/photos/2182863/pexels-photo-2182863.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c8" data-dx={-6} data-dy={22}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/094288b6c10251da1a53.svg" src="https://images.pexels.com/photos/35652379/pexels-photo-35652379.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c9" data-dx={-4} data-dy={-24}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/d3b1f6c095e399d5440c.svg" src="https://images.pexels.com/photos/18471567/pexels-photo-18471567.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c10" data-dx={6} data-dy={24}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/169a5987445cb39b80e1.svg" src="https://images.pexels.com/photos/11679113/pexels-photo-11679113.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c1" data-dx={-12} data-dy={-16}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/094f18a82d36a85271a4.svg" src="https://images.pexels.com/photos/34007241/pexels-photo-34007241.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c2" data-dx={-10} data-dy={-26}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/bb34d76ea9f69ca3d073.svg" src="https://images.pexels.com/photos/35157345/pexels-photo-35157345.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c3" data-dx={12} data-dy={-14}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/e498c92d09556353f944.svg" src="https://images.pexels.com/photos/9242264/pexels-photo-9242264.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c4" data-dx={10} data-dy={-30}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/094288b6c10251da1a53.svg" src="https://images.pexels.com/photos/11679115/pexels-photo-11679115.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c5" data-dx={8} data-dy={-40}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/d3b1f6c095e399d5440c.svg" src="https://images.pexels.com/photos/37371667/pexels-photo-37371667.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-cw nh-c6" data-dx={2} data-dy={-34}><div className="nh-fl"><div className="nh-card"><HeroArtwork fallback="/images/169a5987445cb39b80e1.svg" src="https://images.pexels.com/photos/35155420/pexels-photo-35155420.jpeg?auto=compress&cs=tinysrgb&w=900" /></div></div></div>
    <div className="nh-inner">
      <p className="nh-eyebrow">Society of Electronics &amp; Communication Engineering</p>
      <h1><span className="nh-ln"><span>Make Your Degree</span></span><span className="nh-ln"><span><em>impossible to ignore.</em></span></span></h1>
      <p className="nh-lede" data-split>At SECE, curiosity becomes innovation, and ideas become reality.</p>
      <div className="nh-cta"><a className="nh-pill" href="/activate">Join the society</a><a className="nh-lk" href="#projects">See our work ↗</a></div>
    </div>
    <div aria-label="Skills, Projects, Startups, Stories" className="nh-marq"><div className="nh-mq"><span>Skills · Projects · Startups · Stories · Skills · Projects · Startups · Stories ·</span><span aria-hidden="true">Skills · Projects · Startups · Stories · Skills · Projects · Startups · Stories ·</span></div></div>
  </section></HeroReveal></HeroIntro>); }

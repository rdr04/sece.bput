import type { CSSProperties } from 'react';

const communities = [
  { id: 'ai-coding', title: 'AI/Coding', label: 'AI & code lab', hue: 285, kind: 'Technical community', description: 'Explore artificial intelligence, build useful software, and turn ideas into working projects.', icon: 'ai' },
  { id: 'drone-robotics', title: 'Drone and Robotics', label: 'Robotics lab', hue: 215, kind: 'Technical community', description: 'Design, program and test drones and robots through hands-on engineering projects.', icon: 'robot' },
  { id: 'iot', title: 'IoT', label: 'Connected devices lab', hue: 165, kind: 'Technical community', description: 'Build connected devices with sensors, microcontrollers and real-time firmware.', icon: 'iot' },
  { id: 'entrepreneurship', title: 'Entrepreneurship', label: 'Startup cell', hue: 345, kind: 'Venture community', description: 'Turn a project into a product with mentors, pitch practice and early users.', icon: 'rocket' },
];

function CommunityIcon({ name }: { name: string }) {
  if (name === 'ai') return <svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="white" strokeWidth="3.5" opacity=".9"><path d="M20 30 60 20 100 34M20 30 34 64 60 20M34 64 74 70 100 34M34 64 50 100 74 70M74 70 100 34M50 100 100 90 74 70"/></g><g fill="white"><circle cx="20" cy="30" r="8"/><circle cx="60" cy="20" r="8"/><circle cx="100" cy="34" r="8"/><circle cx="34" cy="64" r="8"/><circle cx="50" cy="100" r="8"/><circle cx="100" cy="90" r="8"/></g><circle cx="74" cy="70" r="11" fill="var(--a)"/></svg>;
  if (name === 'robot') return <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M18 104h56M44 104V72l32-26M76 46l22 12"/><circle cx="44" cy="70" r="9" fill="white"/><circle cx="76" cy="46" r="8" fill="white"/><path d="m96 52 12 8M96 66l12-6" strokeWidth="5"/></svg>;
  if (name === 'iot') return <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M16 50a62 62 0 0 1 88 0M31 66a40 40 0 0 1 58 0M46 82a18 18 0 0 1 28 0"/><circle cx="60" cy="98" r="7" fill="var(--a)" stroke="none"/></svg>;
  return <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8c22 16 28 42 22 70H38C32 50 38 24 60 8z" fill="white" stroke="none"/><circle cx="60" cy="44" r="10" fill="var(--a)" stroke="none"/><path d="M38 70 20 94l22-6zM82 70l18 24-22-6z" fill="white" stroke="none" opacity=".85"/><path d="M50 86c0 12 4 22 10 28 6-6 10-16 10-28z" fill="var(--a)" stroke="none"/></svg>;
}

export function CommunitiesSection() {
  return <section id="communities" aria-labelledby="cm-title"><div id="cm-shell"><section className="cm-stage" id="cm-stage">
    <div className="cm-side">
      <p className="cm-eb">Communities</p>
      <h2 id="cm-title"><span className="cm-ln"><span>Four ways</span></span><span className="cm-ln"><span>to build</span></span><span className="cm-ln"><span><em className="cm-blue">with</em> <span className="cm-sece">SECE.</span></span></span></h2>
      <p className="cm-sub">Pick the area you want to build in. Tap a row to open it.</p>
      <div className="cm-prog"><div className="cm-cnt"><span className="cm-cur" id="cm-cur">01</span><span>/ 04</span></div><div className="cm-bar"><i id="cm-bar" /></div></div>
    </div>
    <ul className="cm-panel" id="cm-list">{communities.map((community, index) => {
      const number = String(index + 1).padStart(2, '0');
      const open = true;
      const style = { '--h': community.hue } as CSSProperties;
      return <li className="cm-it" data-community={community.id} key={community.id}>
        <div className="cm-hw"><button id={`cm-h${index}`} className="cm-hd" type="button" aria-expanded={open} aria-controls={`cm-p${index}`}><span className="cm-n">{number}</span><span className="cm-t">{community.title}</span><svg className="cm-ar" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg></button></div>
        <div className="cm-bd" id={`cm-p${index}`} role="region" aria-labelledby={`cm-h${index}`} aria-hidden={!open} inert={!open}>
          <div className="cm-card" style={style}><div className="cm-ph"><div className="cm-bgi"/><div className="cm-png"><div className="cm-pr"><div className={`cm-pf cm-icon-${community.icon}`}><CommunityIcon name={community.icon}/></div></div></div><span className="cm-tag">{community.label}</span></div><div className="cm-tx"><p className="cm-cat">{number} — {community.kind.toUpperCase()}</p><h3 tabIndex={-1}>{community.title}.</h3><p className="cm-ds">{community.description}</p><button className="cm-ex" type="button"><span>Explore community</span><svg className="cm-ar" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg></button></div></div>
        </div>
      </li>;
    })}</ul>
  </section></div><div className="cm-post"><div><p>Not sure where to start?</p><a href="/activate">Join the society ↗</a></div></div></section>;
}

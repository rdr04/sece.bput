"use client";
import { ContentState, ContentPlaceholder } from "@/components/content-state/ContentPlaceholder";
import type { PublicPortfolio } from "../types";
import {
  academicStage,
  programmeName,
  safePublicUrl,
  sessionYear,
} from "../services/model";
import { JourneyTimeline } from "./JourneyTimeline";
import ProfileIdentity from "./ProfileIdentity";
import {
  ProjectsGrid,
  Achievements,
  MemoriesGallery,
} from "./ContentCollections";
import { DirectoryBack, ShareButton } from "./PageControls";
const sections = [
  ["overview", "The Introduction"],
  ["story", "The Hustle"],
  ["journey", "The Journey"],
  ["projects", "Built by Me"],
  ["skills", "Skills & Expertise"],
  ["achievements", "Earned, Not Given"],
  ["research", "Research & Innovation"],
  ["experience", "Professional Experience"],
  ["gallery", "Memories"],
  ["next", "The Next Chapter"],
];
export function StudentPortfolio({ student: s }: { student: PublicPortfolio }) {
  return (
    <div>
      <div className="backrow">
        <DirectoryBack year={s.year} programme={s.programme} />
        <ShareButton />
      </div>
      <ProfileIdentity
        profile={{
          slug: s.slug,
          name: s.displayName,
          programme: programmeName(s.programme),
          admissionYear: s.year,
          yearLabel: s.previewYearLabel || academicStage(
            s.year,
            s.programme,
            sessionYear(),
          ).label,
          role: s.council.trim() || undefined,
          focus:
            s.interests.slice(0, 2).join(" Â· ") || s.tagline || undefined,
          portraitUrl: s.portrait,
        }}
      />
      <nav className="tabs portfolio-nav" aria-label="Portfolio sections">
        {sections.map(([id, label]) => (
          <a href={`#portfolio-${id}`} key={id}>
            {label}
          </a>
        ))}
      </nav>
      <section className="section" id="portfolio-overview">
        <div className="eyebrow">01 / THE INTRODUCTION</div>
        <h2>
          More than <em>a student.</em>
        </h2>
        {s.biography ? <p>{s.biography}</p> : <ContentState kind="text" count={1} />}
        <div className="metrics">
          {[
            [s.directoryOnly || s.previewYearLabel ? "—" : s.projects.length, "Projects"],
            [s.directoryOnly || s.previewYearLabel ? "—" : s.achievements.length, "Achievements"],
            [s.directoryOnly || s.previewYearLabel ? "—" : s.skills.length, "Skills"],
          ].map(([n, label]) => (
            <div className="metric" key={label}>
              <div>
                <strong>{n}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
        {s.links.map(
          (l) =>
            safePublicUrl(l.url) && (
              <a
                className="chip"
                key={l.label}
                href={safePublicUrl(l.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label} ?
              </a>
            ),
        )}
      </section>
      <section className="section hustle" id="portfolio-story">
        <div className="hustle-media" aria-label="Story image awaiting approval"><ContentPlaceholder kind="image" /></div>
        <div>
          <div className="eyebrow">02 / THE HUSTLE</div>
          <h2>
            Behind every achievement,
            <br />
            <em>there is a story.</em>
          </h2>
          {s.story ? <p>{s.story}</p> : <ContentState kind="text" count={1} />}
        </div>
      </section>
      <section className="section" id="portfolio-journey">
        <div className="eyebrow">03 / THE JOURNEY</div>
        <h2>
          Every step <em>matters.</em>
        </h2>
        <p>{s.journey}</p>
        <JourneyTimeline student={s} />
      </section>
      <section className="section" id="portfolio-projects">
        <div className="eyebrow">04 / BUILT BY ME</div>
        <h2>
          Ideas <em>into reality.</em>
        </h2>
        <ProjectsGrid entries={s.projects} />
      </section>
      <section className="section" id="portfolio-skills">
        <div className="eyebrow">05 / THE TOOLKIT</div>
        <h2>
          Skills &amp; <em>expertise.</em>
        </h2>
        {s.skills.length ? (
          s.skills.map((k) => (
            <span key={k} className="chip">
              {k}
            </span>
          ))
        ) : (
          <ContentState kind="text" count={1} />
        )}
        {s.interests.length > 0 && (
          <p>Technical interests: {s.interests.join(", ")}</p>
        )}
      </section>
      <section className="section" id="portfolio-achievements">
        <div className="eyebrow">06 / EARNED, NOT GIVEN</div>
        <h2>
          Moments <em>of recognition.</em>
        </h2>
        <Achievements entries={[...s.achievements, ...s.certifications]} />
      </section>
      <section className="section" id="portfolio-research">
        <div className="eyebrow">07 / RESEARCH &amp; INNOVATION</div>
        <h2>
          Always <em>curious.</em>
        </h2>
        <Achievements entries={s.research} />
      </section>
      <section className="section" id="portfolio-experience">
        <div className="eyebrow">08 / PROFESSIONAL EXPERIENCE</div>
        <h2>
          Beyond <em>the classroom.</em>
        </h2>
        <Achievements entries={[...s.internships, ...s.experience]} />
        {s.startup && <p>Startup journey: {s.startup}</p>}
        {s.council && <p>Council contributions: {s.council}</p>}
        {s.community && <p>Community activities: {s.community}</p>}
      </section>
      <section className="section" id="portfolio-gallery">
        <div className="eyebrow">09 / THE MEMORIES</div>
        <h2>
          Moments <em>that matter.</em>
        </h2>
        <MemoriesGallery memories={s.memories} />
      </section>
      <section className="section" id="portfolio-next">
        <div className="eyebrow">10 / THE NEXT CHAPTER</div>
        <h2>
          It?s only <em>the beginning.</em>
        </h2>
        {s.ambitions ? <p>{s.ambitions}</p> : <ContentState kind="text" count={1} />}
        {s.messageToJuniors && <blockquote>{s.messageToJuniors}</blockquote>}
      </section>
      <DirectoryBack year={s.year} programme={s.programme} />
    </div>
  );
}

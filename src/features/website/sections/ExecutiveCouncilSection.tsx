"use client";

import { useRef } from "react";
import Image from "next/image";
import { PortraitPlaceholder } from "../components/council/PortraitPlaceholder";
import { VolunteerCarousel } from "../components/council/VolunteerCarousel";
import { useCouncilScroll } from "../hooks/useCouncilScroll";
import "./executive-council.css";

type CouncilMember = {
  initials: string;
  name: string;
  designation: string;
  portrait?: string;
};

type CouncilChapter = {
  role: string;
  motion: "zoom" | "sides" | "sweep" | "up";
  members: CouncilMember[];
};

const chapters: CouncilChapter[] = [
  {
    role: "General Secretary",
    motion: "zoom",
    members: [
      {
        initials: "BL",
        name: "Biswajeet Lenka",
        designation: "General Secretary",
        portrait: "/CouncilMembers/GeneralSEcretary.jpg",
      },
    ],
  },
  {
    role: "Joint Secretaries",
    motion: "sides",
    members: [
      {
        initials: "AM",
        name: "Amlan Mohanty",
        designation: "Joint Secretary",
        portrait: "/CouncilMembers/AM.png",
      },
      {
        initials: "BP",
        name: "Barsa Pujahari",
        designation: "Joint Secretary",
        portrait: "/CouncilMembers/BP.png",
      },
    ],
  },
  {
    role: "Technical Secretaries",
    motion: "sides",
    members: [
      {
        initials: "RPD",
        name: "Rudra Prasad Dutta",
        designation: "Software",
      },
      {
        initials: "JM",
        name: "Jyotiprasad Mohanta",
        designation: "Hardware",
      },
    ],
  },
  {
    role: "Treasurer",
    motion: "sweep",
    members: [
      {
        initials: "ARS",
        name: "Alok Ranjan Sahu",
        designation: "Treasurer",
        portrait: "/CouncilMembers/ARS.jpg",
      },
    ],
  },
  {
    role: "Event Coordinators",
    motion: "up",
    members: [
      {
        initials: "PB",
        name: "Priyanshu Boxi",
        designation: "Event Coordinator",
        portrait: "/CouncilMembers/PB.png",
      },
      {
        initials: "pm",
        name: "Payal Mohapatra",
        designation: "Event Coordinator",
        portrait: "/CouncilMembers/pm.png",
      },
      {
        initials: "DA",
        name: "Dhriti Agrawal",
        designation: "Event Coordinator",
        portrait: "/CouncilMembers/DA.png",
      },
    ],
  },
  {
    role: "Publicity & Media",
    motion: "up",
    members: [
      {
        initials: "SM",
        name: "Shritam Mohanty",
        designation: "Publicity & Media Coordinator",
        portrait: "/CouncilMembers/SM.png",
      },
      {
        initials: "PSS",
        name: "Partha Sarathi Sahoo",
        designation: "Publicity & Media Coordinator",
        portrait: "/CouncilMembers/PSS.png",
      },
      {
        initials: "BB",
        name: "Biswajit Bag",
        designation: "Publicity & Media Coordinator",
        portrait: "/CouncilMembers/BB.png",
      },
    ],
  },
  {
    role: "Design & Documentation",
    motion: "sides",
    members: [
      {
        initials: "SS",
        name: "Smrutiranjanan Sahoo",
        designation: "Design & Documentation Coordinator",
      },
      {
        initials: "KB",
        name: "Kamesh Behera",
        designation: "Design & Documentation Coordinator",
        portrait: "/CouncilMembers/KB.png",
      },
    ],
  },
];

function CouncilMemberCard({ member }: { member: CouncilMember }) {
  return (
    <article className="ec-card">
      <div
        className="ec-photo"
        aria-label={member.portrait ? `Portrait of ${member.name}` : `Portrait not supplied for ${member.name}`}
      >
        {member.portrait ? (
          <Image
            src={member.portrait}
            alt={`Portrait of ${member.name}`}
            width={520}
            height={680}
            sizes="(max-width: 650px) 84vw, 350px"
          />
        ) : (
          <>
            <PortraitPlaceholder />
            <span className="ec-initial">{member.initials}</span>
            <span className="ec-pending">PORTRAIT PENDING</span>
          </>
        )}
      </div>
      <div className="ec-card-copy">
        <h4>{member.name}</h4>
        <p>{member.designation}</p>
      </div>
    </article>
  );
}

export function ExecutiveCouncilSection() {
  const rootRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<Array<HTMLElement | null>>([]);
  const progressRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);

  useCouncilScroll({
    rootRef,
    shellRef,
    stageRef,
    sceneRefs,
    progressRef,
    currentRef,
  });

  return (
    <section
      id="sece-team"
      className="ec-council"
      aria-labelledby="ec-title"
      ref={rootRef}
    >
      <div className="ec-intro">
        <p className="ec-kicker">EXECUTIVE COUNCIL</p>
        <h2 id="ec-title">
          The people behind <em>the work.</em>
        </h2>
        <div className="ec-intro-bottom">
          <span>SECE · BPUT, ROURKELA</span>
          <span>07 TEAMS · 14 MEMBERS LISTED</span>
          <span>SCROLL TO MEET THE COUNCIL ↓</span>
        </div>
      </div>

      <div className="ec-scroll" ref={shellRef}>
        <div className="ec-stage" ref={stageRef}>
          {chapters.map((chapter, index) => {
            const chapterNumber = String(index + 1).padStart(2, "0");
            const memberCount = String(chapter.members.length).padStart(2, "0");
            return (
              <div className="ec-mobile-sweep" key={chapter.role}>
                <section
                  className="ec-scene"
                  data-motion={chapter.motion}
                  aria-labelledby={`ec-role-${index + 1}`}
                  ref={(element) => {
                    sceneRefs.current[index] = element;
                  }}
                >
                  <div className="ec-scene-top">
                    <span>SECE / COUNCIL</span>
                    <span>{chapterNumber} — 07</span>
                  </div>
                  <h3 className="ec-role" id={`ec-role-${index + 1}`}>
                    {chapter.role}
                  </h3>
                  <div
                    className={`ec-cards ec-count-${chapter.members.length}`}
                  >
                    {chapter.members.map((member) => (
                      <CouncilMemberCard
                        key={member.name}
                        member={member}
                      />
                    ))}
                  </div>
                  <div className="ec-scene-bottom">
                    <span>{chapter.role}</span>
                    <span>
                      {memberCount}{" "}
                      {chapter.members.length === 1 ? "MEMBER" : "MEMBERS"}
                    </span>
                  </div>
                </section>
              </div>
            );
          })}
          <div className="ec-indicator" aria-label="Council chapter progress">
            <span className="ec-progress-track">
              <span className="ec-progress-fill" ref={progressRef} />
            </span>
            <span className="ec-current" ref={currentRef}>
              01 / 07
            </span>
          </div>
        </div>
      </div>

      <section className="ec-volunteers" aria-labelledby="ec-vol-title">
        <div className="ec-vol-intro">
          <p className="ec-kicker">SECE / VOLUNTEERS</p>
          <h3 id="ec-vol-title">
            The people who make
            <br />
            <em>it happen.</em>
          </h3>
        </div>
        <VolunteerCarousel />
      </section>
    </section>
  );
}

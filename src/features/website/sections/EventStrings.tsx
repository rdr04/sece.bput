"use client";

import { useEffect, useRef } from "react";
import { mountGuitar } from "./guitar";
import "./guitar.css";

const experiences = [
  ["From circuits to systems.", "Workshop", "E3"],
  ["Build something that matters.", "Hackathon", "G3"],
  ["Ideas worth sharing.", "Seminar", "B3"],
] as const;

export function EventStrings() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const instrument = mountGuitar(root.current);
    return () => instrument.destroy();
  }, []);
  return (
    <div className="event-strings" ref={root} aria-label="Interactive event strings">
      <div className="string-controls">
        <span data-string-hint aria-live="polite">Sound muted</span>
        <button type="button" data-guitar-sound aria-pressed="false">Sound off &#9835;</button>
      </div>
      {experiences.map(([title, type, note]) => (
        <div className="newsline" key={note}>
          <a className="eventline-link" href="/events"><span>{title}</span><small>{type} &#8599;</small></a>
          <button type="button" className="guitar-string" data-note={note} aria-label={`Pluck ${note} guitar string`}>
            <svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 15L400 15" /></svg>
            <span className="string-note" aria-hidden="true">{note}</span>
          </button>
        </div>
      ))}
    </div>
  );
}

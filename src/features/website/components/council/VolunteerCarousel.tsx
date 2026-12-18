"use client";

// Remount the animated gallery on edits so Fast Refresh cannot retain stale hook state.
// @refresh reset

import { useRef } from "react";
import { useVolunteerCarousel } from "../../hooks/useVolunteerCarousel";
import { PortraitPlaceholder } from "./PortraitPlaceholder";




export type ApprovedVolunteerPortrait = {
  id: string;
  src?: string;
  alt?: string;
};

// Column 9 stays at the center on desktop and mobile.
const initialVolunteerPortraits: ApprovedVolunteerPortrait[] = Array.from(
  { length: 54 },
  (_, index) => ({ id: `portrait-slot-${index}` }),
);

const addVolunteerAt = (
  column: number,
  row: number,
  id: string,
  src: string,
  alt: string,
) => {
  const slot = row * 18 + column;
  initialVolunteerPortraits[slot] = {
    id,
    src: src.startsWith("/") ? src : `/Volunteers/${src}`,
    alt,
  };
};

// Center cluster
// Batch 2023 frames Samiskhya above and below; Barsha is immediately right.
addVolunteerAt(9, 1, "Samiskhya", "Batch2026/Samiskhya.png", "Samiskhya");
addVolunteerAt(9, 0, "Anushka", "Batch2023/Anushka.jpeg", "Anushka");

// Boys fill outer positions, Batch 2024 before Batch 2025.
addVolunteerAt(8, 0, "Amlan", "Batch2024/Amlan.png", "Amlan");
addVolunteerAt(11, 0, "Kartik", "Batch2024/kartik.png", "Kartik");
addVolunteerAt(7, 0, "Partha", "Batch2024/partha.png", "Partha");
addVolunteerAt(12, 0, "KB", "/CouncilMembers/KB.png", "Kamesh Behera");
addVolunteerAt(10, 0, "Shritam", "Batch2024/Shritam.png", "Shritam");
addVolunteerAt(7, 2, "Hemanta", "Batch2025/hemanta.jpeg", "Hemanta");
addVolunteerAt(11, 2, "Gotham", "Batch2025/gotham.jpeg", "Gotham");
addVolunteerAt(6, 2, "Prajnaditya", "Batch2025/prajnaditya.jpeg", "Prajnaditya");

// Girls surround the center on both sides: Batch 2024, then Batch 2025.
addVolunteerAt(10, 1, "Barsha", "Batch2024/Barsha.png", "Barsha");
addVolunteerAt(12, 1, "Dhriti", "Batch2024/Dhriti.png", "Dhriti");
addVolunteerAt(8, 1, "Amrita", "Batch2026/amrita.jpeg", "Amrita");
addVolunteerAt(13, 1, "Pratyusha", "/Volunteers/Batch2026/pratyusha.png", "Pratyusha");
addVolunteerAt(8, 2, "Ankit-Pani", "Batch2025/ankitpani.jpeg", "Ankit Pani");
addVolunteerAt(14, 1, "Batch2025-1", "Batch2025/IMG_20261206_125215150_HDR_AE.jpg.jpeg", "SECE Batch 2025 volunteer");
addVolunteerAt(6, 1, "Payal", "Batch2024/payal.png", "Payal");
addVolunteerAt(9, 2, "Sriya", "Batch2023/Sriya.jpeg", "Sriya");
addVolunteerAt(10, 2, "Batch2025-2", "Batch2025/IMG20261205222016.jpg.jpeg", "SECE Batch 2025 volunteer");
addVolunteerAt(7, 1, "Batch2025-3", "Batch2025/IMG-20261205-WA0011.jpg.jpeg", "SECE Batch 2025 volunteer");
addVolunteerAt(11, 1, "Batch2025-4", "Batch2025/IMG-20261207-WA0001.jpg.jpeg", "SECE Batch 2025 volunteer");


type VolunteerCarouselProps = {
  volunteers?: readonly ApprovedVolunteerPortrait[];
};

export function VolunteerCarousel({
  volunteers = initialVolunteerPortraits,
}: VolunteerCarouselProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const columnCount = Math.ceil(volunteers.length / 3);
  const centerIndex = volunteers.findIndex((portrait) => portrait.id === "Samiskhya");
  const initialColumn = centerIndex < 0 ? 0 : centerIndex % columnCount;
  const photoCount = volunteers.filter((portrait) => portrait.src).length;
  const pendingCount = volunteers.length - photoCount;
  const { playing, previous, next, togglePlaying } = useVolunteerCarousel({
    galleryRef,
    columnCount,
    initialColumn,
  });

  return (
    <>
      <div className="ec-vol-controls">
        <span>DRAG OR SWIPE LEFT / RIGHT</span>
        <div className="ec-vol-buttons">
          <button
            type="button"
            aria-label="Previous volunteer column"
            onClick={previous}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={
              playing
                ? "Pause automatic scrolling"
                : "Play automatic scrolling"
            }
            onClick={togglePlaying}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            aria-label="Next volunteer column"
            onClick={next}
          >
            →
          </button>
        </div>
      </div>
      <div
        ref={galleryRef}
        className="ec-vol-grid ec-vol-loop"
        role="group"
        aria-label="Volunteer gallery. Use left and right arrow keys to browse."
        tabIndex={0}
      >
        {Array.from({ length: columnCount }, (_, columnIndex) => {
          const relative =
            ((columnIndex - initialColumn + columnCount * 1.5) % columnCount) - columnCount / 2;
          return (
            <div
              key={`column-${columnIndex}`}
              className="ec-vol-column"
              data-column={columnIndex}
              style={{
                transform: `translate3d(${relative * 142 - 65}px,0,0)`,
              }}
            >
              {Array.from({ length: 3 }, (_, rowIndex) => {
                const portrait = volunteers[rowIndex * columnCount + columnIndex];
                if (!portrait) return null;
                const slot = rowIndex * columnCount + columnIndex + 1;
                return (
                  <figure
                    key={portrait.id}
                    className="ec-vol-card"
                    aria-label={
                      portrait.src
                        ? portrait.alt || "Approved volunteer portrait"
                        : `Empty volunteer portrait slot ${slot}`
                    }
                  >
                    <div className="ec-vol-photo">
                      {portrait.src ? (
                        <img
                          src={portrait.src}
                          sizes="(max-width: 600px) 35vw, (max-width: 1100px) 20vw, 240px"
                          alt={portrait.alt ?? ""}
                          width={120}
                          height={150}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <PortraitPlaceholder />
                      )}
                    </div>
                  </figure>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="ec-vol-caption">
        <span>VOLUNTEER GALLERY</span>
        <span>
          {photoCount} photos · {pendingCount} portrait placeholders
        </span>
      </div>
    </>
  );
}

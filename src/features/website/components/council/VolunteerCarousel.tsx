"use client";

import { useRef } from "react";
import { useVolunteerCarousel } from "../../hooks/useVolunteerCarousel";
import { PortraitPlaceholder } from "./PortraitPlaceholder";
import mediaManifest from '../../volunteer-media.json';

const optimizedMedia: Record<string, {small:string;large:string}> = mediaManifest;

export type ApprovedVolunteerPortrait = {
  id: string;
  src?: string;
  alt?: string;
};

const volunteerPhotoAssets = [
  {
    src: "/Volunteers/DSC_7709(1).jpg",
    alt: "SECE student presenting a plant to a guest at BPUT Research Conclave 2026.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_7709.JPG",
    alt: "SECE student presenting a plant at BPUT Research Conclave 2026.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_7710.JPG",
    alt: "SECE student presenting a plant to a guest at BPUT Foundation Day.",
    repetitions: 6,
  },
  {
    src: "/Volunteers/DSC_7766.JPG",
    alt: "SECE student speaking at BPUT Research Conclave 2026.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_8280.JPG",
    alt: "Two SECE students at a campus event.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_8911.JPG",
    alt: "SECE student speaking at BPUT Research Conclave 2026.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_9218.JPG",
    alt: "SECE students gathered at a campus event.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_9233.JPG",
    alt: "SECE students gathered for a group photo at a campus event.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_9234.JPG",
    alt: "SECE students gathered for a group photo at a campus event.",
    repetitions: 4,
  },
  {
    src: "/Volunteers/DSC_9235.JPG",
    alt: "Two SECE students at a campus event.",
    repetitions: 4,
  },
];

const initialVolunteerPortraits: ApprovedVolunteerPortrait[] = Array.from(
  { length: Math.max(...volunteerPhotoAssets.map(({ repetitions }) => repetitions)) },
  (_, round) => volunteerPhotoAssets.filter((photo) => photo.repetitions > round),
)
  .flat()
  .map((photo, index) => ({ id: `portrait-slot-${index + 1}`, ...photo }));

type VolunteerCarouselProps = {
  volunteers?: readonly ApprovedVolunteerPortrait[];
};

export function VolunteerCarousel({
  volunteers = initialVolunteerPortraits,
}: VolunteerCarouselProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const columnCount = Math.ceil(volunteers.length / 3);
  const photoCount = volunteers.filter((portrait) => portrait.src).length;
  const pendingCount = volunteers.length - photoCount;
  const { playing, previous, next, togglePlaying } = useVolunteerCarousel({
    galleryRef,
    columnCount,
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
            ((columnIndex + columnCount / 2) % columnCount) - columnCount / 2;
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
                          src={optimizedMedia[portrait.src]?.large ?? portrait.src}
                          srcSet={optimizedMedia[portrait.src] ? `${optimizedMedia[portrait.src].small} 360w, ${optimizedMedia[portrait.src].large} 720w` : undefined}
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

import Image from "next/image";

export function HODRevealSection() {
  return (
    <div className="vision-shell static-vision" id="vision-shell">
      <section
        aria-labelledby="vision-title"
        className="vision-section"
        id="vision"
      >
        <div className="vision-stage">
          <figure className="vision-portrait" id="vision-portrait">
            <Image
              src="/content/hod.png"
              alt="Portrait of Dr. Bikramaditrya Das, HOD of ECE"
              width={1190}
              height={1279}
              sizes="(max-width: 650px) 75vw, 46vw"
            />
            <figcaption>Dr. Bikramaditrya Das · HOD, ECE</figcaption>
          </figure>
          <h2
            aria-label="The Man Behind This Vision"
            className="vision-title"
            id="vision-title"
          >
            <span className="vision-line">
              <span aria-hidden="true" className="vision-word" data-style-id={0}>
                <span className="vision-word-inner">The</span>
              </span>
              <span aria-hidden="true" className="vision-word" data-style-id={1}>
                <span className="vision-word-inner">Man</span>
              </span>
              <span aria-hidden="true" className="vision-word" data-style-id={2}>
                <span className="vision-word-inner">Behind</span>
              </span>
            </span>
            <span className="vision-line">
              <span aria-hidden="true" className="vision-word" data-style-id={3}>
                <span className="vision-word-inner">This</span>
              </span>
              <span aria-hidden="true" className="vision-word" data-style-id={4}>
                <span className="vision-word-inner">Vision</span>
              </span>
            </span>
          </h2>
          <article aria-label="Leadership profile" className="leader-profile">
            <h2 className="leader-name">
              <span className="profile-mask">
                <span className="profile-reveal">Dr. Bikramaditrya Das</span>
              </span>
            </h2>
            <p className="leader-role">
              <span className="profile-mask">
                <span className="profile-reveal">HOD, ECE</span>
              </span>
            </p>
            <p className="leader-vision">
              <span className="profile-reveal">
                To create a culture where students move beyond the syllabus,
                turn curiosity into meaningful engineering, and grow through
                practical learning, research and collaboration.
              </span>
            </p>
          </article>
        </div>
        <div aria-hidden="true" className="vision-hint">
          Scroll
          <svg
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path d="M12 3v17m-6-6 6 6 6-6" />
          </svg>
        </div>
      </section>
    </div>
  );
}

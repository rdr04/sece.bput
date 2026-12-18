import { EventStrings } from "./EventStrings";
export function EventsSection() {
  return (
    <>
      <section id="events" aria-labelledby="ev-title">
        <div id="ev-shell">
          <div className="ev-stage" id="ev-stage">
            <div className="ev-head">
              <div>
                <p className="ev-kicker">EXPERIENCE SECE / 04</p>
                <h2 id="ev-title">
                  <span className="ev-line">
                    <span>Don&apos;t just learn.</span>
                  </span>
                  <span className="ev-line">
                    <span>
                      <em>Experience it.</em>
                    </span>
                  </span>
                </h2>
              </div>
              <div>
                <p className="ev-intro">
                  Hands-on experiences that turn curiosity into capability.
                </p>
                <span className="ev-note">Proposed programmes · Preview</span>
              </div>
            </div>
            <div
              className="ev-viewport"
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Experience it events carousel"
            >
              <div className="ev-track">
                <article className="ev-card" data-event={0} role="group" aria-roledescription="slide" aria-label="1 of 4">
                  <div className="ev-media">
                    <img
                      src="https://images.pexels.com/photos/2182863/pexels-photo-2182863.jpeg?auto=compress&cs=tinysrgb&w=900"
                      data-fallback="/images/e498c92d09556353f944.svg"
                      alt="Illustrative engineering imagery"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      data-source-error="this.onerror=null;this.src=this.dataset.fallback"
                    />
                  </div>
                  <div className="ev-meta">
                    <span className="ev-type">Hands-on workshop</span>
                    <span className="ev-no">01 / 04</span>
                  </div>
                  <div className="ev-content">
                    <h3>From circuits to systems.</h3>
                    <p>
                      Explore microcontrollers, sensors and practical
                      electronics through guided, hands-on experiments.
                    </p>
                    <button
                      type="button"
                      className="ev-card-btn"
                      data-event-open={0}
                    >
                      Explore event <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
                <article className="ev-card" data-event={1} role="group" aria-roledescription="slide" aria-label="2 of 4">
                  <div className="ev-media">
                    <img
                      src="https://images.pexels.com/photos/11679113/pexels-photo-11679113.jpeg?auto=compress&cs=tinysrgb&w=900"
                      data-fallback="/images/169a5987445cb39b80e1.svg"
                      alt="Illustrative engineering imagery"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      data-source-error="this.onerror=null;this.src=this.dataset.fallback"
                    />
                  </div>
                  <div className="ev-meta">
                    <span className="ev-type">Hackathon</span>
                    <span className="ev-no">02 / 04</span>
                  </div>
                  <div className="ev-content">
                    <h3>Build something that matters.</h3>
                    <p>
                      Collaborate on an engineering challenge, develop a
                      prototype and present your solution.
                    </p>
                    <button
                      type="button"
                      className="ev-card-btn"
                      data-event-open={1}
                    >
                      Explore event <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
                <article className="ev-card" data-event={2} role="group" aria-roledescription="slide" aria-label="3 of 4">
                  <div className="ev-media">
                    <img
                      src="https://images.pexels.com/photos/35157345/pexels-photo-35157345.jpeg?auto=compress&cs=tinysrgb&w=900"
                      data-fallback="/images/bb34d76ea9f69ca3d073.svg"
                      alt="Illustrative engineering imagery"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      data-source-error="this.onerror=null;this.src=this.dataset.fallback"
                    />
                  </div>
                  <div className="ev-meta">
                    <span className="ev-type">Technical seminar</span>
                    <span className="ev-no">03 / 04</span>
                  </div>
                  <div className="ev-content">
                    <h3>Ideas worth sharing.</h3>
                    <p>
                      Explore emerging technologies through talks, discussions
                      and faculty or industry perspectives.
                    </p>
                    <button
                      type="button"
                      className="ev-card-btn"
                      data-event-open={2}
                    >
                      Explore event <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
                <article className="ev-card" data-event={3} role="group" aria-roledescription="slide" aria-label="4 of 4">
                  <div className="ev-media">
                    <img
                      src="https://images.pexels.com/photos/11679115/pexels-photo-11679115.jpeg?auto=compress&cs=tinysrgb&w=900"
                      data-fallback="/images/094288b6c10251da1a53.svg"
                      alt="Illustrative engineering imagery"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      data-source-error="this.onerror=null;this.src=this.dataset.fallback"
                    />
                  </div>
                  <div className="ev-meta">
                    <span className="ev-type">Project showcase</span>
                    <span className="ev-no">04 / 04</span>
                  </div>
                  <div className="ev-content">
                    <h3>Show what you built.</h3>
                    <p>
                      Present working prototypes, share your process and learn
                      from feedback.
                    </p>
                    <button
                      type="button"
                      className="ev-card-btn"
                      data-event-open={3}
                    >
                      Explore event <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              </div>
            </div>
            <div className="ev-foot">
              <div className="ev-status">
                <span>
                  <span className="ev-current">01</span> / 04
                </span>
                <span className="ev-progress" aria-hidden="true">
                  <i />
                </span>
              </div>
              <span className="ev-hint">Swipe to explore the experiences</span>
              <div className="ev-controls">
                <button
                  type="button"
                  className="ev-prev"
                  aria-label="Previous event"
                  disabled
                >
                  ←
                </button>
                <button
                  type="button"
                  className="ev-next"
                  aria-label="Next event"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
        <EventStrings />
        <dialog className="ev-detail" aria-labelledby="ev-detail-title">
          <button
            type="button"
            className="close"
            aria-label="Close event details"
          >
            ×
          </button>
          <div className="ev-note">
            Proposed programme · Not a live event listing
          </div>
          <img className="ev-detail-image" alt="Illustrative event imagery" />
          <h2 id="ev-detail-title" />
          <p className="ev-detail-description" />
          <p className="ev-detail-tags" />
          <p>
            Dates, eligibility and registration will be published after
            institutional approval.
          </p>
        </dialog>
      </section>
    </>
  );
}

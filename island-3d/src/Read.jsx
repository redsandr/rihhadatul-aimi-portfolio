import { useEffect, useState } from "react";
import { claims, media, profile, receipts } from "./content.js";
import { ContactBlock, Evidence, Resumes, outside } from "./Evidence.jsx";
import { ProfileBody } from "./Profile.jsx";
import { puzzles } from "./puzzles.jsx";
import { unlock } from "./sfx.js";

function Claim({ claim }) {
  const [trying, setTrying] = useState(
    () => window.matchMedia("(min-width: 900px)").matches,
  );
  const Puzzle = puzzles[claim.id];
  return (
    <section
      id={claim.id}
      className={`claim claim-${claim.id}`}
      aria-labelledby={`${claim.id}-title`}
    >
      <div className="wrap claim-grid">
        <div className="claim-head">
          <h2 id={`${claim.id}-title`}>{claim.claim}</h2>
          {trying ? (
            <div className="paper-card">
              <p>{claim.task}</p>
              <Puzzle onSolve={unlock} />
            </div>
          ) : (
            <button
              type="button"
              className="btn-plain"
              onClick={() => {
                unlock();
                setTrying(true);
              }}
            >
              Try the puzzle for this one
            </button>
          )}
        </div>
        <Evidence claim={claim} />
      </div>
    </section>
  );
}

export default function Read({ section, noGame }) {
  useEffect(() => {
    document.title = "Rihhadatul Aimi | Reading page";
  }, []);
  useEffect(() => {
    const target = section && document.getElementById(section);
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [section]);
  return (
    <div className="read">
      <a className="skip" href="#/read/ledger">
        Skip to the claims
      </a>
      <header className="read-top">
        <a className="read-name" href="#/read">
          Sebas Aimi
        </a>
        <nav aria-label="Page sections">
          <a href="#/read/about">About</a>
          <a href="#/read/ledger">Claims</a>
          <a href="#/read/gallery">3D</a>
          <a href="#/read/jobs">Jobs</a>
          <a href="#/read/cv">CVs</a>
          <a href="#/read/contact">Contact</a>
        </nav>
        {!noGame && (
          <a className="btn" href="#/">
            Play the game
          </a>
        )}
      </header>

      <main>
        <section className="read-hero">
          <img
            className="read-island"
            src={media("island.webp")}
            alt="The clay island from the game, with a stilt house, lighthouse, gallery and coffee stall"
          />
          <div className="wrap">
            <h1>
              I keep books, build AI tools and make <span>3D art.</span>
            </h1>
            <p>
              I’m Rihhadatul “Sebas” Aimi, an accounting graduate from Banda
              Aceh and a backend AI engineering intern. Below are six claims
              about my work, what backs each one, and what doesn’t.
            </p>
            {noGame && (
              <p className="notice">
                The 3D island couldn’t start on this device, so here’s the full
                page instead.
              </p>
            )}
          </div>
        </section>

        <section id="about" className="about" aria-labelledby="about-title">
          <div className="wrap about-grid">
            <div>
              <h2 id="about-title">{profile.title}</h2>
              <p className="evidence-lead">{profile.lead}</p>
              <img
                src={media("portrait.webp")}
                alt="Portrait of Rihhadatul Aimi in a black suit"
                loading="lazy"
              />
            </div>
            <ProfileBody />
          </div>
        </section>

        {claims.map((claim) => (
          <Claim key={claim.id} claim={claim} />
        ))}

        <section id="jobs" className="jobs">
          <div className="wrap jobs-grid">
            <div>
              <h2>Where I’ve worked and studied</h2>
            </div>
            <ol className="history">
              {receipts.map((r) => (
                <li key={r.id}>
                  <span>{r.when}</span>
                  <strong>{r.title}</strong>
                  <em>{r.org}</em>
                  <p>{r.text}</p>
                  {r.link && (
                    <a href={r.link[1]} {...outside(r.link[1])}>
                      {r.link[0]}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="cv" className="cvs">
          <div className="wrap">
            <h2>Take the CV that fits the job</h2>
            <Resumes />
          </div>
        </section>
      </main>

      <footer id="contact" className="read-foot">
        <div className="wrap">
          <h2>Write to me</h2>
          <ContactBlock />
          <p className="read-small">
            © {new Date().getFullYear()} Rihhadatul Aimi
          </p>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { artworks, media, person, resumes, cvFile } from "./content.js";

export const outside = (href) =>
  /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function Artworks() {
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal();
  }, [open]);
  const art = open === null ? null : artworks[open];
  const go = (n) => setOpen((open + n + artworks.length) % artworks.length);
  return (
    <>
      <ul className="art-grid">
        {artworks.map((a, i) => (
          <li key={a.file} className={a.tall ? "is-tall" : ""}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open ${a.name}`}
            >
              <img src={media(a.file)} alt="" loading="lazy" />
              <span>{a.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={art?.name}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.stopPropagation();
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        {art && (
          <>
            {art.video ? (
              <video
                key={art.file}
                src={media(art.video)}
                poster={media(art.file)}
                controls
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img src={media(art.file)} alt={art.text} />
            )}
            <div className="lightbox-bar">
              <div>
                <strong>{art.name}</strong>
                <p>{art.text}</p>
              </div>
              <div>
                <button
                  type="button"
                  className="btn-plain"
                  onClick={() => go(-1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn-plain"
                  onClick={() => go(1)}
                >
                  Next
                </button>
                <button
                  type="button"
                  className="btn-plain"
                  onClick={() => dialog.current.close()}
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

export function Evidence({ claim }) {
  return (
    <div className="evidence">
      <p className="evidence-lead">{claim.lead}</p>
      <dl className="facts">
        {claim.facts.map(([value, label]) => (
          <div key={label}>
            <dt>{value}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      <ol className="steps">
        {claim.steps.map(([name, text]) => (
          <li key={name}>
            <strong>{name}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <p>{claim.more}</p>
      {claim.images && (
        <div className={`shots shots-${claim.images.length}`}>
          {claim.images.map(([file, alt]) => (
            <img key={file} src={media(file)} alt={alt} loading="lazy" />
          ))}
        </div>
      )}
      {claim.id === "gallery" && <Artworks />}
      <div className="limit">
        <h3>What this doesn’t prove</h3>
        <p>{claim.limit}</p>
      </div>
      <ul className="links">
        {claim.links.map(([label, href]) => (
          <li key={href}>
            <a href={href} {...outside(href)}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ContactBlock() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };
  return (
    <div className="contact-block">
      <a className="email" href={`mailto:${person.email}`}>
        {person.email}
      </a>
      <p>
        <button type="button" className="btn-plain" onClick={copy}>
          {copied ? "Copied" : "Copy address"}
        </button>
        <a href={person.linkedin} {...outside(person.linkedin)}>
          LinkedIn
        </a>
        <a href={person.github} {...outside(person.github)}>
          GitHub
        </a>
        <a href={person.medium} {...outside(person.medium)}>
          Medium
        </a>
        <a href={person.portfolio} {...outside(person.portfolio)}>
          Main portfolio
        </a>
      </p>
    </div>
  );
}

export function Resumes() {
  return (
    <ul className="resumes">
      {resumes.map(([name, text, file]) => (
        <li key={file}>
          <a href={cvFile(file)} download={file}>
            <strong>{name}</strong>
            <span>{text}</span>
            <em>PDF</em>
          </a>
        </li>
      ))}
    </ul>
  );
}

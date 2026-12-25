import { Fragment } from "react";
import { media, profile, receipts, tracks } from "./content.js";
import { outside } from "./Evidence.jsx";

const FROM = 2018;
const TO = 2027;
const at = (year) => ((year - FROM) / (TO - FROM)) * 100;

// Every job, degree and long project on one time axis.
export function Timeline() {
  const years = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
  return (
    <figure className="timeline">
      <div className="timeline-years" aria-hidden="true">
        {years.map((y) => (
          <span key={y} style={{ left: `${at(y)}%` }}>
            ’{String(y).slice(2)}
          </span>
        ))}
      </div>
      {tracks.map(([id, name]) => (
        <div key={id} className={`track track-${id}`}>
          <h4>{name}</h4>
          <ul>
            {receipts
              .filter((r) => r.track === id)
              .map((r) => (
                <li key={r.id}>
                  <span className="track-name">
                    {r.short} <span className="sr-only">{r.when}</span>
                  </span>
                  <i
                    aria-hidden="true"
                    style={{
                      left: `${at(r.span[0])}%`,
                      width: `${at(r.span[1]) - at(r.span[0])}%`,
                    }}
                  />
                </li>
              ))}
          </ul>
        </div>
      ))}
      <figcaption>Dates come from my CVs and the project records.</figcaption>
    </figure>
  );
}

export function ProfileBody() {
  return (
    <div className="profile">
      <dl className="trades">
        {profile.trades.map(([name, text]) => (
          <Fragment key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </Fragment>
        ))}
      </dl>
      <h3 className="panel-sub">How they overlap</h3>
      <Timeline />
      <h3 className="panel-sub">Outside of work</h3>
      <p>{profile.manifesto}</p>
      <ul className="links">
        {profile.links.map(([label, href]) => (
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

export function ProfilePanel() {
  return (
    <div>
      <p className="panel-place">File on Sebas</p>
      <img
        className="profile-photo"
        src={media("portrait.webp")}
        alt="Sebas in a black suit, in front of a red ID photo backdrop"
      />
      <h2 tabIndex={-1}>{profile.title}</h2>
      <p className="panel-task">{profile.lead}</p>
      <ProfileBody />
    </div>
  );
}

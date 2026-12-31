// What Sebas writes down about people. One page each. Neighbours collect three
// stamps; the ones who came from somewhere else only collect sentences.
import { useEffect, useRef, useState } from "react";
import { LEVELS, comesBack, friends, isBrave, isMet, nerveOf, nextStep, trusts } from "./bonds.js";
import { FISH } from "./town/outing.js";
import { STAGES, wants } from "./lyusha.js";
import { between } from "./benang.js";
import { friendsOf } from "./town/pairs.js";
import { Constellation } from "./Friends.jsx";
import { Unfinished } from "./Ingat.jsx";
import { lives } from "./lives.js";
import { play } from "./sfx.js";
import { bondWith, folk, moodOf, nameOf, noteOn } from "./talk.js";

const STAMPS = [
  ["Knows my name", (id, k) => isMet(id, k.flags), "Talk to them and say who I am."],
  ["Trusts me", (id, k) => trusts(id, k.flags), "Help them once, and spend some time together."],
  ["A real friend", (id, k) => isBrave(id, k.flags), "Bring the one thing they need."],
];
const NERVE = {
  shy: ["I’m shy tonight.", "Some answers stay in my pocket. An evening with somebody usually helps."],
  steady: ["I’m steady tonight.", "I can say most things. Not all of them."],
  brave: ["I’m brave tonight.", "I might actually say it."],
};
// Theresa gets no stamps. Only what he noticed, a little more honest each time.
const HERS = [
  [(f) => [...f].some((x) => x.startsWith("~theresa-")), "Theresa. The mill. Talks to me as if I’ve been late for supper for years."],
  ["t1", "She can hear that I haven’t eaten. Through a television."],
  ["t2", "Three sacks. She sat down the whole time. She said she’d never done that before."],
  ["t3", "My hand was fine after a minute. I didn’t say so. She was still holding it."],
  ["t4", "Three candles. I didn’t know what to say, so I held the matches. She said that was the right thing to say."],
  ["t5", "I counted the steps. Then I stopped counting. I never stop counting."],
  ["has-nenek", "She gave me the red thread and asked who it’s for. I said a neighbour. I looked at her the whole time."],
  ["posted", "I posted it. I haven’t told her. She knows. She made two cups."],
];
const CIRI = [
  ["ciri-met", "White hair, and a sword. She fell out of the air by the lamp post. She said it as if she’d missed a step."],
  ["sa", "She ate like somebody who’s used to leaving in the middle of a meal. Tonight she finished it."],
  ["r2", "She drew a cow on my map. It has a sword."],
  ["r3", "She walks half a step ahead. When I stop, she stops. She never looks round to check."],
  ["r4", "She stood in front of me, and now she can’t stand up. I carried her as far as a tent."],
  ["r5", "She said I was careful. She said it like it’s a kind of brave."],
  ["wt-seen", "There was a light by the tent. One stone, split down the middle. Three notches. I counted them."],
  ["r6-told", "I told her about the light. She said she’d have liked to look at it herself."],
];
function Pages({ lines, flags }) {
  const list = lines.filter(([f]) => (typeof f === "function" ? f(flags) : flags.has(f)));
  return (
    <ol className="jotted">
      {list.map(([, text]) => (
        <li key={text}>{text}</li>
      ))}
    </ol>
  );
}

// Lyusha gets no stamps either. She'd sit on them.
function Hers({ know, onLead }) {
  const n = bondWith("cat", know);
  const next = wants(know);
  const good = STAGES.slice(1, n + 1);
  return (
    <>
      <p>{STAGES[n].note}</p>
      {good.length > 0 && (
        <>
          <h3 className="page-head">What she does for me, when she’s along</h3>
          <ol className="jotted">
            {good.map((s) => (
              <li key={s.name}>{s.good}</li>
            ))}
          </ol>
        </>
      )}
      <section className="next-hint">
        <h3>What I think she’d like</h3>
        <p>{next.text}</p>
        {next.at && (
          <button type="button" className="btn" onClick={() => onLead(next.at)}>
            Take me there
          </button>
        )}
      </section>
    </>
  );
}

function Page({ id, town, know, p, isOpen, isDone, onBack, onLead, onFollow }) {
  const mine = friends[id];
  const top = useRef(null);
  useEffect(() => top.current?.focus({ preventScroll: true }), []);
  const mood = moodOf(id, know);
  const next = mine && nextStep(id, { ...know, ...p }, { open: isOpen, done: isDone });
  const best = know.vars[`best-${id}`];
  const fish = id === "fisher" && Array.isArray(know.vars.fish) ? know.vars.fish : [];
  const sky = id === "stars" && know.vars.sky;
  const pals = friendsOf(id, know);
  const theirs = between(id, know);
  return (
    <div className="page">
      <button type="button" className="btn-plain" onClick={onBack}>
        All pages
      </button>
      <header>
        <img src={town.headOf(id, mood)} alt="" />
        <div>
          <h2 tabIndex={-1} ref={top}>{nameOf(id, know.flags)}</h2>
          <p className="people-now">
            {mine && trusts(id, know.flags) && <span>{folk[id].name}</span>}
            <span>{lives[id].temper}</span>
            <span>Tonight: {mood}</span>
          </p>
        </div>
      </header>
      {mine && (
        <ol className="stamps">
          {STAMPS.map(([name, has, how], n) => {
            const on = has(id, know);
            return (
              <li key={name} className={on ? "is-on" : ""}>
                <b>{name}</b>
                {!on && <span>{(n === 2 && mine.comes?.(know.flags)) || how}</span>}
              </li>
            );
          })}
        </ol>
      )}
      {mine && next && (
        <section className="next-hint">
          <h3>{next.over ? "How it turned out" : "What I think comes next"}</h3>
          <p>{next.text}</p>
          {next.at && (
            <button
              type="button"
              className="btn"
              onClick={() => (next.quest ? onFollow(next.quest) : onLead(next.at))}
            >
              Take me there
            </button>
          )}
        </section>
      )}
      {mine?.does?.some(([f]) => know.flags.has(f)) && (
        <>
          <h3 className="page-head">What they do without being asked</h3>
          <ol className="jotted">
            {mine.does.filter(([f]) => know.flags.has(f)).map(([f, text]) => (
              <li key={f}>{text}</li>
            ))}
          </ol>
        </>
      )}
      <h3 className="page-head">What I’ve noticed</h3>
      <p>{noteOn(id, know)}</p>
      {theirs.length > 0 && (
        <>
          <h3 className="page-head">Them and the others</h3>
          <ol className="jotted">
            {theirs.map((b) => (
              <li key={b.key + b.n}>
                {b.text}
                {b.source && <small> · {{ seen: "I was there", heard: "Word of mouth", read: "Daybook" }[b.source]}</small>}
              </li>
            ))}
          </ol>
        </>
      )}
      {pals.length > 0 && (
        <p className="cut-off">
          I keep seeing them with {pals.map((q) => nameOf(q, know.flags)).join(" and with ")} now. Nobody introduced them.
        </p>
      )}
      {id === "cat" && know.flags.has("s-cat") && <Hers know={know} onLead={onLead} />}
      {id === "theresa" && <Pages lines={HERS} flags={know.flags} />}
      {id === "ciri" && (
        <>
          <Pages lines={CIRI} flags={know.flags} />
          {know.flags.has("r6") && (
            <p className="cut-off">
              {know.flags.has("ciri-back")
                ? "She said the sword was only a loan, and that she’d want it back. She came, and she hasn’t asked."
                : "She said the sword was only a loan, and that she’d"}
            </p>
          )}
        </>
      )}
      {fish.length > 0 && (
        <>
          <h3 className="page-head">Caught together: {fish.length} of {FISH.length}</h3>
          <p>{fish.map((i) => FISH[i][1]).join(", ")}.</p>
        </>
      )}
      {sky?.points && (
        <>
          <h3 className="page-head">{sky.name}</h3>
          <Constellation points={sky.points} />
        </>
      )}
      {best !== undefined && comesBack(id) && trusts(id, know.flags) && (
        <p className="fine">
          {{
            cook: `Best evening at the grill: ${best} out of 8.`,
            barista: `He nodded ${best} times out of 8.`,
            courier: `Fastest round: ${best} seconds.`,
            guard: `Rounds together: ${best}.`,
            fisher: `Come and stand here any time. He won’t say so, but he moves his bucket.`,
            photographer: `Best set of pictures: ${best} stars out of 9.`,
          }[id]}{" "}
          We can do it again whenever I like.
        </p>
      )}
    </div>
  );
}

export function Notebook({ town, p, isOpen, isDone, onLead, onFollow, first }) {
  const [id, setId] = useState(first || null);
  const know = town.know();
  const [title, more] = NERVE[nerveOf(know)];
  const met = Object.keys(folk).filter((q) => isMet(q, know.flags));
  if (id)
    return (
      <Page
        id={id} key={id} town={town} know={know} p={p} isOpen={isOpen} isDone={isDone}
        onLead={onLead} onFollow={onFollow}
        onBack={() => {
          play("page");
          setId(null);
        }}
      />
    );
  const locals = met.filter((q) => friends[q]);
  const others = met.filter((q) => !friends[q]);
  const left = Object.keys(friends).length - locals.length;
  const row = (q) => {
    const bond = bondWith(q, know);
    const next = friends[q] && nextStep(q, { ...know, ...p }, { open: isOpen, done: isDone });
    return (
      <li key={q}>
        <button
          type="button"
          onClick={() => {
            play("page");
            setId(q);
          }}
        >
          <img src={town.headOf(q, moodOf(q, know))} alt="" />
          <span>
            <strong>{nameOf(q, know.flags)}</strong>
            {friends[q] ? (
              <>
                <em className="bond">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className={i < bond ? "is-on" : ""} />
                  ))}
                  <span>{LEVELS[bond]}</span>
                </em>
                <small>{next.text}</small>
              </>
            ) : (
              <small>{lives[q].temper}</small>
            )}
          </span>
        </button>
      </li>
    );
  };
  return (
    <div>
      <p className="panel-place">My notebook</p>
      <h2 tabIndex={-1}>{met.length ? "One page each." : "Empty pages, for now."}</h2>
      <p className="panel-task">
        Talking tells me what somebody needs. Helping them, and turning up again
        afterwards, is what makes us friends.
      </p>
      <p className="nerve"><strong>{title}</strong> {more}</p>
      <Unfinished town={town} p={p} onFollow={onFollow} />
      {locals.length > 0 && (
        <>
          <h3 className="page-head">From around here</h3>
          <ul className="leaves">{locals.map(row)}</ul>
        </>
      )}
      {left > 0 && (
        <p className="fine">
          {left} {left === 1 ? "neighbour doesn’t" : "neighbours don’t"} know my name yet.
        </p>
      )}
      {others.length > 0 && (
        <>
          <h3 className="page-head">From somewhere else</h3>
          <ul className="leaves">{others.map(row)}</ul>
        </>
      )}
    </div>
  );
}

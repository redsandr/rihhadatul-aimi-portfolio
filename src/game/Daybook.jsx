import { useRef, useState, useEffect } from "react";
import { bookmark } from "./neighbours.js";
import { daybook, learn } from "./benang.js";

export function Daybook({ town }) {
  const [page, setPage] = useState(null);
  const heading = useRef(null);
  const stories = daybook(town.vars);
  const ribbon = bookmark(stories, town.vars.daybookMark);
  const all = stories.flatMap((s) => s.pages);
  const story = stories.find((s) => s.key === page?.key);
  const index = all.findIndex((p) => p.key === page?.key && p.n === page?.n);
  const pages = page?.all ? all : story?.pages;
  const i = page?.all ? index : page?.n;
  const open = (p, every = false) => {
    const next = learn(town.vars, p.key, p.n, "read");
    if (next !== town.vars.benang) town.set("benang", next);
    const partial = daybook(town.vars).find(s => s.key === p.key)?.unread;
    if (partial || town.vars.daybookMark?.key === p.key)
      town.set("daybookMark", partial ? { key:p.key,n:p.n } : null);
    setPage({ key: p.key, n: p.n, all: every });
    town.on.sound("paper");
  };
  useEffect(() => {
    heading.current?.focus();
  }, [page]);
  return (
    <div className="page">
      <p className="panel-place">The archive · Town daybook</p>
      <h2 tabIndex={-1} ref={heading}>
        {story?.title ?? "What happened in town"}
      </h2>
      {story ? (
        <>
          <p className="panel-place">
            Entry {i + 1} of {pages.length}
          </p>
          <blockquote className="panel-task">{pages[i].note}</blockquote>
          <div className="choices">
            {i > 0 && (
              <button className="choice" onClick={() => open(pages[i - 1], page.all)}>
                Previous entry
              </button>
            )}
            {i + 1 < pages.length && (
              <button className="choice" onClick={() => open(pages[i + 1], page.all)}>
                Next entry
              </button>
            )}
            <button className="choice" onClick={() => setPage(null)}>
              All stories
            </button>
          </div>
        </>
      ) : all.length ? (
        <div className="choices">
          {ribbon && <button className="choice choice-wide" onClick={() => open(ribbon.next)}>
            Continue at the ribbon · {ribbon.title}
          </button>}
          {stories.map((s) => (
            <button
              key={s.key}
              className="choice choice-wide"
              onClick={() => open(s.pages.find((p) => !p.known) ?? s.pages[0])}
            >
              {s.title} · {s.unread ? s.unread + " new" : "Read again"}
            </button>
          ))}
          <button className="choice choice-wide" onClick={() => open(all[0], true)}>
            Read all in order
          </button>
        </div>
      ) : (
        <p className="panel-task">No entries yet. A clean page, all the way down.</p>
      )}
    </div>
  );
}

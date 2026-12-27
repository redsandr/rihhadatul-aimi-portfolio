import { useRef, useState } from "react";
import { hasSpare, putBack, readFile, saveFile } from "./progress.js";

// Where his evening is kept, in plain words, and a way to take it along.
export function SaveBox({ kept, onClose }) {
  const [said, setSaid] = useState("");
  const pick = useRef(null);
  const take = () => {
    const url = URL.createObjectURL(new Blob([saveFile()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "sebas-works-late.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setSaid("Downloaded. Keep it somewhere you’ll find it.");
  };
  const load = async (e) => {
    const [file] = e.target.files;
    e.target.value = "";
    if (file && !readFile(await file.text())) setSaid("That isn’t one of my save files. Nothing was changed.");
  };
  return (
    <section className="save-box" aria-label="Save file">
      <h2>Your save</h2>
      <p>
        {kept
          ? "The game saves by itself, in this browser. It stays here when you close the page. It doesn’t follow you to another browser or phone, and it’s gone if you clear this site’s data."
          : "This browser isn’t letting me save. That can happen in a private window. Download your save before you close the page."}
      </p>
      <div>
        <button type="button" className="btn" onClick={take}>
          Download save
        </button>
        <button type="button" className="btn-dark" onClick={() => pick.current.click()}>
          Load a save file
        </button>
        {hasSpare() && (
          <button type="button" className="btn-dark" onClick={putBack}>
            Go back to the one before
          </button>
        )}
        <button type="button" className="btn-dark" onClick={onClose}>
          Close
        </button>
      </div>
      <input ref={pick} type="file" accept=".json,application/json" onChange={load} hidden />
      <p role="status">{said}</p>
    </section>
  );
}

// Starting over is one press away from Continue. It asks first.
export const AskAgain = ({ onYes, onNo }) => (
  <section className="save-box" aria-label="Start over">
    <h2>Start over?</h2>
    <p>It goes back to the first Tuesday. I’ll keep this one as a spare, under Save file, until you start over again.</p>
    <div>
      <button type="button" className="btn" onClick={onYes}>
        Yes, start over
      </button>
      <button type="button" className="btn-dark" onClick={onNo}>
        Keep this one
      </button>
    </div>
  </section>
);

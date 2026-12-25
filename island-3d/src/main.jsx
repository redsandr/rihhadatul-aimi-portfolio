import { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { caseSlugs } from "./content.js";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "./style.css";

const Game = lazy(() => import("./Game.jsx"));
const Read = lazy(() => import("./Read.jsx"));

// Section links from the previous version of the site.
const oldSections = {
  "#work": "ledger",
  "#research": "cognifi",
  "#worlds": "gallery",
  "#about": "jobs",
  "#cv": "cv",
  "#contact": "contact",
};
function route() {
  const { hash } = window.location;
  if (oldSections[hash]) return { page: "read", section: oldSections[hash] };
  if (hash.startsWith("#/case/"))
    return { page: "read", section: caseSlugs[hash.slice(7)] };
  if (hash.startsWith("#/read"))
    return { page: "read", section: hash.slice(7) || null };
  return { page: "game" };
}
function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

function App() {
  const [place, setPlace] = useState(route);
  const [noGame, setNoGame] = useState(() => !hasWebGL());
  useEffect(() => {
    const change = () => setPlace(route());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <Suspense fallback={<p className="loading">Loading</p>}>
      {place.page === "read" || noGame ? (
        <Read section={place.section} noGame={noGame} />
      ) : (
        <Game
          onRead={() => (window.location.hash = "/read")}
          onFail={() => setNoGame(true)}
        />
      )}
    </Suspense>
  );
}

createRoot(document.getElementById("root")).render(<App />);

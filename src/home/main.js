import "@fontsource/jersey-20/latin.css";
import "./style.css";
import { Town } from "../game/town/Town.js";
import { kota } from "../game/town/kota.js";

// The right half is the real game, running in its title mode.
const stage = document.querySelector(".stage");
document.fonts
  .load('20px "Jersey 20"')
  .catch(() => {})
  .then(kota)
  .then(() => {
    const quiet = () => {};
    new Town(stage.querySelector("canvas"), {
      media: (file) => `media/${file}`,
      bubbles: stage.querySelector(".bubbles"),
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      on: {
        ready: () => stage.classList.add("is-ready"),
        near: quiet,
        arrive: quiet,
        sound: quiet,
        engine: quiet,
        ride: quiet,
        receipt: quiet,
      },
    });
  })
  .catch((error) => console.error(error));

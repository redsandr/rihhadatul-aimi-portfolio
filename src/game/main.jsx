import { createRoot } from "react-dom/client";
import "@fontsource/jersey-20/latin.css";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./style.css";
import Game from "./Game.jsx";

createRoot(document.getElementById("root")).render(<Game />);

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Three pages: the choice (/), the website (/web/) and the game (/game/).
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rollupOptions: {
      input: {
        home: "index.html",
        web: "web/index.html",
        game: "game/index.html",
      },
    },
  },
});

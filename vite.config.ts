import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves the project from /<repo>/, whatever the repository is called.
  base: process.env.GITHUB_ACTIONS ? `/${(process.env.GITHUB_REPOSITORY ?? "/great-egg-drop").split("/")[1]}/` : "/",
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2600,
    rollupOptions: {
      output: {
        manualChunks: {
          playcanvas: ["playcanvas"],
          rapier: ["@dimforge/rapier3d-deterministic-compat"],
        },
      },
    },
  },
});

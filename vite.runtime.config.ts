import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { localIconPlugin } from "./scripts/local-icon-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const storyFiles = ["work.json", "blank-work.json", "test-work.json"];

export default defineConfig(({ command }) => {
  // Keep a deployed player and its story on the same version, even when an
  // older service worker or browser cache still has the unversioned JSON.
  const stories = command === "build"
    ? storyFiles.map((file) => {
        const source = readFileSync("public/" + file);
        const hash = createHash("sha256").update(source).digest("hex").slice(0, 16);
        return { file, source, fileName: file.replace(".json", `-${hash}.json`) };
      })
    : [];

  return {
    base:
      process.env.GITHUB_ACTIONS === "true" && process.env.GITHUB_REPOSITORY
        ? `/${process.env.GITHUB_REPOSITORY.split("/")[1]}/`
        : "./",
    optimizeDeps: { entries: ["index.html"] },
    define: {
      __STORY_ASSETS__: JSON.stringify(
        Object.fromEntries(stories.map(({ file, fileName }) => [file, fileName])),
      ),
    },
    plugins: [
      localIconPlugin(command),
      react(),
      {
        name: "foundphone-story-assets",
        generateBundle() {
          for (const { fileName, source } of stories)
            this.emitFile({ type: "asset", fileName, source });
        },
      },
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: "捡手机",
          short_name: "捡手机",
          display: "standalone",
          background_color: "#000000",
          theme_color: "#000000",
          icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml" }],
        },
        workbox: {
          clientsClaim: true,
          globPatterns: ["**/*.{js,css,html,svg,json,txt,png,jpg}"],
          globIgnores: storyFiles,
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        },
      }),
    ],
  };
});

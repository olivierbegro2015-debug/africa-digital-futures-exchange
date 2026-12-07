// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";
import path from "node:path";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [{ name: "server-env", config: (_config, { mode }) => {
    // The shared config keeps its VITE_ injection; secrets remain server-only.
    Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  } }, VitePWA({
    strategies: "generateSW",
    filename: "sw.js",
    outDir: "dist/client",
    registerType: "autoUpdate",
    injectRegister: null,
    devOptions: { enabled: false },
    manifest: false,
    includeAssets: ["favicon.ico", "icons/*.png", "manifest.webmanifest", "tutorials/*.vtt"],
    workbox: {
      navigateFallback: null,
      globPatterns: ["**/*.{js,css,png,ico,webmanifest,vtt}"],
      maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      cleanupOutdatedCaches: true,
      runtimeCaching: [
        {
          urlPattern: ({ url, request }) => request.mode === "navigate" && url.origin === self.location.origin && url.search === "" && /^(?:\/|\/(?:tarifs|tutoriels|parcours|services|pays)\/?|\/pays\/[a-z]{2})$/.test(url.pathname),
          handler: "NetworkFirst",
          options: { networkTimeoutSeconds: 3, cacheableResponse: { statuses: [200] } },
        },
        {
          urlPattern: ({ url }) => url.origin === self.location.origin && /^\/assets\/.+[-.][a-zA-Z0-9_-]{8,}\.(?:js|css|png)$/.test(url.pathname),
          handler: "CacheFirst",
          options: { cacheName: "edfe-hashed-assets", cacheableResponse: { statuses: [200] } },
        },
      ],
    },
  })],
  vite: { resolve: { alias: [
    { find: "entities/lib/decode.js", replacement: path.resolve(process.cwd(), "node_modules/entities/lib/decode.js") },
    { find: "entities/lib/encode.js", replacement: path.resolve(process.cwd(), "node_modules/entities/lib/encode.js") },
    { find: /^entities$/, replacement: path.resolve(process.cwd(), "node_modules/entities") },
  ] } },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

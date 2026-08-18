import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon-192.svg", "icons/icon-512.svg"],
      manifest: {
        name: "Faralink - Smart Farming Transition",
        short_name: "Faralink",
        description:
          "Real-time field monitoring and AI-driven mitigation for smart farming transitions.",
        theme_color: "#10231A",
        background_color: "#10231A",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          { src: "icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
          { src: "icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
          { src: "icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
        ],
      },
      workbox: {
        // Cache app shell + API GET responses so field data is viewable offline.
        runtimeCaching: [
          {
            urlPattern: /\/api\/(gateways|areas).*$/,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "faralink-api-cache", expiration: { maxEntries: 100 } },
          },
          {
            urlPattern: /\/api\/.*\/telemetry.*$/,
            handler: "NetworkFirst",
            options: {
              cacheName: "faralink-telemetry-cache",
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 200 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});

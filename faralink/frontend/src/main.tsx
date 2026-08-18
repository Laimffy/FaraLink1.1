import React from "react";
import ReactDOM from "react-dom/client";
import { AppProvider } from "@/context/AppContext";
import App from "@/App";
import "@/index.css";

// vite-plugin-pwa (registerType: "autoUpdate", injectRegister: "auto" by default)
// injects the service worker registration automatically at build time — no manual
// navigator.serviceWorker.register() call needed here.

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);

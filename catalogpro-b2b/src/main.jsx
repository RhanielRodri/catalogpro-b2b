import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { I18nProvider } from "./i18n/I18nContext.jsx";
import brand from "./config/brand.js";
import "./styles.css";

const root = document.documentElement;
root.style.setProperty("--color-navy", brand.colors.navy);
root.style.setProperty("--color-slate", brand.colors.slate);
root.style.setProperty("--color-blue", brand.colors.accent);
root.style.setProperty("--color-blue-strong", brand.colors.accentStrong);
root.style.setProperty("--color-green", brand.colors.success);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>
);

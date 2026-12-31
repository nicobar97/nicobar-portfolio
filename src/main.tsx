import { inject } from "@vercel/analytics";
import { BrowserRouter } from "react-router-dom";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./desktop/App";
import "./styles/landscape.css";
import "./styles/window-controls.css";
import "./styles/mobile-desktop.css";

inject();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

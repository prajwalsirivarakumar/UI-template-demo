import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DemoUiApp } from "./DemoUiApp";
import "./styles/demoUi.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DemoUiApp />
  </StrictMode>,
);


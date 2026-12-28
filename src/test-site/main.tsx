import "@fontsource-variable/geist";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { TestSite } from "./TestSite";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename="/test-site">
      <TestSite />
    </BrowserRouter>
  </StrictMode>,
);

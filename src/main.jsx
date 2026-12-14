/** Browser bootstrap. Demo sessions are isolated from authenticated workspace admission. */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import PresentationRoot from "./components/app/PresentationRoot.jsx";
import WorkspaceAdmission from "./components/app/WorkspaceAdmission.jsx";
import {deploymentMode} from "./utils/deploymentMode.js";
import { registerServiceWorker } from "./utils/registerServiceWorker.js";
import "./styles.css";
// Contiguous legacy sections precede workspace/member/play overrides.
import "./styles/legacy-workflow.css";
import "./styles/legacy-access.css";
// Cascade order is intentional: base rules, workspace layout, illustrated UI, then play-specific overrides.
import "./styles/workspace.css";
import "./styles/member-experience.css";
import "./styles/play-worlds.css";

// Admission must succeed before the authenticated App is mounted; demo has no backend.
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {deploymentMode==="demo"?<PresentationRoot/>:<WorkspaceAdmission renderWorkspace={(session,membership)=><App initialSession={session} workspaceMembership={membership}/>}/>}
  </React.StrictMode>
);

registerServiceWorker();

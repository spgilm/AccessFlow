/**
 * Source file for AccessFlow. Provides part of the app's student, staff, data, service, or utility layer.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import PresentationRoot from "./components/app/PresentationRoot.jsx";
import WorkspaceAdmission from "./components/app/WorkspaceAdmission.jsx";
import {deploymentMode} from "./utils/deploymentMode.js";
import { registerServiceWorker } from "./utils/registerServiceWorker.js";
import "./styles.css";
import "./styles/workspace.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {deploymentMode==="demo"?<PresentationRoot/>:<WorkspaceAdmission renderWorkspace={(session,membership)=><App initialSession={session} workspaceMembership={membership}/>}/>}
  </React.StrictMode>
);

registerServiceWorker();

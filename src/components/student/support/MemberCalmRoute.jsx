/** Calm route presentation extracted from Member Mode. The parent owns navigation,
 * profile identity and event callbacks; visibility and disclosure rules remain unchanged.
 */
import ToolGroup from "../../shared/ToolGroup.jsx";
import StudentPainBodyPanel from "../communication/StudentPainBodyPanel.jsx";
import StudentSensoryPanel from "../communication/StudentSensoryPanel.jsx";
import StudentRegulationPathway from "./StudentRegulationPathway.jsx";
import StudentWaitingSupport from "./StudentWaitingSupport.jsx";
import StudentCalmScreenPanel from "./StudentCalmScreenPanel.jsx";
import StudentCommunicationRepairPanel from "./StudentCommunicationRepairPanel.jsx";
import StudentSwitchScannerPanel from "./StudentSwitchScannerPanel.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";

/** Render the configured, voluntary calm and communication tools for one member. */
export default function MemberCalmRoute({profileId,displaySettings,aboutMeProfile,communicationSupportSettings,onSupportRequest,onAccessPreferenceChange,hasCommunicationTools,hasAlternativeAccessTools,studentPanelLayout,suspended=false}){
 return (
 <section className="student-tab-screen student-relax-screen" aria-labelledby="student-relax-heading">
          <div className="focus-header compact-focus-header">
            <p className="eyebrow">Calm</p>
            <h2 id="student-relax-heading">Feel comfortable</h2>
            <p>Choose something that helps you feel comfortable.</p>
          </div>

          {displaySettings?.showCalmScreenPanel !== false ? (
            <StudentCalmScreenPanel aboutMeProfile={aboutMeProfile} onSupportRequest={onSupportRequest} displaySettings={displaySettings}/>
          ) : null}

          {hasCommunicationTools ? (
            <ToolGroup
              title="Body, sensory, and waiting"
              illustration={shouldShowVisuals(displaySettings)?"calm":null}
              description="Pain/body, sensory, feelings, and waiting support"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showPainBodyPanel !== false ? (
                <StudentPainBodyPanel
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showSensoryPanel !== false ? (
                <StudentSensoryPanel
                  displaySettings={displaySettings}
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showRegulationPathway !== false ? (
                <StudentRegulationPathway
                  key={profileId}
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showWaitingSupport !== false ? (
                <StudentWaitingSupport
                  suspended={suspended}
                  displaySettings={displaySettings}
                  key={profileId}
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : null}

          {hasAlternativeAccessTools ? (
            <ToolGroup
              title="More ways to communicate"
              illustration={shouldShowVisuals(displaySettings)?"say":null}
              description="Repair messages and switch scanning"
              defaultOpen={studentPanelLayout === "open" || displaySettings?.reducedChoiceMode === true}
            >


              {displaySettings?.showCommunicationRepairPanel !== false ? (
                <StudentCommunicationRepairPanel onSupportRequest={onSupportRequest} displaySettings={displaySettings} onAccessPreferenceChange={onAccessPreferenceChange} />
              ) : null}

              {displaySettings?.showSwitchScannerPanel !== false ? (
                <StudentSwitchScannerPanel key={profileId} onSupportRequest={onSupportRequest} suspended={suspended} reduceMotion={Boolean(displaySettings?.reduceMotion)} displaySettings={displaySettings} onAccessPreferenceChange={onAccessPreferenceChange} />
              ) : null}
            </ToolGroup>
          ) : null}
        </section>
 );
}

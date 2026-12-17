/** Dedicated member preferences screen. Only validated display preferences are
 * writable here. Staff configuration and demo scenarios are separate actions. */
import {memberAccessPreferences} from "../../utils/memberAccessPreferences.js";
import PreferencePreview from "../shared/PreferencePreview.jsx";
import PrototypeSafetyFooter from "../app/PrototypeSafetyFooter.jsx";

export default function MemberSettings({displaySettings,onAccessPreferenceChange,onBack,
  hideStaffAccess,onOpenStaffMode,presentationControl,staffAccessControl}) {
  const access=memberAccessPreferences(displaySettings);
  const options=[
    ["memberLargeText","Larger text",displaySettings?.memberLargeText===true],
    ["memberSpaciousLayout","More space between controls",displaySettings?.memberSpaciousLayout===true],
    ["singleStepByDefault","Show one step at a time",displaySettings?.singleStepByDefault===true],
    ["showSpokenStepInstructions","Offer read step button",displaySettings?.showSpokenStepInstructions===true],
    ["easyReadCommunication","Simpler communication wording",access.easyReadCommunication],
    ["switchManualOnly","Manual switch scanning",access.switchManualOnly],
  ];
  return <section className="panel af-member-settings-page" aria-labelledby="af-member-settings-heading">
    <div className="af-page-heading">
      <h2 id="af-member-settings-heading" tabIndex={-1}>My settings</h2>
      <button type="button" className="secondary-button" onClick={onBack}>Back to my activity</button>
    </div>
    <p>Choose what works for you. Your current activity stays open.</p>
    <section className="af-settings-group" aria-label="My display and access preferences">
      <h3>Pictures, words and access</h3>
      <p>Change these preferences for your own space. Light, dark and read aloud are at the top.</p>
      <div className="af-settings-options">
        {options.map(([key,label,enabled])=><button key={key} type="button" aria-pressed={enabled}
          onClick={()=>onAccessPreferenceChange(key,!enabled)}>
          <strong>{label}</strong><span>{enabled?"On":"Off"}</span>
        </button>)}
      </div>
      <PreferencePreview displaySettings={displaySettings}/>
      <p>Other individualized communication and switch choices are available in your enabled tools.</p>
    </section>
    {!hideStaffAccess?<section className="af-settings-group" aria-label="Staff workspace">
      <h3>Staff workspace</h3>
      <p>For staff configuration and documentation.</p>
      <div className="combined-toggle" role="group" aria-label="Workspace mode">
        <button type="button" onClick={onOpenStaffMode}>Staff Mode</button>
      </div>
      {staffAccessControl}
    </section>:null}
    {presentationControl?<section className="af-settings-group af-member-demo-settings" aria-label="Guided demonstrations">
      {presentationControl}
    </section>:null}
    <PrototypeSafetyFooter mode="student"/>
  </section>;
}

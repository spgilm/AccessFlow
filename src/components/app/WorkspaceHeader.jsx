/** Shared application heading. Member mode uses decorative scenery and a native
 * settings page; staff mode retains the supplied mode controls. No local state
 * or authentication decisions. The caller provides the selected display name.
 */
export default function WorkspaceHeader({mode,selectedProfile,modeControls,
  settingsOpen,onOpenSettings,displaySettings,onAccessPreferenceChange,
  theme,onThemeChange,textToSpeechEnabled,onTextToSpeechChange,textToSpeechAvailable}){
  const largeText=displaySettings?.memberLargeText===true;
  const dark=theme==="dark";
  return (
    <header className="app-header">{mode==="student"?<svg className="af-member-landscape" aria-hidden="true" viewBox="0 0 640 140" preserveAspectRatio="xMidYMax slice"><circle cx="320" cy="118" r="49" fill="#FFD86B"/><g fill="#F8FDFF" opacity=".88"><ellipse cx="115" cy="28" rx="47" ry="15"/><ellipse cx="95" cy="19" rx="24" ry="18"/><ellipse cx="490" cy="35" rx="48" ry="13"/><ellipse cx="470" cy="25" rx="25" ry="19"/></g><path d="M0 113Q105 68 214 117Q320 83 432 112Q530 70 640 112V140H0Z" fill="#AADF93"/><path d="M0 130Q105 96 205 128Q315 109 425 133Q535 102 640 123V140H0Z" fill="#73B987"/></svg>:null}
        <div>
          {mode==="staff"?<p className="app-kicker">Independence & support</p>:null}
          <h1>AccessFlow</h1>
          {mode==="staff"?<p className="app-description">Daily support, documentation and member management.</p>:<span className="af-member-mode-pill">My space</span>}
        </div>

        {mode==="staff"?modeControls:null}
        {mode==="student"?<div className="af-member-identity"><span className="af-member-name">{selectedProfile?.name??"My space"}</span><button type="button" id="af-member-settings-button" className="af-member-settings-link" aria-label="Member display and mode settings" aria-pressed={settingsOpen} onClick={onOpenSettings}><span aria-hidden="true">⚙</span><span>Settings</span></button></div>:null}
        {mode==="student"?<div className="af-member-quick-display" role="group" aria-label="Quick display controls">
          <button type="button" aria-label="Larger text" aria-pressed={largeText} onClick={()=>onAccessPreferenceChange("memberLargeText",!largeText)}><span aria-hidden="true">Aa</span> {largeText?"Larger text on":"Larger text"}</button>
          <button type="button" className="theme-segment-button" aria-pressed={dark} aria-label={dark?"Switch to light mode":"Switch to dark mode"} onClick={()=>onThemeChange(dark?"light":"dark")}><span aria-hidden="true">{dark?"🌙":"☀️"}</span> {dark?"Dark":"Light"}</button>
          <button type="button" aria-pressed={textToSpeechEnabled} aria-label={textToSpeechEnabled?"Turn read aloud off":"Turn read aloud on"} disabled={!textToSpeechAvailable} onClick={()=>onTextToSpeechChange(!textToSpeechEnabled)}><span aria-hidden="true">{textToSpeechEnabled?"🔊":"🔇"}</span> {textToSpeechEnabled?"Read aloud on":"Read aloud off"}</button>
        </div>:null}
      </header>
  );
}

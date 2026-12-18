/** Shared application heading. Member mode uses decorative scenery and a native
 * settings anchor; staff mode retains the supplied mode controls. No local state
 * or authentication decisions. The caller provides the selected display name.
 */
export default function WorkspaceHeader({mode,selectedProfile,modeControls}){
  return (
    <header className="app-header">{mode==="student"?<svg className="af-member-landscape" aria-hidden="true" viewBox="0 0 640 140" preserveAspectRatio="xMidYMax slice">
        {/* Small fixed stars: invisible by day, shown by the dark theme instead of just dimming the whole daytime scene. */}
        <g className="af-landscape-stars" fill="#fff">{[[60,18,1.6],[150,45,1.3],[230,15,1.8],[300,35,1.3],[370,20,1.5],[430,48,1.3],[500,16,1.7],[560,40,1.4],[600,22,1.6],[40,55,1.2]].map(([x,y,r])=><circle key={x+":"+y} cx={x} cy={y} r={r}/>)}</g>
        <circle className="af-landscape-sun" cx="320" cy="118" r="49" fill="#FFD86B"/>
        <g className="af-landscape-clouds" fill="#F8FDFF" opacity=".88"><ellipse cx="115" cy="28" rx="47" ry="15"/><ellipse cx="95" cy="19" rx="24" ry="18"/><ellipse cx="490" cy="35" rx="48" ry="13"/><ellipse cx="470" cy="25" rx="25" ry="19"/></g>
        <path className="af-landscape-hill-back" d="M0 113Q105 68 214 117Q320 83 432 112Q530 70 640 112V140H0Z" fill="#AADF93"/>
        <path className="af-landscape-hill-front" d="M0 130Q105 96 205 128Q315 109 425 133Q535 102 640 123V140H0Z" fill="#73B987"/>
      </svg>:null}
        <div>
          {mode==="staff"?<p className="app-kicker">Independence & support</p>:null}
          <h1>AccessFlow</h1>
          {mode==="staff"?<p className="app-description">Daily support, documentation and member management.</p>:<span className="af-member-mode-pill">My space</span>}
        </div>

        {mode==="staff"?modeControls:null}
        {mode==="student"?<div className="af-member-identity"><span className="af-member-name">{selectedProfile?.name??"My space"}</span><a className="af-member-settings-link" href="#af-member-display-controls" aria-label="Member display and mode settings"><span aria-hidden="true">⚙</span><span>Settings</span></a></div>:null}
      </header>
  );
}

/** Staff route selector. Navigation preferences affect presentation only, not authenticated authorization; native controls convey selected routes. */
import { staffNavigation } from "../../data/workspaceNavigation.js";
import MemberIllustration from "../student/MemberIllustration.jsx";
import {staffRouteArt} from "../../utils/sitewideArt.js";

// Both layouts use the same route definitions and selected member. CSS hides
// the inactive layout from display and keyboard navigation.
export default function StaffNavigation({
  profiles, selectedProfileId, onSelectProfile, active, onNavigate,
}) {
  return (
    <aside className="af-staff-sidebar" aria-label="Staff workspace navigation">
      <label className="af-member-picker">
        {active==="bedchecks"?"Member for other documentation":"Working with"}
        <select
          value={selectedProfileId ?? ""}
          onChange={event => onSelectProfile(event.target.value)}
          disabled={!profiles.length}
        >
          {!profiles.length ? <option value="">No member selected</option> : null}
          {profiles.map(profile => (
            <option key={profile.id} value={profile.id}>{profile.name}</option>
          ))}
        </select>
      </label>
      {active==="bedchecks"?<p className="af-staff-scope">Bed checks cover the selected unit, not just this member.</p>:null}
      <label className="af-compact-navigation">
        Workspace page
        <select value={active} onChange={event => onNavigate(event.target.value)}>
          {staffNavigation.map(group => (
            <optgroup key={group.label} label={group.label}>
              {group.items.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <nav className="af-staff-nav" aria-label="Staff tools">
        {staffNavigation.map(group => (
          <div className="af-nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map(([id, label]) => (
              <button
                type="button"
                key={id}
                className={active === id ? "is-active" : ""}
                aria-current={active === id ? "page" : undefined}
                onClick={() => onNavigate(id)}
              >
                <MemberIllustration name={staffRouteArt(id)}/><span>{label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

import {staffNavigation} from "../../data/workspaceNavigation.js";
export default function StaffNavigation({profiles,selectedProfileId,onSelectProfile,active,onNavigate}){
 return <aside className="af-staff-sidebar" aria-label="Staff workspace navigation">
 <label className="af-member-picker">Working with <select value={selectedProfileId??""} onChange={e=>onSelectProfile(e.target.value)} disabled={!profiles.length}>{!profiles.length?<option value="">No member selected</option>:null}{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <nav className="af-staff-nav" aria-label="Staff tools">{staffNavigation.map(group=><div className="af-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(([id,label])=><button type="button" key={id} className={active===id?"is-active":""} aria-current={active===id?"page":undefined} onClick={()=>onNavigate(id)}>{label}</button>)}</div>)}</nav>
 </aside>;
}

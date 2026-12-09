// Group routes by the work a staff member is trying to accomplish.
export const staffNavigation=[
 {label:"Daily work",items:[["dashboard","Overview"],["assignments","Staff assignments"],["schedule","Schedule"]]},
 {label:"Residential documentation",items:[["bedchecks","Unit bed checks"],["care","Residential care"],["forms","Forms & tracking"],["notes","Daily notes"],["reports","Reports"]]},
 {label:"Manage",items:[["students","Members"],["choices","Activities & AAC"],["setup","Guided setup"],["save","Settings & data"]]},
 {label:"Support",items:[["training","Training & assessments"],["faq","Help & FAQ"]]}
];
export const staffRouteIds=staffNavigation.flatMap(group=>group.items.map(([id])=>id));

// Landing preferences are navigation conveniences, never permissions.
export const staffLandingRoles = [["admin","Administrator"],["directSupport","Direct support"],["teacherSpecialist","Teacher / specialist"],["caregiver","Caregiver"]];
export const defaultStaffLanding = Object.freeze({admin:"dashboard",directSupport:"dashboard",teacherSpecialist:"schedule",caregiver:"dashboard"});
export function resolveStaffLanding(preferences,role){
 const chosen=preferences?.[role];
 return staffRouteIds.includes(chosen)?chosen:defaultStaffLanding[role]??"dashboard";
}
// Supplemental routes do not alter existing primary navigation presets.
export function resolveMemberRoute(route,tabs,enabled){
 if(route==="faq"||(route==="care"&&enabled))return route;
 return tabs.some(t=>t.id===route)?route:(tabs[0]?.id??"schedule");
}

export const quickActionOptions=staffNavigation.flatMap(g=>g.items).filter(([id])=>id!=="dashboard");
export const defaultQuickActions=["care","notes","forms"];
export function resolveQuickActions(preferences,role){
  const stored=preferences&&Object.hasOwn(preferences,role)?preferences[role]:defaultQuickActions;
  return [...new Set(Array.isArray(stored)?stored:defaultQuickActions)].filter(id=>quickActionOptions.some(([key])=>key===id)).slice(0,4);
}

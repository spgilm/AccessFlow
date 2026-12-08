// Group routes by the work a staff member is trying to accomplish.
export const staffNavigation=[
 {label:"Daily work",items:[["dashboard","Overview"],["schedule","Schedule"],["care","Residential care"],["notes","Daily notes"],["forms","Forms & tracking"],["reports","Reports"]]},
 {label:"Manage",items:[["students","Members"],["choices","Activities & AAC"],["setup","Guided setup"],["save","Settings & data"]]},
 {label:"Support",items:[["training","Training & assessments"],["faq","Help & FAQ"]]}
];
export const staffRouteIds=staffNavigation.flatMap(group=>group.items.map(([id])=>id));
// Supplemental routes do not alter existing primary navigation presets.
export function resolveMemberRoute(route,tabs,enabled){
 if(route==="faq"||(route==="care"&&enabled))return route;
 return tabs.some(t=>t.id===route)?route:(tabs[0]?.id??"schedule");
}

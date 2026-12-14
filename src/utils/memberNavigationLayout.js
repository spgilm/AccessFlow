/** Presentation only: preserve configured route order within groups and never invent a route. */
const primaryIds=new Set(["schedule","board","help","relax"]);
export function memberNavigationGroups(tabs){
 const rows=Array.isArray(tabs)?tabs:[];
 const primary=rows.filter(t=>primaryIds.has(t.id));
 const secondary=rows.filter(t=>!primaryIds.has(t.id));
 return primary.length?{primary,secondary}:{primary:secondary,secondary:[]};
}
export function memberMoreOpen(compact,expanded,secondary,activeTab){
 return !compact||expanded||secondary.some(t=>t.id===activeTab);
}

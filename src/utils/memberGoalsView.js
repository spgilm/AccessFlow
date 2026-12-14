/** Member-facing read-only goal labels. No staff notes, scoring or completion claims. */
export function memberGoalLabels(goals){
 return (Array.isArray(goals)?goals:[]).filter(g=>g&&g.isActive!==false&&typeof g.title==="string"&&g.title.trim()).map(g=>({id:g.id,title:g.title.trim()}));
}

/** Fictional editable documentation starters, not published schemas or clinical protocols.
 * A staff author explicitly copies and publishes a profile-local version.
 */
const definitions=[
 ["pain-discomfort","Pain / discomfort observation","Describe reported words, communication or directly observed signs","Describe location or context, if known"],
 ["seizure-event","Seizure-event observation","Describe what was reported or observed; do not infer event type","Describe timing or duration if known"],
 ["swallowing-support","Swallowing / meal support observation","Describe the reported or observed meal context","Describe support actually provided, if known"],
 ["mobility-positioning","Mobility / positioning observation","Describe the activity, position or movement","Describe assistance actually provided, if known"],
 ["hygiene","Hygiene support observation","Describe the routine or support requested","Describe assistance or preferences, if known"],
 ["skin-observation","Skin observation","Describe visible or reported changes in ordinary language","Describe location or context, if known"],
];
/** Return fresh editable templates in declared scope order; no defaults imply a finding. */
export function descriptiveObservationStarters(){
 return definitions.map(([kind,title,detail,context])=>({kind,title,questions:[
  {id:"observation-status",label:"Information available",type:"choice",required:true,options:[
   {value:"described",label:"Information reported or observed",questions:[{id:"description",label:detail,type:"text",required:true},{id:"context",label:context,type:"text"}]},
   {value:"unknown",label:"Unknown / not established"},
   {value:"declined",label:"Member declined to share"},
   {value:"not-observed",label:"Not observed during this period"}
  ]},
  {id:"additional-context",label:"Additional factual context (optional)",type:"text"}
 ]}));
}
/** Copy a starter under a fresh profile-local identity; author chooses publication explicitly. */
export function copyDescriptiveStarter(kind,id){
 const starter=descriptiveObservationStarters().find(row=>row.kind===kind);
 if(!starter)return null;
 return {id,version:1,title:starter.title,questions:starter.questions};
}

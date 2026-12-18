/** Pure visibility predicate for presentation effects. No persistent state. */
export function isPresentationHidden(element){
 if(!element)return false;
 if(element.ownerDocument?.visibilityState==="hidden")return true;
 for(let parent=element.parentElement;parent;parent=parent.parentElement){
  if(parent.hidden||parent.inert||(parent.tagName==="DETAILS"&&!parent.open))return true;
 }
 return false;
}


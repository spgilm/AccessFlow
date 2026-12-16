/** Build the existing explicit support-request payload for a selected communication item.
 * Pure formatting only; never records an event, implies consent or changes an activity.
 * Callers own the fixed event vocabulary and provide a configured labeled item.
 * @param {string} type Existing support event category.
 * @param {string} prefix Existing human-readable label prefix.
 * @param {{label:string}} item Explicitly chosen item.
 * @returns {{type:string,label:string,activityId:null,activityLabel:null}}
 */
export function supportChoiceEvent(type,prefix,item){
 return {type,label:`${prefix}: ${item.label}`,activityId:null,activityLabel:null};
}

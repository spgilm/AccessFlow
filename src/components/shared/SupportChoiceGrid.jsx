/** Shared native-button grid for explicit member communication choices.
 * Retains each caller's CSS classes, item order and event label prefix.
 * No selection, speech or recording is initiated by mounting this component.
 */
import IconSymbol from "./IconSymbol.jsx";
import {supportChoiceEvent} from "../../utils/supportChoiceEvent.js";

/** @param {object} props Items, event vocabulary, optional callback and presentation classes. */
export default function SupportChoiceGrid({
 items,eventType,labelPrefix,onSupportRequest,className="support-choice-grid",
 buttonClassName="support-choice-button",explicitLabel=true
}){
 return (
  <div className={className}>
   {items.map(item=>(
    <button key={item.id} type="button" className={buttonClassName}
     aria-label={explicitLabel?item.label:undefined}
     onClick={()=>onSupportRequest?.(supportChoiceEvent(eventType,labelPrefix,item))}>
     <IconSymbol item={item} />
     <strong>{item.label}</strong>
    </button>
   ))}
  </div>
 );
}

/** Shared responsive icon chooser. Native modal provides top-layer placement,
 * keyboard focus containment and Escape handling without ancestor clipping. */
import {useEffect,useId,useRef,useState} from "react";
import {createEmojiVisual} from "../../services/imageProvider.js";
import VisualSupport from "./VisualSupport.jsx";

const emojiChoices = [
  "⭐", "✅", "🎒", "🪥", "🧼", "👕", "🍎", "🍊", "🥪", "🍽️",
  "📚", "✏️", "🎨", "🎵", "🧩", "🏃", "🧘", "🗣️", "👂", "👀",
  "🚽", "🛏️", "🚌", "🏠", "🏫", "💧", "🧃", "🧹", "🧸", "🎮",
  "🐶", "🐱", "🌳", "☀️", "🌙", "❤️", "👍", "👋", "➡️", "🔔",
];

export default function EmojiPickerButton({visual,displayVisual,label,className="",fallback="⭐",onChange,disabled=false,renderVisual}){
  const [isOpen,setIsOpen]=useState(false);
  const [customEmoji,setCustomEmoji]=useState("");
  const pickerId=useId(),dialogRef=useRef(null),triggerRef=useRef(null);
  const chosenEmoji=typeof visual==="string"?visual:visual?.type==="emoji"||!visual?.type?visual?.value??visual?.emoji:null;
  // Preserve the type and alt text of uploaded images and curated SVG icons.
  const shownVisual=displayVisual??visual??fallback;
  useEffect(()=>{
    if(isOpen&&!dialogRef.current?.open)dialogRef.current?.showModal();
  },[isOpen]);

  function closePicker(){
    dialogRef.current?.close();
    setIsOpen(false);setCustomEmoji("");
    triggerRef.current?.focus();
  }
  function chooseEmoji(emoji){
    const value=String(emoji??"").trim();
    if(!value||!onChange)return;
    onChange(createEmojiVisual(value,label+" visual"));
    closePicker();
  }
  return <span className={"emoji-picker-shell "+className}>
    <button ref={triggerRef} type="button" className="emoji-picker-trigger"
      onClick={()=>setIsOpen(true)} aria-label={"Change icon for "+label}
      aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen?pickerId:undefined} disabled={disabled||!onChange}>
      {renderVisual?renderVisual(shownVisual):<VisualSupport visual={shownVisual} className="emoji-picker-visual" fallback={fallback}/>}
    </button>
    {isOpen?<dialog ref={dialogRef} className="emoji-picker-popover" id={pickerId}
      aria-labelledby={pickerId+"-title"} onCancel={event=>{event.preventDefault();closePicker();}}>
      <header className="emoji-picker-header">
        <div><h2 id={pickerId+"-title"} className="emoji-picker-title">Choose icon</h2><p>{label}</p></div>
        <button type="button" className="secondary-button emoji-picker-close" onClick={closePicker}>Close</button>
      </header>
      <div className="emoji-picker-grid">
        {emojiChoices.map(emoji=><button key={emoji} type="button" className={emoji===chosenEmoji?"is-selected":""}
          onClick={()=>chooseEmoji(emoji)} aria-pressed={emoji===chosenEmoji} aria-label={"Use "+emoji+" icon"}>{emoji}</button>)}
      </div>
      <div className="emoji-custom-label">
        <label htmlFor={pickerId+"-custom"}>Type emoji</label>
        <div className="emoji-custom-row">
          <input id={pickerId+"-custom"} type="text" value={customEmoji} maxLength={32} inputMode="text" placeholder="🙂" onChange={event=>setCustomEmoji(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"){event.preventDefault();chooseEmoji(customEmoji);}}}/>
          <button type="button" disabled={!customEmoji.trim()} onClick={()=>chooseEmoji(customEmoji)}>Use</button>
        </div>
      </div>
    </dialog>:null}
  </span>;
}

/** Scene matching uses exact normalized labels and respects personalized images. */
/** Local optional scene illustrations; never replace a personalized photo. */
export function memberSceneKind(label,visual){
 // Exact stock book cues can use the matching scene. All explicit
 // non-stock choices (including uploaded photos and other curated icons) win.
 const emoji=typeof visual==="string"?visual:visual?.type==="emoji"?visual.value:null;
 const stock=visual==null||["📚","📖","📘"].includes(emoji)||(visual?.type==="fontawesome"&&visual.value==="book");
 if(!stock)return null;
 const name=typeof label==="string"?label.trim().toLowerCase():"";
 if(name==="library visit")return "library";
 if(name==="choose a book")return "chooseBook";
 return null;
}

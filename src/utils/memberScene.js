/** Scene matching uses exact normalized labels and respects personalized images. */
/** Local optional scene illustrations; never replace a personalized photo. */
export function memberSceneKind(label,visual){
 if(visual?.type==="image")return null;
 const name=typeof label==="string"?label.trim().toLowerCase():"";
 if(name==="library visit")return "library";
 if(name==="choose a book")return "chooseBook";
 return null;
}

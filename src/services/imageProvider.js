/**
 * Version 3 image provider.
 *
 * Current supported visual types:
 * - emoji
 * - uploaded image data URL
 *
 * AI-generated images should be added later through a backend route:
 *
 *   POST /api/generate-image
 *
 * The backend should hold API keys in environment variables and return a stored
 * image URL plus alt text.
 */

export function createEmojiVisual(emoji, altText) {
  return {
    type: "emoji",
    value: emoji,
    altText,
  };
}

export function createUploadedImageVisual(dataUrl, altText) {
  return {
    type: "image",
    value: dataUrl,
    altText: altText || "Uploaded visual support",
  };
}

export function updateEmojiVisual(existingVisual, emoji, altText) {
  return {
    type: "emoji",
    value: emoji || "⭐",
    altText: altText || existingVisual?.altText || "Visual support",
  };
}


export function createFontAwesomeVisual(iconName, altText) {
  return {
    type: "fontawesome",
    value: iconName,
    altText: altText || "Icon visual support",
  };
}

/** Only bounded raster files are accepted; canvas re-encoding drops original metadata. */
export function boardPhotoInputAllowed(file){
 return Boolean(file&&["image/jpeg","image/png","image/webp"].includes(file.type)&&Number.isFinite(file.size)&&file.size>0&&file.size<=8*1024*1024);
}
export async function prepareBoardPhoto(file,label){
 if(!boardPhotoInputAllowed(file))throw new Error("Choose a JPEG, PNG or WebP image under 8 MB.");
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error("The photo could not be read."));image.src=url;});
  const width=image.naturalWidth,height=image.naturalHeight;
  if(!width||!height||width*height>40000000)throw new Error("Choose a smaller photo.");
  const scale=Math.min(1,512/Math.max(width,height)),canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
  const context=canvas.getContext("2d");
  if(!context)throw new Error("Photo preparation is unavailable.");
  context.fillStyle="#ffffff";context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);
  const data=canvas.toDataURL("image/jpeg",0.8);
  if(!data.startsWith("data:image/jpeg;base64,")||data.length>500000)throw new Error("Choose a smaller photo.");
  return createUploadedImageVisual(data,String(label||"Photo")+" visual");
 }finally{URL.revokeObjectURL(url);}
}

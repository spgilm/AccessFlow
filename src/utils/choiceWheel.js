// Geometry uses clockwise degrees from the fixed pointer at twelve o'clock.
export const wheelColors = ["#b4233a","#175ba3","#f3c74e","#17784e","#7550a9","#c14e13","#087f87","#cc6389"];
export const initialWheelLabels = ["Music","Walk","Draw","Read","Puzzle","Break"];
export const wheelDuration = 2100;
/** Known labels alone receive an illustration; custom choices retain their own text. */
export function wheelChoiceArt(label){const art={music:"music",walk:"shoe",draw:"mosaic",read:"book",puzzle:"memory",break:"calm"};const key=typeof label==="string"?label.trim().toLowerCase():"";return Object.hasOwn(art,key)?art[key]:null;}
export function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}
export function wheelPoint(angle,radius,center=160) {
  const radians=angle*Math.PI/180;
  return [center+radius*Math.sin(radians),center-radius*Math.cos(radians)];
}
export function wheelSector(index,count,radius=146) {
  const start=index*360/count,end=(index+1)*360/count;
  const a=wheelPoint(start,radius),b=wheelPoint(end,radius);
  return "M 160 160 L "+a.join(" ")+" A "+radius+" "+radius+" 0 0 1 "+b.join(" ")+" Z";
}
// Add full turns plus the remaining delta to the absolute target angle.
// The previous rotation matters; adding an absolute target on every spin
// would eventually make the pointer disagree with the announced choice.
export function nextWheelRotation(previous,index,count,turns=4) {
  if(!Number.isFinite(previous)||!Number.isInteger(count)||count<2||count>8||
    !Number.isInteger(index)||index<0||index>=count||!Number.isInteger(turns)||turns<0)throw Error("Invalid wheel spin");
  const target=normalizeAngle(-(index+0.5)*360/count);
  return previous+turns*360+normalizeAngle(target-normalizeAngle(previous));
}
export function wheelIndexAtPointer(rotation,count) {
  return Math.floor(normalizeAngle(-rotation)/(360/count));
}
export function wheelLabelLines(label,maxLength=10) {
  const chars=Array.from(label.trim());
  if(chars.length<=maxLength)return [chars.join("")];
  const first=chars.slice(0,maxLength).join("");
  const space=first.lastIndexOf(" ");
  const split=space>2?space:maxLength;
  const rest=chars.slice(split).join("").trim();
  const tail=Array.from(rest);
  return [chars.slice(0,split).join("").trim(),tail.length>maxLength?tail.slice(0,maxLength-1).join("")+"…":rest];
}

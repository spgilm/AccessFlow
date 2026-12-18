/** Local decorative illustration registry and visual fallback. Meaningful accessible names belong to the native controls that contain these images. */
import {sitewideArt} from "./SitewideArt.jsx";
import VisualSupport from "../shared/VisualSupport.jsx";
import {memberVisualArt} from "../../utils/memberIllustration.js";
// Original simple local pictograms. Decorative because controls retain meaningful text/accessible names.
const art={
 backpack:<><path d="M34 20q0-12 14-12t14 12" fill="none" strokeWidth="6"/><rect x="15" y="20" width="66" height="65" rx="18" fill="#8CBDF0"/><rect x="25" y="54" width="46" height="23" rx="8" fill="#D0E6FF"/><path d="M27 43h42M38 64h20" strokeWidth="4"/></>,
 toothbrush:<><path d="M43 84V35q0-8 8-8t8 8v49" fill="#8BC7F4" strokeWidth="7"/><rect x="33" y="10" width="27" height="23" rx="5" fill="#E1EBFF"/><path d="M38 12v15m7-15v15m7-15v15" strokeWidth="2"/></>,
 soap:<><rect x="14" y="43" width="68" height="34" rx="16" fill="#F2C1E1"/><path d="M28 54q5-5 15-5" stroke="white" strokeWidth="5"/><circle cx="62" cy="24" r="12" fill="#C5E6FF"/><circle cx="30" cy="30" r="8" fill="#DDF4FF"/></>,
 shirt:<path d="m10 28 23-13 15 10 15-10 23 13-11 22-12-6v39H33V44l-12 6Z" fill="#98C7F1"/>,
 pants:<path d="M25 13h46l8 72H55l-7-38-7 38H17z" fill="#8196D7"/>,
 shoe:<><path d="M21 20h28v27q17 15 29 15 10 2 10 15H8V58q11-11 13-38Z" fill="#E6A7A1"/><path d="M9 69h77M44 45l15-6M51 53l15-6" strokeWidth="4"/></>,
 sock:<path d="M32 10h31v45q0 10-10 16L31 84q-20 7-25-8-4-15 12-22l14-8z" fill="#B7D5F6"/>,
 bowl:<><ellipse cx="48" cy="31" rx="36" ry="13" fill="#F8D483"/><path d="M12 31q5 42 36 46t36-46q-13 16-36 16T12 31Z" fill="#86C4F1"/><path d="M22 26q21-7 52 0" stroke="#C38742" strokeWidth="4"/></>,
 sponge:<><rect x="12" y="23" width="72" height="50" rx="11" fill="#F4D66F"/><rect x="12" y="23" width="72" height="13" rx="5" fill="#83C59A"/>{[24,44,64].map(x=><circle key={x} cx={x} cy="54" r="4" fill="#CFAD4C" stroke="none"/>)}</>,
 folder:<path d="M10 25h29l9 10h38v45H10z" fill="#F1CF79"/>,
 door:<><rect x="24" y="11" width="48" height="75" rx="3" fill="#D3A67B"/><circle cx="58" cy="51" r="4" fill="#F6D982"/></>,
 bottle:<><rect x="35" y="12" width="26" height="17" rx="5" fill="#8BC5F1"/><rect x="22" y="27" width="52" height="57" rx="11" fill="#DEEFFB"/><rect x="28" y="45" width="40" height="23" rx="4" fill="#9BD7B8"/></>,
 towel:<><rect x="18" y="15" width="60" height="65" rx="8" fill="#C2C1F0"/><path d="M25 27h46M25 68h46" stroke="#796CC3" strokeWidth="5"/></>,
 lunchbox:<><path d="M35 25V16h26v9" fill="none" strokeWidth="6"/><rect x="11" y="25" width="74" height="54" rx="10" fill="#A3D6BA"/><path d="M11 46h74" strokeWidth="4"/><rect x="41" y="42" width="14" height="10" rx="3" fill="#F8D773"/></>,
 calendar:<><rect x="13" y="19" width="70" height="64" rx="10" fill="#fff"/><path d="M13 38h70V28q0-9-10-9H23q-10 0-10 9z" fill="#F87570"/><path d="M31 12v17M65 12v17" strokeWidth="7"/>{[27,48,69].map(x=>[50,66].map(y=><rect key={x+":"+y} x={x-5} y={y-5} width="10" height="10" rx="2" fill="#82C7F5" stroke="none"/>))}<path d="m69 59 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#F8CE54" strokeWidth="1.5"/></>,
 talk:<><path d="M43 49Q43 32 63 32h9q16 0 16 17v11q0 15-17 15h-5l-10 9 1-12Q43 69 43 54z" fill="#D8F0FF"/><path d="M8 35Q8 16 32 16h15q24 0 24 21v10Q71 64 47 64H33L17 76l3-16Q8 55 8 40z" fill="#4D9EF0"/>{[27,40,53].map(x=><circle key={x} cx={x} cy="40" r="4" fill="white" stroke="none"/>)}</>,
 help:<><circle cx="48" cy="48" r="36" fill="#F9796F"/><path d="m22 23 12 13m28-1 13-12M23 74l13-13m26 0 13 13" stroke="#fff" strokeWidth="15"/><circle cx="48" cy="48" r="19" fill="#fff"/><circle cx="48" cy="48" r="36" fill="none"/></>,
 calm:<><path d="M13 60Q36 58 48 78Q21 86 10 68z" fill="#56B881"/><path d="M83 60Q60 58 48 78Q75 86 86 68z" fill="#56B881"/><path d="M48 75Q15 70 18 32Q38 35 48 53Q58 35 78 32Q81 70 48 75Z" fill="#B8A1F3"/><path d="M48 75Q25 50 48 16Q71 50 48 75" fill="#E4D8FF"/></>,
 play:<><path d="M28 26h40q13 0 18 18l6 23q4 16-11 17-7 0-20-17H35Q22 84 15 84 0 83 4 67l6-23q5-18 18-18Z" fill="#A58BF1"/><path d="M27 43v20M17 53h20" stroke="#fff" strokeWidth="7"/><circle cx="68" cy="45" r="5" fill="#F9D65B"/><circle cx="79" cy="57" r="5" fill="#6FD0A1"/><circle cx="57" cy="57" r="5" fill="#F88EAB"/></>,
 me:<><circle cx="48" cy="31" r="20" fill="#F0BD86"/><path d="M14 84q1-30 34-30t34 30z" fill="#88B9F2"/><path d="M40 34h1m14 0h1m-15 8q7 7 14 0" strokeWidth="2.5"/><path d="M28 26q0-20 20-20t20 20Q51 26 44 16 38 24 28 26" fill="#60473D"/></>,
 add:<><circle cx="48" cy="48" r="35" fill="#B5E6C7"/><path d="M48 27v42M27 48h42" strokeWidth="10"/></>,
 edit:<><path d="m17 66 43-43 17 17-43 43-21 4z" fill="#FFD673"/><path d="m60 23 9-9q5-5 10 0l8 8q5 5 0 10l-10 8" fill="#F78E9B"/><path d="m17 66 17 17" strokeWidth="3"/></>,
 book:<><path d="M48 26Q27 11 9 20v52q22-9 39 5 17-14 39-5V20Q69 11 48 26Z" fill="#C5E5FF"/><path d="M48 26v51M19 33q13-2 20 5m-20 8q13-2 20 5m18-13q9-7 20-5M57 51q9-7 20-5" strokeWidth="3"/></>,
 laundry:<><path d="M22 34h52l-5 11H27z" fill="#F0C9F6"/><rect x="27" y="22" width="42" height="13" rx="5" fill="#FAD56D"/><path d="M13 44h70l-10 36H23z" fill="#78C4EF"/><path d="M33 55v15m15-15v15m15-15v15" strokeWidth="5"/></>,
 water:<><path d="M22 14h52l-7 70H29z" fill="#F5FDFF"/><path d="m26 40 5 40h34l5-40q-11 5-22 0t-22 0z" fill="#57B7F1" stroke="none"/><path d="M36 22h24" stroke="#B2E5FF" strokeWidth="5"/></>,
 bathroom:<><rect x="14" y="12" width="32" height="43" rx="6" fill="white"/><path d="M14 48h68q0 22-24 25v10H32V69Q14 62 14 48Z" fill="#fff"/><ellipse cx="58" cy="48" rx="24" ry="9" fill="#C8E7FC"/><path d="M25 25h8"/></>,
 music:<><path d="M37 68V25l43-10v44M37 37l43-10" stroke="#7652BF" strokeWidth="9"/><ellipse cx="26" cy="72" rx="14" ry="10" fill="#A98AEE"/><ellipse cx="69" cy="63" rx="14" ry="10" fill="#A98AEE"/></>,
 yes:<><circle cx="48" cy="48" r="36" fill="#76CD93"/><path d="m28 48 14 15 28-32" stroke="white" strokeWidth="10"/></>,
 no:<><circle cx="48" cy="48" r="36" fill="#F47D7A"/><path d="m30 30 36 36m0-36L30 66" stroke="white" strokeWidth="10"/></>,
 food:<><path d="M45 30q-25-16-31 10-4 20 19 40 9 5 15-2 7 7 15 2 23-20 19-40-6-26-31-10z" fill="#EF8174"/><path d="M48 29q0-17 17-19-1 16-17 19" fill="#6FC18A"/></>,
 headphones:<><path d="M20 58V43q0-30 28-30t28 30v15" fill="none" stroke="#5BA7ED" strokeWidth="13"/><rect x="9" y="45" width="23" height="34" rx="10" fill="#79BFF4"/><rect x="64" y="45" width="23" height="34" rx="10" fill="#79BFF4"/></>,
 quiet:<><path d="M14 37h17l22-17v56L31 59H14z" fill="#B1C9F7"/><path d="m66 36 20 24m0-24L66 60" stroke="#D35E68" strokeWidth="7"/></>,
 done:<><path d="M22 80V16h52v38H22" fill="#fff"/><path d="M22 16h13v13H22m26 0h13v13H48m13-26h13v13H61M35 42h13v12H35" fill="#6680A3" stroke="none"/></>,
 star:<path d="m48 9 12 26 29 4-21 20 5 28-25-14-25 14 5-28L7 39l29-4z" fill="#FFDA70"/>,
 goal:<><circle cx="43" cy="53" r="35" fill="#F47D7A"/><circle cx="43" cy="53" r="22" fill="white"/><circle cx="43" cy="53" r="9" fill="#F47D7A"/><path d="m43 53 38-38m-15 0h15v15" stroke="#305B9C" strokeWidth="7"/></>,
 home:<><path d="M12 45 48 13l36 32M21 39v44h54V39" fill="#F7D18B"/><rect x="40" y="57" width="18" height="26" fill="#9AC6ED"/></>,
 say:<><path d="M10 37h17l25-19v60L27 59H10z" fill="#9BC9F5"/><path d="M64 31q17 17 0 34m11-46q28 29 0 58" fill="none" strokeWidth="6"/></>,
 pause:<><rect x="13" y="13" width="70" height="70" rx="17" fill="#D9CBFA"/><path d="M37 31v34m22-34v34" strokeWidth="12"/></>,
 undo:<><path d="M31 27 12 45l19 18m-19-18h42q27 0 27 25" fill="none" stroke="#7755BB" strokeWidth="9"/></>,
 clear:<><path d="M24 30h48l-5 52H29z" fill="#F8B7BE"/><path d="M18 30h60M35 30V17h26v13M40 42v27m16-27v27" strokeWidth="5"/></>,
 clock:<><circle cx="48" cy="48" r="34" fill="#F9D88D"/><path d="M48 25v24l16 9" strokeWidth="6"/></>,
};
/** Render an aria-hidden decorative SVG; the owning control supplies its accessible name. */
export default function MemberIllustration({name,className=""}){
 return <span className={"af-member-illustration "+className} data-art={name} aria-hidden="true"><svg viewBox="0 0 96 96" fill="none" stroke="#203958" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">{(Object.hasOwn(sitewideArt,name)?sitewideArt[name]:art[name])??art.star}</svg></span>;
}
/** Resolve known local art, otherwise defer to the original visual-support renderer. */
export function MemberVisual({visual,className="",fallback}){
 const name=memberVisualArt(visual);
 return name?<MemberIllustration name={name} className={className}/>:<VisualSupport visual={visual} className={className} fallback={fallback}/>;
}

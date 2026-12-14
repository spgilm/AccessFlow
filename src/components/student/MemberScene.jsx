/** Prefer an exact matching local activity scene; otherwise preserve the configured visual. */
import libraryImage from "../../assets/member/library-visit.webp";
import chooseBookImage from "../../assets/member/choose-book.webp";
import {memberSceneKind} from "../../utils/memberScene.js";
import {MemberVisual} from "./MemberIllustration.jsx";
const images={library:libraryImage,chooseBook:chooseBookImage};
export default function MemberScene({label,visual,className=""}){
 const kind=memberSceneKind(label,visual);
 return kind?<span className={"af-member-scene "+className} data-scene={kind}><img src={images[kind]} alt="" draggable={false}/></span>:<MemberVisual visual={visual} className={className}/>;
}

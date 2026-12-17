/** Read-only example of the current member display choices, shared by member and staff settings. */
import {shouldShowText,shouldShowVisuals} from "../../data/displaySettings.js";
import MemberIllustration from "../student/MemberIllustration.jsx";

export default function PreferencePreview({displaySettings}) {
  const single=displaySettings?.singleStepByDefault===true;
  const large=displaySettings?.memberLargeText===true;
  const spacious=displaySettings?.memberSpaciousLayout===true;
  const pictures=shouldShowVisuals(displaySettings);
  const words=shouldShowText(displaySettings);
  return <section className={'af-preference-preview'+(large?' is-large':'')+(spacious?' is-spacious':'')}
    aria-label="Display preference preview" data-single-step={single} data-pictures={pictures}>
    <h3>Preview</h3>
    <p>Example only. Nothing here changes your activity.</p>
    <div className="af-preview-steps" aria-label={single?'Example: one step at a time':'Example: all steps'}>
      <div className="af-preview-step">{pictures?<MemberIllustration name="book"/>:null}<span className={words?undefined:"sr-only"}>Choose a book</span></div>
      {!single?<div className="af-preview-step">{pictures?<MemberIllustration name="book"/>:null}<span className={words?undefined:"sr-only"}>Read the book</span></div>:null}
    </div>
    <p>{single?'One step at a time':'All steps together'} · {pictures?(words?'Pictures and words':'Pictures with accessible labels'):'Words only'}</p>
  </section>;
}

/**
 * Student-facing AAC-style communication board.
 *
 * Board buttons build a message in a sentence strip. The student can say the
 * whole message, clear it, or delete the last selected word/phrase.
 */
import { useEffect, useMemo, useState, useRef } from "react";
import MemberIllustration,{MemberVisual} from "../MemberIllustration.jsx";
import {aacMessageText,commitAacMessage} from "../../../utils/aacMessage.js";
import {memberBoardChoices} from "../../../utils/memberExperience.js";
import { shouldShowText, shouldShowVisuals } from "../../../data/displaySettings.js";
import { choiceBoardCategories, getChoiceBoardCategoryLabel } from "../../../data/choiceBoardItems.js";

import {memberSpeech} from "../../../utils/memberSpeech.js";

export default function StudentChoiceBoard({
  boardItems,
  libraryItems,
  displaySettings,
  onAddActivity,
  onSupportRequest,
  suspended=false,
}) {
  const speechOwner=useRef(Symbol("AAC message"));
  useEffect(()=>{
    const stop=()=>memberSpeech.stop(speechOwner.current);
    const hidden=()=>{if(document.visibilityState==="hidden")stop();};
    document.addEventListener("visibilitychange",hidden);
    return ()=>{document.removeEventListener("visibilitychange",hidden);stop();};
  },[suspended]);
  const safeBoardItems = Array.isArray(boardItems) ? boardItems : [];
  const safeLibraryItems = Array.isArray(libraryItems) ? libraryItems : [];
  const [activeCategory, setActiveCategory] = useState("core");
  const [messageParts, setMessageParts] = useState([]);
  const [favoritesOnly,setFavoritesOnly]=useState(false);
  const [recentChoices, setRecentChoices] = useState([]);
  const phraseStarters = [
    { label: "I want", phraseText: "I want" },
    { label: "I need", phraseText: "I need" },
    { label: "I feel", phraseText: "I feel" },
    { label: "Go", phraseText: "go" },
  ];
  const showWords = shouldShowText(displaySettings);
  const showVisuals = shouldShowVisuals(displaySettings);
  const sentenceText = aacMessageText(messageParts);

  const usedCategories = useMemo(() => {
    const categoryIds = new Set(safeBoardItems.map((item) => item.category || "custom"));

    return choiceBoardCategories.filter((category) => categoryIds.has(category.id));
  }, [safeBoardItems]);

  useEffect(() => {
    const categoryIds = usedCategories.map((category) => category.id);

    if (categoryIds.length > 0 && activeCategory!=="all" && !categoryIds.includes(activeCategory)) {
      setActiveCategory(categoryIds[0]);
    }
  }, [activeCategory, usedCategories]);

  const hasFavorites=safeBoardItems.some(item=>item.isFavorite===true);
  const filteredBoardItems=memberBoardChoices(safeBoardItems,activeCategory,favoritesOnly&&hasFavorites);

  function addStarter(starter) {
    const nextPart = {
      id: `${starter.label}-${Date.now()}`,
      label: starter.label,
      phraseText: starter.phraseText,
    };

    setMessageParts((current) => [...current, nextPart]);
  }

  function addMessagePart(choice) {
    const nextPart = {
      id: `${choice.id}-${Date.now()}`,
      label: choice.label,
      phraseText: choice.phraseText || choice.label,
      visual:choice.visual??choice.emoji,
    };

    setMessageParts((current) => [...current, nextPart]);
    setRecentChoices((current) => [
      choice,
      ...current.filter((item) => item.id !== choice.id),
    ].slice(0, 6));

    // Composition is private, including recent choices, undo and clear.
    // Only the explicit Say action creates a support record.
  }

  function sayMessage() {
    if(!suspended)commitAacMessage(messageParts,message=>memberSpeech.speak(speechOwner.current,message),onSupportRequest);
  }

  return (
    <section className="panel focused-panel choice-board-screen aac-board-screen" aria-labelledby="choice-board-heading">
      <div className="focus-header">
        <h2 id="choice-board-heading">My message</h2>
        {showWords ? (
          <p className="field-help">
            Choose words privately. Say speaks your message and records it for staff.
          </p>
        ) : null}
      </div>

      <div className="aac-sentence-strip" aria-label="Message being built">
        <div className="aac-message-display" aria-live="polite">
          {messageParts.length?<div className="af-message-parts">{messageParts.map((part,i)=><span className="af-message-part" key={i}>{showVisuals&&part.visual?<MemberVisual visual={part.visual}/>:null}<span>{part.label}</span></span>)}</div>:<span>Choose words</span>}
        </div>



      {hasFavorites?<div className="af-aac-view" role="group" aria-label="Word choices"><button type="button" className="secondary-button" aria-pressed={!favoritesOnly&&activeCategory==="all"} onClick={()=>{setFavoritesOnly(false);setActiveCategory("all");}}>All</button><button type="button" className="secondary-button" aria-pressed={favoritesOnly} onClick={()=>setFavoritesOnly(true)}>Favorites</button></div>:null}
      {usedCategories.length > 1 && !(favoritesOnly&&hasFavorites) ? (
        <div className="aac-category-tabs" role="group" aria-label="Communication categories">
          {usedCategories.filter(category=>["core","needs","feelings"].includes(category.id)||category.id===activeCategory).map((category) => (
            <button
              key={category.id}
              type="button"
              className={activeCategory === category.id ? "is-active" : ""}
              onClick={() => {setFavoritesOnly(false);setActiveCategory(category.id);}}
              aria-pressed={activeCategory === category.id}
            >
              {category.label}
            </button>
          ))}
          {usedCategories.some(c=>!["core","needs","feelings"].includes(c.id))?<select className="af-aac-category-more" aria-label="More communication categories" value={["core","needs","feelings","all"].includes(activeCategory)?"":activeCategory} onChange={e=>{if(e.target.value){setFavoritesOnly(false);setActiveCategory(e.target.value);}}}><option value="">More</option>{usedCategories.filter(c=>!["core","needs","feelings"].includes(c.id)).map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>:null}
        </div>
      ) : null}

      {safeBoardItems.length === 0 ? (
        <div className="small-empty-state">
          <div className="empty-visual" aria-hidden="true">💬</div>
          <h3>No board buttons yet</h3>
          <p>Staff can add communication buttons in Staff Mode.</p>
        </div>
      ) : (
        <div className="choice-board-grid">
          {filteredBoardItems.map((choice, index) => (
            <button
              key={choice.id}
              type="button"
              className="choice-board-button af-picture-word"
              onClick={() => addMessagePart(choice)}
              aria-label={`Add ${choice.phraseText || choice.label} to message`}
              data-focus-recovery-target={index===0?true:undefined}
            >
              {showVisuals ? <MemberVisual visual={choice.visual ?? choice.emoji ?? "⭐"} className="choice-board-visual" /> : null}
              {showWords ? <span className="af-choice-label">{choice.label}</span> : null}
            </button>
          ))}
        </div>
      )}

        <div className="aac-message-actions">
          <button type="button" className="primary-wide-button" data-explicit-speech aria-label="Say message" onClick={sayMessage} disabled={!sentenceText}>
            {showVisuals?<MemberIllustration name="say"/>:null}<span>Say</span>
          </button>
          <button
            type="button"
            className="secondary-button"
            aria-label="Remove last word" onClick={() => setMessageParts((current) => current.slice(0, -1))}
            disabled={messageParts.length === 0}
          >
            {showVisuals?<MemberIllustration name="undo"/>:null}<span>Undo</span>
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setMessageParts([])}
            disabled={messageParts.length === 0}
          >
            {showVisuals?<MemberIllustration name="clear"/>:null}<span>Clear</span>
          </button>
        </div>
      </div>
      <details className="af-aac-more-phrases"><summary>More phrases</summary><div className="aac-starter-row" role="group" aria-label="Phrase starters">
  {phraseStarters.map((starter) => (
    <button
      key={starter.label}
      type="button"
      className="secondary-button"
      onClick={() => addStarter(starter)}
    >
      {starter.label}
    </button>
  ))}
</div>

{recentChoices.length > 0 ? (
  <details className="aac-recent-details">
    <summary>Recently used</summary>
    <div className="aac-recent-grid">
      {recentChoices.map((choice) => (
        <button key={choice.id} type="button" onClick={() => addMessagePart(choice)}>
          {choice.label}
        </button>
      ))}
    </div>
  </details>
) : null}

</details>
      {safeLibraryItems.length > 0 ? (
        <>
          <h3 className="choice-board-subheading">Activities</h3>
          {showWords ? (
            <p className="field-help">
              These add approved activities to the schedule.
            </p>
          ) : null}
          <div className="choice-board-grid">
            {safeLibraryItems.slice(0, 8).map((item) => (
              <button
                key={item.id}
                type="button"
                className="choice-board-button"
                aria-label={`Add ${item.label} to schedule`}
                onClick={() => onAddActivity({ type: "bank", choiceId: item.id })}
              >
                {showVisuals ? <MemberVisual visual={item.visual ?? item.emoji} className="choice-board-visual" /> : null}
                {showWords ? <span className="af-choice-label">{item.label}</span> : null}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {activeCategory && activeCategory!=="all" && showWords && !(favoritesOnly&&hasFavorites) ? (
        <p className="field-help">
          Current page: {getChoiceBoardCategoryLabel(activeCategory)}
        </p>
      ) : null}
    </section>
  );
}

/**
 * Student-facing AAC-style communication board.
 *
 * Board buttons build a message in a sentence strip. The student can say the
 * whole message, clear it, or delete the last selected word/phrase.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Options } from "../games/PlayWorldControls.jsx";
import {matchingPhraseAudio} from "../../../services/boardAudio.js";
import {startExplicitSpeech,createDiagnosticTone,memberAudioCoordinator} from "../../../utils/readAloudHelpers.js";
import MemberIllustration,{MemberVisual} from "../MemberIllustration.jsx";
import {memberBoardChoices,memberWordSuggestions,memberScanIndex,memberAacPage,memberPhraseContinuations,aacSwitchAction,memberBoardCategories,memberEssentialChoices} from "../../../utils/memberExperience.js";
import { shouldShowText, shouldShowVisuals } from "../../../data/displaySettings.js";
import { choiceBoardCategories, getChoiceBoardCategoryLabel } from "../../../data/choiceBoardItems.js";

export default function StudentChoiceBoard({
  boardItems,
  coreWords=[],
  quickPhrases=[],
  libraryItems,
  displaySettings,
  onAddActivity,
  onSupportRequest,
  taskContext=null,
  sessionGridSize=0,
  onSessionGridSize,
  sessionFixedPositions=true,
  onSessionFixedPositions,
  sessionPreferRecording=false,
  onSessionPreferRecording,
}) {
  const safeBoardItems = Array.isArray(boardItems) ? boardItems : [];
  const safeLibraryItems = Array.isArray(libraryItems) ? libraryItems : [];
  const [activeCategory, setActiveCategory] = useState("core");
  const [wordPage,setWordPage]=useState(0),[localPageSize,setLocalPageSize]=useState(0);
  const pageSize=onSessionGridSize?sessionGridSize:localPageSize;
  function setPageSize(value){if(onSessionGridSize)onSessionGridSize(value);else setLocalPageSize(value);}
  const uniqueHeadingId=useId(),headingId=taskContext?uniqueHeadingId:"choice-board-heading";
  const [messageParts, setMessageParts] = useState([]);
  const [favoritesOnly,setFavoritesOnly]=useState(false);
  const [localFixedPositions,setLocalFixedPositions]=useState(true);
  const fixedPositions=onSessionFixedPositions?sessionFixedPositions:localFixedPositions;
  function setFixedPositions(value){if(onSessionFixedPositions)onSessionFixedPositions(value);else setLocalFixedPositions(value);}
  const [recentChoices, setRecentChoices] = useState([]);
  const [typedMessage,setTypedMessage]=useState("");
  const [scanIndex,setScanIndex]=useState(0),[scanEnabled,setScanEnabled]=useState(false),[keyboardScan,setKeyboardScan]=useState(false);
  const suggestions=memberWordSuggestions([...safeBoardItems,...coreWords,...quickPhrases],typedMessage);
  const [speechStatus,setSpeechStatus]=useState("");
  const [localPreferRecording,setLocalPreferRecording]=useState(false);
  const preferRecording=onSessionPreferRecording?sessionPreferRecording:localPreferRecording;
  function setPreferRecording(value){if(onSessionPreferRecording)onSessionPreferRecording(value);else setLocalPreferRecording(value);}
  const [allowSystemVoice,setAllowSystemVoice]=useState(false),[forceDefaultVoice,setForceDefaultVoice]=useState(false);
  const [voiceCount,setVoiceCount]=useState(0);
  useEffect(()=>{const engine=globalThis.speechSynthesis;if(!engine)return;const refresh=()=>setVoiceCount(engine.getVoices().length);refresh();engine.addEventListener?.("voiceschanged",refresh);return ()=>engine.removeEventListener?.("voiceschanged",refresh);},[]);
  const speechRef=useRef(null),startTimer=useRef(null),testAudio=useRef(null),audioOwner=useRef({});
  function clearStartTimer(){if(startTimer.current!==null){clearTimeout(startTimer.current);startTimer.current=null;}}
  function stopSpeech(){memberAudioCoordinator.release(audioOwner.current);clearStartTimer();if(testAudio.current){testAudio.current.pause();testAudio.current=null;}if(speechRef.current){speechRef.current=null;globalThis.speechSynthesis?.cancel();}}
  useEffect(()=>()=>stopSpeech(),[]);
  const phraseStarters = [
    { label: "I want", phraseText: "I want" },
    { label: "I need", phraseText: "I need" },
    { label: "I feel", phraseText: "I feel" },
    { label: "Go", phraseText: "go" },
  ];
  const showWords = shouldShowText(displaySettings);
  const showVisuals = shouldShowVisuals(displaySettings);
  const sentenceText = messageParts.map((part) => part.phraseText || part.label).join(" ").replace(/\s+/g, " ").trim();
  const recording=useMemo(()=>matchingPhraseAudio(safeBoardItems,sentenceText),[safeBoardItems,sentenceText]);
  // A changed draft must never continue speaking the previous message.
  useEffect(()=>{stopSpeech();setSpeechStatus("");},[sentenceText]);
  useEffect(()=>{
    const stopWhenHidden=()=>{if(document.hidden){stopSpeech();setSpeechStatus("Audio stopped when the page became hidden.");}};
    document.addEventListener("visibilitychange",stopWhenHidden);
    return ()=>document.removeEventListener("visibilitychange",stopWhenHidden);
  },[]);

  const usedCategories = useMemo(()=>memberBoardCategories(safeBoardItems,choiceBoardCategories),[safeBoardItems]);

  useEffect(() => {
    const categoryIds = usedCategories.map((category) => category.id);

    if (categoryIds.length > 0 && activeCategory!=="all" && !categoryIds.includes(activeCategory)) {
      setActiveCategory(categoryIds[0]);
    }
  }, [activeCategory, usedCategories]);

  const hasFavorites=safeBoardItems.some(item=>item.isFavorite===true);
  useEffect(()=>{if(!hasFavorites)setFavoritesOnly(false);},[hasFavorites]);
  const filteredBoardItems=memberBoardChoices(safeBoardItems,activeCategory,favoritesOnly&&hasFavorites,fixedPositions);
  const boardPage=memberAacPage(filteredBoardItems,displaySettings?.reducedChoiceMode===true,pageSize,wordPage);
  const nextWords=memberPhraseContinuations(safeBoardItems,sentenceText);
  const essentials=memberEssentialChoices(safeBoardItems,displaySettings?.reducedChoiceMode===true);
  const visibleWordIds=JSON.stringify(boardPage.items.map(item=>item.id));
  useEffect(()=>setWordPage(0),[activeCategory,favoritesOnly,pageSize]);
  useEffect(()=>setScanIndex(0),[activeCategory,favoritesOnly,boardPage.page,pageSize,visibleWordIds]);
  const scanChoice=boardPage.items[memberScanIndex(scanIndex,boardPage.items.length,0)];
  function handleSwitchKey(event){const action=aacSwitchAction(event);if(!keyboardScan||!scanChoice||!action)return;event.preventDefault();if(action==="select")addMessagePart(scanChoice);else setScanIndex(i=>memberScanIndex(i,boardPage.items.length,action==="next"?1:-1));}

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

    // Building a sentence is private; only an explicit share records the message.
  }

  function speak(text=sentenceText,system=allowSystemVoice,forceDefault=forceDefaultVoice){
    if(!text)return;
    stopSpeech();
    memberAudioCoordinator.claim(audioOwner.current,()=>{stopSpeech();setSpeechStatus("Audio stopped.");});
    setSpeechStatus("Starting speech.");
    const result=startExplicitSpeech({engine:globalThis.speechSynthesis,Utterance:globalThis.SpeechSynthesisUtterance,text,allowSystem:system,forceDefault,
      onOwned:utterance=>{speechRef.current=utterance;startTimer.current=setTimeout(()=>{if(speechRef.current===utterance){stopSpeech();setSpeechStatus("Speech did not start. Check media volume or try the browser default voice.");}},5000);},
      onStart:utterance=>{if(speechRef.current===utterance){clearStartTimer();setSpeechStatus("Speaking.");}},
      onEnd:utterance=>{if(speechRef.current===utterance){clearStartTimer();speechRef.current=null;memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("Finished speaking.");}},
      onError:(utterance,error)=>{if(speechRef.current===utterance){clearStartTimer();speechRef.current=null;memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("Speech could not play ("+error+"). You can show your message or try the system voice.");}}});
    if(result.kind==="loading"||result.kind==="no-local"){memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("No local voice ready. Try again or test the system voice.");}
    if(result.kind==="error"||result.kind==="unavailable"){stopSpeech();setSpeechStatus("Speech could not start. You can show your message.");}
  }
  function sayMessage(){if(preferRecording&&recording)playApprovedPhrase();else speak();}
  function playApprovedPhrase(){
    if(!recording)return;
    stopSpeech();memberAudioCoordinator.claim(audioOwner.current,()=>{stopSpeech();setSpeechStatus("Audio stopped.");});setSpeechStatus("Starting approved recording.");
    try{
      const audio=new Audio(recording.dataUrl);testAudio.current=audio;
      audio.onplaying=()=>{if(testAudio.current===audio){clearStartTimer();setSpeechStatus("Playing approved recording.");}};
      audio.onended=()=>{if(testAudio.current===audio){clearStartTimer();testAudio.current=null;memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("Finished playing recording.");}};
      const fail=()=>{if(testAudio.current===audio){stopSpeech();setSpeechStatus("Recording could not play. You can show your message.");}};
      audio.onerror=fail;
      startTimer.current=setTimeout(fail,5000);
      audio.play()?.catch(fail);
    }catch{stopSpeech();setSpeechStatus("Recording unavailable.");}
  }
  function testSpeaker(){
    stopSpeech();memberAudioCoordinator.claim(audioOwner.current,()=>{stopSpeech();setSpeechStatus("Audio stopped.");});setSpeechStatus("Starting speaker test.");
    try{
      const audio=new Audio(createDiagnosticTone());testAudio.current=audio;
      const fail=()=>{if(testAudio.current===audio){stopSpeech();setSpeechStatus("Speaker test could not start. Check media volume and browser audio permissions.");}};
      audio.onplaying=()=>{if(testAudio.current===audio)clearStartTimer();};
      audio.onended=()=>{if(testAudio.current===audio){stopSpeech();setSpeechStatus("Speaker test finished. Did you hear the tone?");}};
      audio.onerror=fail;startTimer.current=setTimeout(fail,5000);
      audio.play()?.catch(fail);
    }catch{stopSpeech();setSpeechStatus("Speaker test unavailable.");}
  }
  function shareMessage(){
    if(!sentenceText||!onSupportRequest)return;
    onSupportRequest?.({type:"board-message",label:sentenceText,activityId:taskContext?.id??null,activityLabel:taskContext?.label??null});
    setSpeechStatus("Message shared with the support record.");
  }

  return (
    <section className="panel focused-panel choice-board-screen aac-board-screen" aria-labelledby={headingId}>
      <div className="focus-header">
        <h2 id={headingId}>My message</h2>
        {showWords ? (
          <p className="field-help">
            Choose words or type a message. Say it aloud, show it, or choose to share it with staff.
          </p>
        ) : null}
      </div>

      <div className="aac-sentence-strip" aria-label="Message being built">
        <div className="aac-message-display" aria-live="polite">
          {messageParts.length?<div className="af-message-parts">{messageParts.map((part,i)=><span className="af-message-part" key={i}>{showVisuals&&part.visual?<MemberVisual visual={part.visual}/>:null}<span>{part.label}</span></span>)}</div>:<span>Choose words</span>}
        </div>



      {essentials.length>0?<details className="af-aac-essentials"><summary>Quick words</summary><div className="af-essential-grid">{essentials.map(choice=><button key={choice.id} type="button" aria-label={`Add ${choice.phraseText||choice.label} to message`} onClick={()=>addMessagePart(choice)}>{showVisuals?<MemberVisual visual={choice.visual??choice.emoji??"💬"}/>:null}{showWords?<span>{choice.label}</span>:null}</button>)}</div><p className="field-help">Choose a word, then Say or Share.</p></details>:null}
      {hasFavorites?<div className="af-aac-view" role="group" aria-label="Word choices"><button type="button" className="secondary-button" aria-pressed={!favoritesOnly&&activeCategory==="all"} onClick={()=>{setFavoritesOnly(false);setActiveCategory("all");}}>All</button><button type="button" className="secondary-button" aria-pressed={favoritesOnly} onClick={()=>setFavoritesOnly(true)}>Favorites</button></div>:null}
      {usedCategories.length > 0 && !(favoritesOnly&&hasFavorites) ? (
        <div className="aac-category-tabs" role="group" aria-label="Communication categories">
          {usedCategories.filter(category=>["core","needs","feelings"].includes(category.id)||category.id===activeCategory||usedCategories.length===1).map((category) => (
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
          {boardPage.items.map(choice=> (
            <button
              key={choice.id}
              type="button"
              className="choice-board-button af-picture-word"
              aria-current={scanEnabled&&scanChoice?.id===choice.id?"true":undefined}
              style={scanEnabled&&scanChoice?.id===choice.id?{outline:"3px solid currentColor",outlineOffset:"-3px"}:undefined}
              onClick={() => addMessagePart(choice)}
              aria-label={`Add ${choice.phraseText || choice.label} to message`}
            >
              {showVisuals ? <MemberVisual visual={choice.visual ?? choice.emoji ?? "⭐"} className="choice-board-visual" /> : null}
              {showWords ? <span className="af-choice-label">{choice.label}</span> : null}
            </button>
          ))}
        </div>
      )}
      {boardPage.pageCount>1?<div className="row-actions" role="group" aria-label="Vocabulary pages"><button type="button" onClick={()=>setWordPage((boardPage.page+boardPage.pageCount-1)%boardPage.pageCount)}>Previous words</button><span aria-live="polite">Page {boardPage.page+1} of {boardPage.pageCount}</span><button type="button" onClick={()=>setWordPage((boardPage.page+1)%boardPage.pageCount)}>More words</button></div>:null}

        <details className="af-aac-scan" onToggle={event=>{setScanEnabled(event.currentTarget.open);if(!event.currentTarget.open)setKeyboardScan(false);}}><summary>Switch access</summary><p aria-live="polite">{scanChoice?.label??"No words on this page"}</p><div className="row-actions"><button type="button" disabled={!scanChoice} onClick={()=>setScanIndex(i=>memberScanIndex(i,boardPage.items.length,-1))}>Previous highlighted</button><button type="button" disabled={!scanChoice} onClick={()=>setScanIndex(i=>memberScanIndex(i,boardPage.items.length))}>Next highlighted</button><button type="button" disabled={!scanChoice} onClick={()=>addMessagePart(scanChoice)}>Select highlighted</button></div><label><input type="checkbox" checked={keyboardScan} onChange={event=>setKeyboardScan(event.target.checked)}/> Enable keyboard switch controls</label>{keyboardScan?<div className="af-aac-switch-target" tabIndex={0} role="group" aria-label="Keyboard switch control" onKeyDown={handleSwitchKey}><strong>Focus here to use switches</strong><p>Right: next. Left: previous. Enter or Space: select. Tab: leave.</p><p aria-live="polite">{scanChoice?.label??"No words on this page"}</p></div>:null}</details>
        {nextWords.length?<div className="row-actions" role="group" aria-label="Suggested next words">{nextWords.map(item=><button key={item.id} type="button" onClick={()=>addStarter({label:item.continuation,phraseText:item.continuation})}>{item.continuation}</button>)}</div>:null}
        <div className="aac-message-actions">
          <button type="button" className="primary-wide-button" aria-label="Say message" data-explicit-speech onClick={sayMessage} disabled={!sentenceText}>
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
            onClick={() => {stopSpeech();setMessageParts([]);setSpeechStatus("");}}
            disabled={messageParts.length === 0}
          >
            {showVisuals?<MemberIllustration name="clear"/>:null}<span>Clear</span>
          </button>
        </div>
        {sentenceText?<p className="af-aac-exact-message" aria-label="Exact message to communicate">{sentenceText}</p>:null}
        {recording?<button type="button" className="secondary-button af-aac-recording" data-explicit-speech onClick={playApprovedPhrase}>Play saved phrase offline</button>:null}
        <div className="row-actions" role="group" aria-label="Message privacy and speech">
          <button type="button" className="secondary-button" data-explicit-speech onClick={()=>{stopSpeech();setSpeechStatus("Stopped speaking.");}}>Stop speaking</button>
          <button type="button" className="secondary-button" disabled={!sentenceText} onClick={shareMessage}>Share with staff</button>
        </div>
        <p role="status">{speechStatus}</p>
        <details className="af-aac-audio"><summary>Audio settings</summary><label><input type="checkbox" checked={preferRecording} onChange={event=>{stopSpeech();setPreferRecording(event.target.checked);}}/> Prefer approved offline recordings when available</label><label><input type="checkbox" checked={allowSystemVoice} onChange={e=>{stopSpeech();setAllowSystemVoice(e.target.checked);if(!e.target.checked)setForceDefaultVoice(false);setSpeechStatus("");}}/> Allow browser system voice</label>{allowSystemVoice?<label><input type="checkbox" checked={forceDefaultVoice} onChange={e=>{stopSpeech();setForceDefaultVoice(e.target.checked);}}/> Prefer the browser default voice</label>:null}<p className="field-help">Some system voices may process text online. Use local voices for private messages. {voiceCount?voiceCount+" voices detected.":"No voices listed yet."}</p><button type="button" data-explicit-speech onClick={()=>speak("This is a test of AccessFlow audio.",true,false)}>Test phone audio</button><button type="button" data-explicit-speech onClick={()=>speak("This is a test of the browser default voice.",true,true)}>Test default voice</button><button type="button" data-explicit-speech onClick={testSpeaker}>Test speaker tone</button><p className="field-help">The tone tests media playback without using speech or sending text.</p></details>
        <p className="field-help">Only Share with staff adds this message to the support record.</p>
      </div>
      <details className="af-aac-grid-settings"><summary>Word grid settings</summary><label><input type="checkbox" checked={fixedPositions} onChange={event=>{setFixedPositions(event.target.checked);setWordPage(0);setScanIndex(0);}}/> Keep vocabulary in configured order</label><label>Words on each page<select value={pageSize} disabled={displaySettings?.reducedChoiceMode===true} onChange={event=>setPageSize(Number(event.target.value))}><option value={0}>All configured words</option><option value={4}>4 words</option><option value={8}>8 words</option><option value={12}>12 words</option></select></label><p className="field-help">Word order stays the same. Reduced choice mode uses two words per page. This preference lasts for the current member session.</p></details>
      <details className="af-aac-compose-more"><summary>More ways to communicate</summary>
        {coreWords.length?<div role="group" aria-label="Core vocabulary"><h3>Core words</h3><Options items={coreWords} reduced={displaySettings?.reducedChoiceMode===true} render={word=><button type="button" key={word.id} onClick={()=>addStarter({label:word.label,phraseText:word.label})}>{showVisuals?<MemberVisual visual={word.emoji??"💬"}/>:null}{word.label}</button>}/></div>:null}
        {quickPhrases.length?<div role="group" aria-label="Quick phrases"><h3>Quick phrases</h3><Options items={quickPhrases} reduced={displaySettings?.reducedChoiceMode===true} render={word=><button type="button" key={word.id} onClick={()=>addStarter({label:word.label,phraseText:word.label})}>{word.label}</button>}/></div>:null}
        <label>Type your own words<input value={typedMessage} maxLength={240} onChange={event=>setTypedMessage(event.target.value)} placeholder="My own words"/></label>
        {suggestions.length?<div className="row-actions" role="group" aria-label="Suggested words">{suggestions.map((item,index)=><button type="button" key={index} onClick={()=>{addMessagePart(item);setTypedMessage("");}}>{item.label}</button>)}</div>:null}
        <button type="button" disabled={!typedMessage.trim()} onClick={()=>{addStarter({label:typedMessage.trim(),phraseText:typedMessage.trim()});setTypedMessage("");}}>Add typed words</button>
      </details>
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

/** Open the full board without leaving the selected activity. Closing discards only the
 * private draft, never the task position, timer, completion marks, or support history. */
export function TaskChoiceBoard({activity,...props}){
 const [open,setOpen]=useState(false);
 return <details className="af-task-full-aac" onToggle={event=>setOpen(event.currentTarget.open)}>
 <summary>Open my communication board</summary>
 {open?<StudentChoiceBoard {...props} taskContext={activity} libraryItems={[]}/>:null}
 </details>;
}

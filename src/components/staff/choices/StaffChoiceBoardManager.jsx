/**
 * Staff-facing communication board manager.
 *
 * These buttons appear in Student Mode → Board and are used to build spoken messages.
 */
import { useEffect,useRef,useState } from "react";
import {preparePhraseAudio,approvedPhraseAudio,boardAudioUsage,boardAudioLimits,canSaveBoardAudio} from "../../../services/boardAudio.js";
import {prepareBoardPhoto} from "../../../services/imageProvider.js";
import EmojiPickerButton from "../../shared/EmojiPickerButton.jsx";
import { choiceBoardCategories } from "../../../data/choiceBoardItems.js";

/** Prepare privately, then save only after explicit confirmation. A profile-keyed
 * owner cancels outstanding work on a profile change. */
function BoardPhoto({item,onSave}){
 const [draft,setDraft]=useState(null),[status,setStatus]=useState("");
 const request=useRef(0);
 useEffect(()=>()=>{request.current++;},[]);
 async function select(file){
  const token=++request.current;setDraft(null);setStatus("");
  if(!file)return;
  setStatus("Preparing photo.");
  try{const visual=await prepareBoardPhoto(file,item.label);if(token===request.current){setDraft(visual);setStatus("Preview ready. Save only if you have permission to use this photo.");}}
  catch(error){if(token===request.current)setStatus(error.message);}
 }
 return <details className="af-board-photo"><summary>Personalize photo</summary>
 <label>Choose a photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{const file=event.target.files?.[0];event.target.value="";void select(file);}}/></label>
 <p className="field-help">Photos are resized on this device. Saved photos are part of this profile and may appear in exports. Use only approved photos.</p>
 {draft?<><img src={draft.value} alt="Photo preview" width="96" height="96" style={{objectFit:"contain"}}/><div className="row-actions"><button type="button" onClick={()=>{onSave({...draft,altText:item.label+" visual"});setDraft(null);setStatus("Photo saved to board.");}}>Save photo</button><button type="button" onClick={()=>{request.current++;setDraft(null);setStatus("Photo discarded.");}}>Discard photo</button></div></>:null}
 <p role="status">{status}</p>
 </details>;
}

/** Audio is prepared locally and saved only after an explicit approval. */
function BoardRecording({item,boardItems,onSave}){
 const [draft,setDraft]=useState(null),[status,setStatus]=useState("");
 const generation=useRef(0);
 const phrase=item.phraseText||item.label;
 useEffect(()=>{setDraft(null);setStatus("");return ()=>{generation.current++;};},[phrase]);
 const saved=approvedPhraseAudio(item),usage=boardAudioUsage(boardItems),canSave=draft&&canSaveBoardAudio(boardItems,item.id,draft);
 async function select(file){
  const token=++generation.current;setDraft(null);
  if(!file)return;
  if(file.size>1000000){setStatus("Choose a WAV file under 1 MB.");return;}
  try{const clip=preparePhraseAudio(new Uint8Array(await file.arrayBuffer()),phrase);if(token===generation.current){setDraft(clip);setStatus("Listen to verify the exact spoken phrase before saving.");}}
  catch(error){if(token===generation.current)setStatus(error.message);}
 }
 return <details className="af-board-recording"><summary>Offline phrase audio</summary>
 <p className="field-help">Use an approved recording of this exact phrase. Short 16-bit PCM WAV, up to 10 seconds. Audio stays in the profile and may be included in exports. No microphone access.</p>
 <p className="field-help">{usage.clips} of {boardAudioLimits.maxClips} recordings · {Math.ceil(usage.encodedChars/1000)} of {boardAudioLimits.maxEncodedChars/1000} kB of encoded audio. Remove recordings to make room; imported clips are retained.</p>
 <label>Choose WAV audio<input type="file" accept=".wav,audio/wav,audio/x-wav" onChange={event=>{const file=event.target.files?.[0];event.target.value="";void select(file);}}/></label>
 {draft&&draft.phrase===phrase.trim()?<><audio controls preload="none" src={draft.dataUrl}/><div className="row-actions"><button type="button" disabled={!canSave} onClick={()=>{if(canSave){onSave(draft);setDraft(null);setStatus("Save requested. Check the approved recording status.");}}}>Save approved phrase</button>{!canSave?<p role="status">Recording cannot be saved within the profile budget. Choose a shorter file or remove another recording.</p>:null}<button type="button" onClick={()=>{generation.current++;setDraft(null);setStatus("Draft discarded.");}}>Discard audio</button></div></>:null}
 {saved?<p>Approved recording available.</p>:item.recordedAudio?<p>Recording does not match the current phrase or is invalid. Replace or remove it.</p>:null}
 {item.recordedAudio?<button type="button" onClick={()=>{generation.current++;setDraft(null);onSave(null);setStatus("Recording removed.");}}>Remove recording</button>:null}
 <p role="status">{status}</p>
 </details>;
}

export default function StaffChoiceBoardManager({
  boardItems,
  onAddBoardItem,
  onUpdateBoardItem,
  onDeleteBoardItem,
  onResetBoardItems,
}) {
  const [newLabel, setNewLabel] = useState("");
  const [newPhraseText, setNewPhraseText] = useState("");
  const [newEmoji, setNewEmoji] = useState("⭐");
  const [newCategory, setNewCategory] = useState("custom");

  function handleAdd(event) {
    event.preventDefault();
    const trimmed = newLabel.trim();

    if (!trimmed) {
      return;
    }

    onAddBoardItem({
      label: trimmed,
      phraseText: newPhraseText.trim() || trimmed,
      emoji: newEmoji,
      category: newCategory,
      isFavorite: false,
    });
    setNewLabel("");
    setNewPhraseText("");
    setNewEmoji("⭐");
    setNewCategory("custom");
  }

  return (
    <section className="panel board-manager-panel" aria-labelledby="board-manager-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Communication board</p>
          <h2 id="board-manager-heading">Student Board buttons</h2>
          <p className="field-help">
            These buttons appear in Student Mode → Board. The label is what the student sees.
            The spoken phrase is what gets added to the message strip.
          </p>
        </div>
      </div>

      <form className="board-add-form v17-board-add-form" onSubmit={handleAdd}>
        <label>
          Button label
          <input
            type="text"
            value={newLabel}
            placeholder="Example: Headphones"
            onChange={(event) => setNewLabel(event.target.value)}
          />
        </label>

        <label>
          Spoken phrase
          <input
            type="text"
            value={newPhraseText}
            placeholder="Example: I want headphones"
            onChange={(event) => setNewPhraseText(event.target.value)}
          />
        </label>

        <label>
          Emoji
          <input
            type="text"
            value={newEmoji}
            maxLength="4"
            placeholder="⭐"
            onChange={(event) => setNewEmoji(event.target.value)}
          />
        </label>

        <label>
          Category
          <select value={newCategory} onChange={(event) => setNewCategory(event.target.value)}>
            {choiceBoardCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" className="primary-wide-button">
          Add board button
        </button>
      </form>

      <div className="row-actions board-manager-actions">
        <button type="button" className="secondary-button" onClick={onResetBoardItems}>
          Reset to default board
        </button>
      </div>

      {boardItems.length === 0 ? (
        <p className="field-help">No board buttons saved yet.</p>
      ) : (
        <div className="board-manager-list">
          {boardItems.map((item) => (
            <article key={item.id} className="board-manager-card v17-board-manager-card">
              <EmojiPickerButton
                visual={item.visual ?? item.emoji}
                label={item.label}
                className="staff-row-visual-picker"
                onChange={(visual) => onUpdateBoardItem(item.id, { visual })}
              />

              <div className="board-manager-fields v17-board-manager-fields">
                <BoardPhoto item={item} onSave={visual=>onUpdateBoardItem(item.id,{visual})}/>
                <BoardRecording item={item} boardItems={boardItems} onSave={recordedAudio=>onUpdateBoardItem(item.id,{recordedAudio})}/>
                <label>
                  Label
                  <input
                    type="text"
                    value={item.label}
                    onChange={(event) =>
                      onUpdateBoardItem(item.id, {
                        label: event.target.value,
                        visual: {
                          ...item.visual,
                          altText: `${event.target.value} visual`,
                        },
                      })
                    }
                  />
                </label>

                <label>
                  Spoken phrase
                  <input
                    type="text"
                    value={item.phraseText || item.label}
                    onChange={(event) => onUpdateBoardItem(item.id, { phraseText: event.target.value })}
                  />
                </label>

                <label><input type="checkbox" checked={item.isFavorite===true} onChange={event=>onUpdateBoardItem(item.id,{isFavorite:event.target.checked})}/> Favorite word (changes its priority in the board)</label>
                <label>
                  Category
                  <select
                    value={item.category ?? "custom"}
                    onChange={(event) => onUpdateBoardItem(item.id, { category: event.target.value })}
                  >
                    {choiceBoardCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="button"
                className="small-danger-button"
                onClick={() => onDeleteBoardItem(item.id)}
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

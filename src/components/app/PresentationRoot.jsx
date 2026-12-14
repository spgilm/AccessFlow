/** Fictional presentation launcher. Each guided session owns a separate in-memory store; resetting and exiting are explicit. */
import {useState} from "react";
import App from "../../App.jsx";
import {PresentationStorage} from "../../hooks/presentationStorage.js";
import {buildPresentationSeed,presentationScenarios} from "../../data/presentationScenarios.js";

/** Own the temporary guided session separately from the ordinary fictional sandbox. */
export default function PresentationRoot(){
 const [choice,setChoice]=useState(presentationScenarios[0].id);
 const [session,setSession]=useState(null);
 const [revision,setRevision]=useState(0);
 // A fresh store and revision force a clean remount without touching the sandbox.
 function start(id){
  setSession({seed:buildPresentationSeed(id,Date.now(),{testFixtures:import.meta.env.VITE_ACCESSFLOW_TEST_FIXTURES==="true"}),store:new Map()});setRevision(value=>value+1);
 }
 // Discarding a guided session requires explicit confirmation.
 function confirmReset(action){
  if(window.confirm("Discard changes in this guided session? Your ordinary sandbox is not changed."))action();
 }
 const control=<section className="af-presentation" aria-label="Guided demonstration">
  <div className="af-presentation-copy">
   <p className="eyebrow">{session?"Guided demonstration · fictional data":"Explore AccessFlow"}</p>
   <h2>{session?session.seed.scenario.title:"Try a guided demonstration"}</h2>
   <p>{session?session.seed.scenario.description:"Choose a realistic scenario with prefilled fictional profiles and records. Your normal sandbox stays separate."}</p>
  </div>
  <div className="af-presentation-controls">
   <label>Scenario<select value={choice} onChange={e=>setChoice(e.target.value)}>{presentationScenarios.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
   <button type="button" className="primary-wide-button" onClick={()=>session?confirmReset(()=>start(choice)):start(choice)}>{session?"Start selected scenario":"Start guided demo"}</button>
   {session?<div className="row-actions"><button type="button" className="secondary-button" onClick={()=>confirmReset(()=>{setChoice(session.seed.scenario.id);start(session.seed.scenario.id);})}>Reset scenario</button><button type="button" className="secondary-button" onClick={()=>confirmReset(()=>setSession(null))}>Return to sandbox</button></div>:null}
  </div>
  {session?<p className="field-help">Session only. Reloading or exiting discards guided-demo edits. Do not enter real information.</p>:null}
 </section>;
 // The map identity changes on reset and the React key forces a clean remount.
 return <PresentationStorage.Provider value={session?.store??null}><App key={session?"guided-"+revision:"sandbox"} demoSeed={session?.seed??null} presentationControl={control} onResetPresentation={session?()=>confirmReset(()=>start(session.seed.scenario.id)):undefined}/></PresentationStorage.Provider>;
}

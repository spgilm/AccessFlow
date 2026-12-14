/** Authentication and staff membership gate. Mount only for matching verified identity and membership; stale requests cannot admit a changed user. */
import {useEffect,useState} from "react";
import AuthPanel from "../staff/settings/AuthPanel.jsx";
import {getCurrentSession,getStaffMembership,isSupabaseConfigured,subscribeToAuthChanges,signInWithEmail,signUpWithEmail,signInWithGoogle,signOut} from "../../services/supabaseWorkspace.js";
import {staffAdmissionMatches,workspaceScope} from "../../utils/workspaceAdmission.js";

// Do not mount the full app until identity and membership are verified.
export default function WorkspaceAdmission({renderWorkspace}){
  const [session,setSession]=useState(null);
  const [ready,setReady]=useState(false);
  const [verification,setVerification]=useState(null);
  const [status,setStatus]=useState("");
  const [working,setWorking]=useState(false);
  const [revision,setRevision]=useState(0);
  const userId=session?.user?.id??null;
  // Subscribe before reading the session so a late initial response cannot overwrite an auth change.
  useEffect(()=>{
    let active=true,authChanged=false;
    const update=next=>{
      if(!active)return;
      setSession(next);
      setVerification(current=>current?.userId===next?.user?.id?current:null);
      setReady(true);
    };
    const unsubscribe=subscribeToAuthChanges(next=>{authChanged=true;update(next);});
    getCurrentSession().then(next=>{if(!authChanged)update(next);}).catch(()=>{
      if(active){setStatus("Unable to check the current session.");setReady(true);}
    });
    return ()=>{active=false;unsubscribe();};
  },[]);
  // Guard membership results by mount lifetime and request sequence; identity changes invalidate verification.
  useEffect(()=>{
    if(!userId)return;
    let active=true,sequence=0;
    async function verify(){
      const request=++sequence;
      try{
        const membership=await getStaffMembership(userId);
        if(active&&request===sequence)setVerification({userId,membership,error:null});
      }catch{
        if(active&&request===sequence)setVerification({userId,membership:null,error:"Membership could not be verified. Retry or sign out."});
      }
    }
    verify();
    // Recheck on window focus; database RLS governs every actual request.
    window.addEventListener("focus",verify);
    return ()=>{active=false;window.removeEventListener("focus",verify);};
  },[userId,revision]);
  /** Keep authentication errors visible and restore the working state even on rejection. */
  async function run(action){
    setWorking(true);setStatus("");
    try{await action();}
    catch(e){setStatus(e.message||"Authentication action failed.");}
    finally{setWorking(false);}
  }
  const membership=verification?.userId===userId?verification.membership:null;
  if(staffAdmissionMatches(session,membership)){
    return <div key={workspaceScope(membership)}>{renderWorkspace(session,membership)}</div>;
  }
  const configured=isSupabaseConfigured();
  const checking=Boolean(userId&&verification?.userId!==userId);
  return <main className="app-shell af-shell" aria-labelledby="workspace-admission-heading">
    <header className="focus-header"><p className="eyebrow">AccessFlow</p><h1 id="workspace-admission-heading">Staff workspace access</h1>
      <p>Fictional prototype only. An administrator must grant staff membership before workspace access. Member accounts are not yet supported on this origin.</p></header>
    {!ready||checking?<p role="status">Checking access…</p>:null}
    {verification?.userId===userId&&userId&&!membership?<p role="status">{verification.error??"This account has no staff membership in the configured organization."}</p>:null}
    <AuthPanel session={session} authStatus={status} isAuthWorking={working||!ready}
      onSignIn={(email,password)=>run(async()=>{const data=await signInWithEmail(email,password);setSession(data.session??null);})}
      onSignUp={(email,password)=>run(async()=>{const data=await signUpWithEmail(email,password);setSession(data.session??null);setStatus("Account created; administrator membership is still required.");})}
      onGoogleSignIn={configured&&import.meta.env.VITE_ENABLE_GOOGLE_AUTH==="true"?()=>run(signInWithGoogle):null}
      onSignOut={()=>run(async()=>{await signOut();setSession(null);setVerification(null);})}/>
    {userId&&!checking?<button type="button" className="secondary-button" onClick={()=>{setVerification(null);setRevision(n=>n+1);}}>Retry membership check</button>:null}
    <p className="field-help">Authenticated work stays in the current browser session until saved to the authorized workspace. Local demo and legacy records are never loaded here.</p>
  </main>;
}

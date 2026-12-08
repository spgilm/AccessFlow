import test from "node:test";
import assert from "node:assert/strict";
import { emptyFormWorkspace,normalizeFormWorkspace,saveDesignerDraft,publishTemplate,clearDesignerDraft } from "../src/utils/formWorkspace.js";
test("unfinished designer draft persists, but cannot be published until labels are valid",()=>{
 const candidate={id:"custom",version:1,title:"",questions:[{id:"q",label:"",type:"text"}]};
 let w=saveDesignerDraft(emptyFormWorkspace(),candidate);
 w=normalizeFormWorkspace(JSON.parse(JSON.stringify(w)));
 assert.deepEqual(w.designerDraft,candidate);
 assert.throws(()=>publishTemplate(w,candidate));
 const ready={...candidate,title:"Example",questions:[{...candidate.questions[0],label:"Notes"}]};
 w=publishTemplate(w,ready);
 assert.equal(w.designerDraft,null);
 assert.equal(w.templates[0].title,"Example");
});
test("invalid designer schema cannot be restored; explicit discard leaves published versions alone",()=>{
 const candidate={id:"custom",version:1,title:"Draft",questions:[{id:"q",label:"Question",type:"invalid"}]};
 assert.throws(()=>saveDesignerDraft(emptyFormWorkspace(),candidate));
 assert.equal(normalizeFormWorkspace({designerDraft:candidate}).designerDraft,null);
 const valid={...candidate,questions:[{...candidate.questions[0],type:"text"}]};
 const w=saveDesignerDraft(publishTemplate(emptyFormWorkspace(),valid),valid);
 const cleared=clearDesignerDraft(w);
 assert.equal(cleared.designerDraft,null);
 assert.equal(cleared.templates,w.templates);
});

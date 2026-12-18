// Real Chromium checks against both build modes. No npm browser library,
// external site, user data or Supabase credentials are required.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const executable = process.env.CHROME_BIN || ["google-chrome","chromium","chromium-browser"]
  .map(name=>spawnSync("which",[name],{encoding:"utf8"}).stdout?.trim())
  .find(Boolean);
assert.ok(executable,"Chrome/Chromium is required for browser tests");
const profile=await mkdtemp(join(tmpdir(),"accessflow-browser-"));
const output="artifacts/browser";
await mkdir(output,{recursive:true});
const origin="http://127.0.0.1:4173";
const server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"],{stdio:"inherit"});
const browser=spawn(executable,["--headless=new","--no-sandbox","--disable-dev-shm-usage",
  "--disable-background-networking","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
let socket;
async function poll(fn,label,timeout=20000) {
  const until=Date.now()+timeout;
  let last;
  while(Date.now()<until) {
    try { const value=await fn(); if(value)return value; }
    catch(error){last=error;}
    await delay(100);
  }
  throw Error("Timed out: "+label+(last?" ("+last.message+")":""));
}
try {
  await poll(async()=> (await fetch(origin)).ok,"Vite preview");
  const port=await poll(async()=> (await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0],"Chrome debugging port");
  const page=await poll(async()=> (await (await fetch("http://127.0.0.1:"+port+"/json/list")).json()).find(t=>t.type==="page"),"Chrome page");
  socket=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    socket.addEventListener("open",resolve,{once:true});
    socket.addEventListener("error",reject,{once:true});
  });
  let sequence=0;
  const pending=new Map();
  socket.addEventListener("message",event=>{
    const message=JSON.parse(event.data);
    const request=pending.get(message.id);
    if(!request)return;
    pending.delete(message.id);
    clearTimeout(request.timer);
    if(message.error)request.reject(Error(message.error.message));else request.resolve(message.result);
  });
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      const id=++sequence;
      const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method));},15000);
      pending.set(id,{resolve,reject,timer});
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression) {
    const result=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);
    return result.result.value;
  }
  async function click(selector,text) {
    const expression="(()=>{const el=[...document.querySelectorAll("+JSON.stringify(selector)+")].find(e=>e.textContent.trim()==="+JSON.stringify(text)+"&&e.getClientRects().length);if(!el)return false;el.click();return true})()";
    await poll(()=>evaluate(expression),"Click "+text);
  }
  async function openMemberSettings() {
    if(await evaluate("document.querySelector('.student-flow')?.dataset.memberPage==='settings'"))return;
    await evaluate("document.querySelector('#af-member-settings-button').click()");
    await poll(()=>evaluate("document.querySelector('.student-flow')?.dataset.memberPage==='settings'"),"member settings screen");
  }
  async function switchToStaff(){
    if(await evaluate("Boolean(document.querySelector('.student-flow'))"))await openMemberSettings();
    await click(".combined-toggle button","Staff Mode");
  }
  async function keyboardActivate(selector,label){
    await poll(()=>evaluate(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(selector)})].find(e=>e.getClientRects().length&&!e.disabled&&e.textContent.trim()===${JSON.stringify(label)});if(!b)return false;b.focus();return document.activeElement===b;})()`),"focus "+label);
    await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r",windowsVirtualKeyCode:13});
    await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  }
  const sizes=[[320,568],[390,844],[844,390],[768,1024],[1080,1872],[1440,900]];
  const resize=async(width,height)=>{
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false,screenOrientation:{type:height>width?"portraitPrimary":"landscapePrimary",angle:height>width?0:90}});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  };
  const setInput=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event("input",{bubbles:true}));})()`);
  // Populated state audit across all six viewport sizes.
  const auditExpanded=async(name,selector,minimum=1)=>{
    for(const [width,height] of sizes){
      await resize(width,height);
      const g=await evaluate(`(()=>{
        const panel=document.querySelector(${JSON.stringify(selector)});
        const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";
        const controls=[...panel.querySelectorAll('button,input,select,textarea,summary')].filter(visible);
        const offenders=[...panel.querySelectorAll('button,input,select,textarea,fieldset,legend,summary,.visual-library-card,.first-then-card')].filter(e=>visible(e)&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>({tag:e.tagName,text:(e.textContent||e.getAttribute("aria-label")||"").trim().slice(0,70),width:e.clientWidth,scroll:e.scrollWidth})).filter(e=>!['INPUT','SELECT','TEXTAREA'].includes(e.tag)).slice(0,12);
        return {controls:controls.length,overflow:panel.scrollWidth-panel.clientWidth,documentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,offenders};
      })()`);
      console.log("AUDIT populated",name,width,height,JSON.stringify(g));
      assert.ok(g.controls>=minimum&&g.overflow<=2&&g.documentOverflow<=2&&g.offenders.length===0,JSON.stringify({name,width,height,...g}));
      const shot=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(join(output,"populated-"+name+"-"+width+"x"+height+".png"),Buffer.from(shot.data,"base64"));
    }
  };
  await send("Page.navigate",{url:origin});
  if(process.env.ACCESSFLOW_TEST_WORKSPACE==="1"){
    await poll(()=>evaluate("Boolean(document.querySelector('#workspace-admission-heading'))"),"workspace admission");
    await evaluate("localStorage.setItem('accessflow.profiles.v5','legacy-test');localStorage.setItem('accessflow.public-demo.v1:accessflow.profiles.v5','demo-test')");
    await send("Page.reload",{ignoreCache:true});
    await poll(()=>evaluate("Boolean(document.querySelector('#workspace-admission-heading'))"),"workspace admission after reload");
    assert.equal(await evaluate("Boolean(document.querySelector('.student-flow,.af-staff-workspace'))"),false);
    assert.equal(await evaluate("localStorage.getItem('accessflow.profiles.v5')"),"legacy-test");
    assert.equal(await evaluate("localStorage.getItem('accessflow.public-demo.v1:accessflow.profiles.v5')"),"demo-test");
    assert.match(await evaluate("document.body.innerText"),/Supabase not configured/);
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"workspace-no-membership.png"),Buffer.from(shot.data,"base64"));
    console.log("PASS non-demo admission denies unconfigured access and preserves existing storage");
  } else {
  await poll(()=>evaluate("Boolean(document.querySelector('.student-flow'))"),"member workspace");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-member-demo-settings,.af-member-settings-page'))"),false,"administrative controls are absent from ordinary member routes");
  assert.ok(await evaluate("document.querySelectorAll('.af-member-primary-routes button .af-member-illustration svg').length>=4"));
  await auditExpanded("member-header-display",".af-member-quick-display",3);
  await auditExpanded("member-persistent-support",".af-member-return-bar",4);
  await resize(390,844);
  await evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");
  const support=await evaluate("(()=>{const r=document.querySelector('.af-member-return-bar').getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:innerHeight,position:getComputedStyle(document.querySelector('.af-member-return-bar')).position}})()");
  assert.equal(support.position,"sticky");assert.ok(support.top>=-1&&support.bottom<=support.height,JSON.stringify(support));
  await openMemberSettings();
  await poll(()=>evaluate("document.activeElement.id==='af-member-settings-heading'"),"settings heading focus");
  assert.equal(await evaluate("document.querySelector('.af-member-route-content').hidden&&document.querySelector('.af-member-route-content').inert"),true);
  await auditExpanded("member-dedicated-settings",".af-member-settings-page",7);
  await auditExpanded("member-demo-settings",".af-member-demo-settings",2);
  await auditExpanded("member-preference-preview",".af-member-settings-page",9);
  assert.equal(await evaluate("document.querySelector('.af-member-settings-page .af-preference-preview').dataset.singleStep"),"false");
  await evaluate("[...document.querySelectorAll('.af-settings-options button')].find(b=>b.textContent.includes('Show one step at a time')).click()");
  await poll(()=>evaluate("document.querySelector('.af-member-settings-page .af-preference-preview').dataset.singleStep==='true'"),"member one-step preference preview");
  assert.equal(await evaluate("document.querySelectorAll('.af-member-settings-page .af-preview-step').length"),1);
  await auditExpanded("member-preference-preview-one-step",".af-member-settings-page",9);
  await evaluate("document.querySelector('.af-member-quick-display .theme-segment-button').click()");
  await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark settings preview");
  await auditExpanded("member-preference-preview-dark",".af-member-settings-page",9);
  await evaluate("document.querySelector('.af-member-quick-display .theme-segment-button').click()");
  await poll(()=>evaluate("document.documentElement.dataset.theme==='light'"),"light settings restored");
  await evaluate("[...document.querySelectorAll('.af-settings-options button')].find(b=>b.textContent.includes('Show one step at a time')).click()");
  await poll(()=>evaluate("document.querySelectorAll('.af-member-settings-page .af-preview-step').length===2"),"member preference restored");
  await evaluate("document.querySelector('.af-member-quick-display button[aria-label=\"Larger text\"]').click()");
  await poll(()=>evaluate("document.querySelector('.student-flow').classList.contains('af-member-reading-large')"),"larger text applied");
  await auditExpanded("member-settings-large-text",".af-member-settings-page",7);
  await evaluate("document.querySelector('.af-member-quick-display button[aria-label=\"Larger text\"]').click()");
  await poll(()=>evaluate("!document.querySelector('.student-flow').classList.contains('af-member-reading-large')"),"larger text reversed");
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("document.activeElement.id==='af-member-settings-button'&&!document.querySelector('.af-member-route-content').hidden"),"settings return focus");
  console.log("PASS dedicated settings, quick display and persistent navigation");
  await auditExpanded("member-primary-navigation",".af-member-primary-routes",4);
  await auditExpanded("member-illustrated-home-navigation",".af-member-navigation",6);
  await auditExpanded("member-secondary-navigation",".af-member-extra-routes",2);
  assert.equal(await evaluate("document.querySelectorAll('.af-member-navigation button[data-member-route][aria-pressed=true]').length"),1);
  await click(".workflow-tabs button","Add");
  await poll(()=>evaluate("Boolean(document.querySelector('.student-choice-screen .small-empty-state'))"),"empty activity choice panel");
  // Same synthetic fixture, viewport and paired route transitions on every run.
  // Measure in the browser clock through the second animation frame; includes
  // event dispatch, React commit and frame scheduling, not actual user latency.
  await resize(1440,900);
  const performanceSamples=await evaluate(`(async()=>{
    const samples={board:[],choose:[]};
    const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    async function transition(route){
      const button=[...document.querySelectorAll('.af-member-navigation button[data-member-route]')].find(b=>b.dataset.memberRoute===route&&b.getClientRects().length);
      if(!button)throw Error("Missing performance route: "+route);
      const start=performance.now();
      button.click();
      await nextFrame();await nextFrame();
      if(document.querySelector('.student-flow')?.dataset.memberPage!==route)throw Error("Route did not commit: "+route);
      return {ms:performance.now()-start,elements:document.querySelectorAll('.student-flow *').length};
    }
    for(let i=0;i<2;i++){await transition("board");await transition("choose");}
    const heap = () => typeof performance.memory?.usedJSHeapSize === "number"
      ? performance.memory.usedJSHeapSize : null;
    async function measurePairs(result) {
      result.heapSamples = [heap()];
      for (let i = 0; i < 7; i++) {
        result.board.push(await transition("board"));
        result.choose.push(await transition("choose"));
        result.heapSamples.push(heap());
      }
      return result;
    }
    const first = await measurePairs(samples);
    const heapSamples = first.heapSamples;
    delete samples.heapSamples;
    const repeat = await measurePairs({board: [], choose: []});
    return {width:innerWidth,height:innerHeight,theme:document.documentElement.dataset.theme??null,measurement:"programmatic native click to second animation frame",warmupPairs:2,samples,heapSamples,repeat,heapSampleBytes:typeof performance.memory?.usedJSHeapSize==="number"?performance.memory.usedJSHeapSize:null};
  })()`);
  assert.equal(performanceSamples.samples.board.length,7);
  assert.equal(performanceSamples.samples.choose.length,7);
  assert.equal(performanceSamples.heapSamples.length,8);
  assert.equal(performanceSamples.repeat.board.length,7);
  assert.equal(performanceSamples.repeat.choose.length,7);
  assert.equal(performanceSamples.repeat.heapSamples.length,8);
  console.log("PROFILE member-route-transitions",JSON.stringify(performanceSamples));
  await writeFile(join(output,"member-route-performance.json"),JSON.stringify(performanceSamples,null,2));
  // Measure retained heap after explicit collection separately from the latency profile.
  async function collectedHeap() {
    await send("HeapProfiler.collectGarbage");
    const usage = await send("Runtime.getHeapUsage");
    assert.ok(Number.isFinite(usage.usedSize) && usage.usedSize > 0);
    return { usedSize: usage.usedSize, totalSize: usage.totalSize };
  }
  const retainedHeap = [await collectedHeap()];
  for (let block = 0; block < 4; block++) {
    for (let pair = 0; pair < 7; pair++) {
      for (const route of ["board", "choose"]) {
        await evaluate(`(async () => {
          const button = [...document.querySelectorAll('.af-member-navigation button[data-member-route]')]
            .find(entry => entry.dataset.memberRoute === ${JSON.stringify(route)} && entry.getClientRects().length);
          if (!button) throw Error("Missing heap profiling route");
          button.click();
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          if (document.querySelector('.student-flow')?.dataset.memberPage !== ${JSON.stringify(route)}) {
            throw Error("Heap profiling route did not commit");
          }
        })()`);
      }
    }
    retainedHeap.push(await collectedHeap());
  }
  console.log("PROFILE retained-heap", JSON.stringify({ pairsPerBlock: 7, samples: retainedHeap }));
  await writeFile(join(output, "member-retained-heap.json"), JSON.stringify(retainedHeap, null, 2));
  await poll(()=>evaluate("Boolean(document.querySelector('.student-choice-screen .small-empty-state'))"),"empty activity choice panel after profiling");
  for(const theme of ["light","dark"]) {
    const current=await evaluate("document.documentElement.dataset.theme");
    if(current!==theme) {
      await poll(()=>evaluate("(()=>{const b=document.querySelector('.theme-segment-button');if(!b)return false;b.click();return true})()"),"theme toggle");
      await poll(async()=>await evaluate("document.documentElement.dataset.theme")===theme,"theme applied");
    }
    for(const width of [390,768,1440]) {
      await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
      await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
      const geometry=await evaluate(`(()=>{
        const panel=document.querySelector('.student-choice-screen');
        const header=panel.querySelector('.focus-header');
        const empty=panel.querySelector('.small-empty-state');
        const p=panel.getBoundingClientRect(),h=header.getBoundingClientRect(),e=empty.getBoundingClientRect();
        return {left:h.left-p.left,top:h.top-p.top,right:p.right-h.right,
          emptyLeft:e.left-p.left,emptyRight:p.right-e.right,bottom:p.bottom-e.bottom,
          gap:e.top-h.bottom,overflow:panel.scrollWidth-panel.clientWidth};
      })()`);
      for(const key of ["left","top","right","emptyLeft","emptyRight","bottom","gap"]) {
        assert.ok(geometry[key]>=12,theme+" "+width+" "+key+" inset: "+geometry[key]);
      }
      assert.ok(geometry.overflow<=1,theme+" "+width+" panel overflow: "+geometry.overflow);
      const shot=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(join(output,"add-"+theme+"-"+width+".png"),Buffer.from(shot.data,"base64"));
      console.log("PASS member Add geometry",theme,width,JSON.stringify(geometry));
    }
  }
  // Inspect persisted fictional support history, not just visual feedback.
  const sandboxSupportEvents=()=>evaluate("JSON.parse(localStorage.getItem('accessflow.public-demo.v1:accessflow.profiles.v5'))[0].supportEvents??[]");
  const originalSupport=await sandboxSupportEvents();
  await click(".workflow-tabs button","Talk");
  await poll(()=>evaluate("Boolean(document.querySelector('.choice-board-grid button'))"),"AAC draft privacy");
  await evaluate("Array.from(document.querySelectorAll('.choice-board-grid button')).find(b=>b.getAttribute('aria-label').toLowerCase()==='add no to message').click()");
  await poll(()=>evaluate("document.querySelector('.aac-message-display').textContent.includes('No')"),"private draft word");
  assert.deepEqual(await sandboxSupportEvents(),originalSupport);
  await openMemberSettings();
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("document.querySelector('.student-flow').dataset.memberPage==='board'&&document.querySelector('.aac-message-display').textContent.includes('No')"),"draft kept through settings");
  await keyboardActivate(".aac-message-actions button","Clear");
  await poll(()=>evaluate("document.querySelector('.aac-message-display').textContent==='Choose words'"),"keyboard Clear empties message");
  await poll(()=>evaluate("document.activeElement.classList.contains('choice-board-button')"),"clear restores AAC vocabulary focus");
  assert.deepEqual(await sandboxSupportEvents(),originalSupport);
  await evaluate("Array.from(document.querySelectorAll('.choice-board-grid button')).find(b=>b.getAttribute('aria-label').toLowerCase()==='add no to message').click()");
  await click(".aac-message-actions button","Say");
  await poll(async()=> (await sandboxSupportEvents()).length===originalSupport.length+1,"one intentional AAC message");
  const communicated=await sandboxSupportEvents();
  assert.deepEqual(communicated.slice(0,-1),originalSupport);
  assert.equal(communicated.at(-1).type,"board-message");
  assert.equal(communicated.at(-1).label.toLowerCase(),"no");
  await click(".aac-message-actions button","Clear");
  assert.deepEqual(await sandboxSupportEvents(),communicated);
  console.log("PASS private AAC draft, settings return, explicit communication and retained history");
  await click(".workflow-tabs button","Play");
  await auditExpanded("play-world-picker",".af-world-picker",3);
  await click(".af-world-picker button","My shop");
  await click(".af-shop-items button","Apple $2");
  await click(".af-shop-items button","Bread $3");
  assert.ok(await evaluate("document.querySelector('.af-world-balance').textContent.includes('$5')"));
  await auditExpanded("play-world-shop",".af-shop",8);
  await keyboardActivate(".af-world-actions button","Pay");
  await poll(()=>evaluate("document.activeElement.textContent.trim()==='Shop again'"),"shop checkout focus");
  await poll(()=>evaluate("document.querySelector('.af-world-result').textContent.includes('Change: $5')"),"pretend shop change");
  await click(".af-world-back","Back");
  await click(".af-world-picker button","My garden");
  await keyboardActivate(".af-garden-tools button","Plant Sunflower");
  await poll(()=>evaluate("document.activeElement.getAttribute('aria-label')==='Water'"),"garden planting focus");
  await click(".af-garden-tools button","Water");
  await click(".af-garden-tools button","Water");
  await poll(()=>evaluate("document.querySelector('.af-garden .af-world-result')?.textContent.includes('Your flower grew')"),"pretend flower grows");
  await auditExpanded("play-world-garden",".af-garden",6);
  await click(".af-world-back","Back");
  await click(".af-world-picker button","Make a picture");
  await click(".af-mosaic-palette button","Heart");
  await evaluate("document.querySelector('.af-mosaic-board button').click()");
  assert.equal(await evaluate("document.querySelector('.af-mosaic-board button').dataset.shape"),"heart");
  await auditExpanded("play-world-mosaic",".af-mosaic",14);
  await click(".af-mosaic .af-world-actions button","Undo last change");
  assert.equal(await evaluate("document.querySelector('.af-mosaic-board button').dataset.shape"),"empty");
  await evaluate("document.querySelector('.af-mosaic-board button').click()");
  assert.equal(await evaluate("document.querySelector('.af-mosaic-board button').dataset.shape"),"heart");
  await click(".af-mosaic-palette button","Erase");
  await evaluate("document.querySelector('.af-mosaic-board button').click()");
  assert.equal(await evaluate("document.querySelector('.af-mosaic-board button').dataset.shape"),"empty");
  await click(".af-world-back","Back");
  await click(".af-more-worlds","More play worlds");
  await auditExpanded("extra-play-world-picker",".af-extra-world-picker",9);
  await click(".af-extra-world-picker button","Pizza kitchen");
  await click(".af-pizza .af-world-tiles button","Cheese");
  await click(".af-pizza .af-world-tiles button","Tomato");
  assert.ok(await evaluate("document.querySelector('.af-pizza-preview').getAttribute('aria-label').includes('Cheese, Tomato')"));
  assert.equal(await evaluate("document.querySelectorAll('.af-pizza-preview [data-topping]').length"),10,"pizza toppings appear in actual illustrated scene");
  await auditExpanded("extra-play-pizza",".af-pizza",6);
  await keyboardActivate(".af-pizza .af-world-actions button","Bake");
  await poll(()=>evaluate("document.activeElement.textContent.trim()==='New pizza'"),"pizza bake focus");
  await poll(()=>evaluate("document.querySelector('.af-pizza [role=status]').textContent.includes('Pizza ready')"),"pizza baked");
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Music maker");
  await click(".af-note-keys button","C");
  await click(".af-note-keys button","G");
  assert.equal(await evaluate("document.querySelector('.af-note-sequence').textContent"),"CG");
  await auditExpanded("extra-play-music",".af-music",6);
  await click(".af-music button","Sound off");
  await openMemberSettings();
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("[...document.querySelectorAll('.af-music button')].some(b=>b.textContent==='Sound off'&&b.getAttribute('aria-pressed')==='false')"),"music muted after settings");
  assert.equal(await evaluate("document.querySelector('.af-note-sequence').textContent"),"CG");
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","My pet");
  await click(".af-pet button","Feed");
  assert.equal(await evaluate("document.querySelector('.af-pet [role=status]').textContent"),"Crunch!");
  assert.equal(await evaluate("document.querySelector('.af-pet [data-pet-action]').dataset.petAction"),"feed");
  await evaluate("document.querySelector('.af-pet .af-scene-options').open=true");
  await click(".af-pet .af-scene-options button","Gray");
  assert.equal(await evaluate("document.querySelector('.af-pet [data-coat]').dataset.coat"),"gray");
  await auditExpanded("extra-play-pet",".af-pet",4);
  await auditExpanded("extra-play-pet-customization",".af-pet .af-scene-options",4);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Bus adventure");
  await click(".af-bus button","Next stop");
  assert.equal(await evaluate("document.querySelector('.af-bus [role=status]').textContent"),"Library");
  assert.equal(await evaluate("document.querySelector('.af-bus .af-travel-scene').dataset.destination"),"library");
  await auditExpanded("extra-play-bus",".af-bus",3);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","My room");
  await click(".af-room .af-world-tiles button","Lamp");
  await evaluate("document.querySelector('.af-room-board button').click()");
  assert.equal(await evaluate("document.querySelector('.af-room-board button').dataset.item"),"lamp");
  await evaluate("document.querySelector('.af-room .af-scene-options').open=true");
  await click(".af-room .af-scene-options button","Green");
  assert.equal(await evaluate("document.querySelector('.af-room-board').dataset.roomTheme"),"green");
  await auditExpanded("extra-play-room",".af-room",10);
  await auditExpanded("extra-play-room-customization",".af-room .af-scene-options",4);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Picture pairs");
  await evaluate("document.querySelectorAll('.af-pairs-board button')[0].click();document.querySelectorAll('.af-pairs-board button')[5].click()");
  await poll(()=>evaluate("document.querySelectorAll('.af-pairs-board button[data-matched=true]').length===2"),"picture pair matched");
  await auditExpanded("extra-play-pairs",".af-pairs",10);
  await evaluate("document.querySelectorAll('.af-pairs-board button')[1].click()");
  await keyboardActivate(".af-pairs button","Turn cards back");
  assert.equal(await evaluate("document.querySelectorAll('.af-pairs-board button[data-revealed=true]').length"),2);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Coloring studio");
  await click(".af-coloring .af-world-tiles button","Pink");
  await evaluate("document.querySelector('.af-color-board button').click()");
  assert.equal(await evaluate("document.querySelector('.af-color-board button').dataset.paint"),"pink");
  assert.equal(await evaluate("document.querySelector('.af-color-preview [data-part=\\\"0\\\"]').getAttribute('fill')"),"#F5BDD5");
  await auditExpanded("extra-play-coloring",".af-coloring",12);
  assert.equal(await evaluate("document.querySelector('.af-color-board button[aria-label^=Kite] .af-member-illustration')?.dataset.art"),"kite");
  assert.equal(await evaluate("document.querySelector('.af-color-board button[aria-label^=Tree] .af-member-illustration')?.dataset.art"),"tree");
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","My café");
  await click(".af-cafe .af-world-tiles button","Drink");
  await click(".af-cafe .af-world-tiles button","Toast");
  await auditExpanded("extra-play-cafe",".af-cafe",6);
  await keyboardActivate(".af-cafe .af-world-actions button","Serve");
  await poll(()=>evaluate("document.activeElement.textContent.trim()==='New order'"),"cafe serve focus");
  assert.equal(await evaluate("document.querySelector('.af-cafe [role=status]').textContent"),"Order served!");
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","My town");
  await click(".af-town .af-world-tiles button","Park");
  await click(".af-town .af-world-actions button","Walk");
  assert.equal(await evaluate("document.querySelector('.af-town [role=status]').textContent"),"Walk");
  assert.equal(await evaluate("document.querySelector('.af-town .af-travel-scene').dataset.destination"),"park");
  assert.equal(await evaluate("document.querySelector('.af-town .af-travel-scene').dataset.activity"),"Walk");
  await auditExpanded("extra-play-town",".af-town",7);
  await evaluate("document.querySelector('.af-town').scrollIntoView({block:'start'})");
  await auditExpanded("extra-play-town-focused",".af-town",7);
  assert.equal(await evaluate("document.querySelector('.af-town .af-world-actions button[aria-pressed=true] [data-art]').dataset.art"),"shoe");
  await keyboardActivate(".af-town .af-world-actions button","Clear activity");
  assert.equal(await evaluate("document.querySelector('.af-town [role=status]').textContent"),"Where shall we go?");
  await auditExpanded("town-voluntary-clear",".af-town",8);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Laundry room");
  await poll(()=>evaluate("document.querySelector('.af-laundry [role=status]')?.textContent==='Shirt: Dirty clothes'"),"laundry opens fresh");
  await click(".af-laundry .af-world-actions button","Put in basket");
  await poll(()=>evaluate("document.querySelector('.af-laundry [role=status]').textContent==='Shirt: In basket'"),"laundry move");
  await click(".af-laundry .af-world-actions button","Pretend wash");
  await poll(()=>evaluate("document.querySelector('.af-laundry [role=status]').textContent==='Shirt: Pretend washed'"),"laundry pretend wash");
  await click(".af-laundry .af-world-actions button","Undo last move");
  assert.equal(await evaluate("document.querySelector('.af-laundry [role=status]').textContent"),"Shirt: In basket");
  await auditExpanded("extra-play-laundry",".af-laundry",7);
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button","Laundry room");
  await poll(()=>evaluate("document.querySelector('.af-laundry [role=status]')?.textContent==='Shirt: Dirty clothes'"),"laundry resets on voluntary exit");
  await click(".af-world-back","Back");
  await click(".af-extra-world-picker button", "Plan an outing");
  await poll(() => evaluate("document.querySelector('.af-outing [role=status]')?.textContent === 'Plan · Choose a place'"), "new outing");
  await click(".af-outing .af-world-tiles button", "Library");
  await click(".af-outing .af-world-actions button", "Next step");
  await click(".af-outing .af-world-tiles button", "Water");
  await click(".af-outing .af-world-actions button", "Next step");
  await click(".af-outing .af-world-tiles button", "Quiet space");
  await poll(() => evaluate("document.querySelector('.af-outing-summary').textContent.includes('Quiet space')"), "outing accommodation");
  await auditExpanded("extra-play-outing-preparation", ".af-outing", 9);
  await keyboardActivate(".af-outing .af-world-actions button","Take a break");
  await poll(()=>evaluate("document.activeElement.getAttribute('aria-label')==='Resume'"),"outing break focus");
  await poll(() => evaluate("document.querySelector('.af-outing [role=status]').textContent === 'Resume when you want.'"), "voluntary outing break");
  await click(".af-outing .af-world-actions button", "Resume");
  await click(".af-outing .af-world-actions button", "Next step");
  await poll(() => evaluate("document.querySelector('.af-outing [role=status]').textContent === 'Visit · Library'"), "pretend visit");
  await click(".af-outing .af-world-actions button", "Undo last change");
  await poll(() => evaluate("document.querySelector('.af-outing [role=status]').textContent === 'Get ready · Library'"), "undo outing visit");
  await click(".af-world-back", "Back");
  await click(".af-extra-world-picker button", "Plan an outing");
  await poll(() => evaluate("document.querySelector('.af-outing [role=status]').textContent === 'Plan · Choose a place'"), "outing resets on exit");
  await click(".af-world-back", "Back");
  await click(".af-extra-world-picker button", "Pack a lunch");
  await poll(() => evaluate("document.querySelector('.af-lunch [role=status]')?.textContent === 'Choose what to pack'"), "fresh lunch");
  await click(".af-lunch .af-world-tiles button span:not([aria-hidden])", "Lunch bag");
  await click(".af-lunch .af-world-tiles button span:not([aria-hidden])", "Apple");
  await click(".af-lunch .af-world-tiles button span:not([aria-hidden])", "Water");
  await poll(() => evaluate("document.querySelector('.af-lunch h4').textContent === 'Lunch bag' && document.querySelector('.af-lunch').textContent.includes('Inside: Apple, Water')"), "packed lunch in selected bag");
  await auditExpanded("extra-play-lunch", ".af-lunch", 10);
  await click(".af-lunch .af-world-actions button", "Close lunch");
  await poll(() => evaluate("document.querySelector('.af-lunch [role=status]').textContent === 'Lunch packed'"), "closed lunch");
  await click(".af-lunch .af-world-actions button", "Take a break");
  await poll(() => evaluate("document.querySelector('.af-lunch [role=status]').textContent === 'Resume when you want.'"), "lunch break");
  await click(".af-lunch .af-world-actions button", "Resume");
  await click(".af-lunch .af-world-actions button", "Open lunch");
  await click(".af-lunch .af-world-tiles button span:not([aria-hidden])", "Apple");
  await poll(() => evaluate("document.querySelector('.af-lunch').textContent.includes('Inside: Water')"), "remove packed item");
  await click(".af-lunch .af-world-actions button", "Undo last change");
  await poll(() => evaluate("document.querySelector('.af-lunch').textContent.includes('Inside: Apple, Water')"), "undo lunch change");
  await click(".af-world-back", "Back");
  await click(".af-extra-world-picker button", "Pack a lunch");
  await poll(() => evaluate("document.querySelector('.af-lunch').textContent.includes('Inside: Nothing packed')"), "fresh lunch on re-entry");
  await click(".af-world-back", "Back");
  await click(".af-more-worlds","Fewer worlds");
  await evaluate("document.querySelector('.af-member-practice').open=true");
  await auditExpanded("member-practice-topics",".af-practice-topics",8);
  const beforeSnackStorage=await evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))");
  await keyboardActivate(".af-practice-topics button","Plan a snack");
  await poll(()=>evaluate("document.activeElement?.textContent==='Choose a snack'"),"snack opening focus");
  await auditExpanded("member-snack-choice",".af-snack-practice",4);
  await click(".af-snack-choices button","Apple");
  assert.equal(await evaluate("document.querySelector('.af-snack-choices button[aria-pressed=true]').textContent.trim()"),"Apple");
  await keyboardActivate(".af-snack-practice button","Next step");
  await poll(()=>evaluate("document.activeElement?.textContent==='Choose a drink'"),"snack next step focus");
  await click(".af-snack-choices button","Water");
  await keyboardActivate(".af-snack-practice button","Next step");
  await poll(()=>evaluate("document.activeElement?.textContent==='Your pretend snack'"),"snack summary focus");
  assert.match(await evaluate("document.querySelector('.af-snack-result').textContent"),/Apple.*Water/);
  await auditExpanded("member-snack-summary",".af-snack-practice",3);
  await click(".af-snack-practice button","Previous step");
  await click(".af-snack-practice button","Previous step");
  await click(".af-snack-choices button","Bread");
  await click(".af-snack-practice button","Next step");
  await click(".af-snack-practice button","Next step");
  assert.match(await evaluate("document.querySelector('.af-snack-result').textContent"),/Bread.*Water/);
  await keyboardActivate(".af-snack-practice button","Stop practice");
  await poll(()=>evaluate("document.activeElement?.textContent.trim()==='Plan a snack'"),"snack exit focus");
  assert.equal(await evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))"),beforeSnackStorage,"practice does not persist choices or records");
  await click(".af-practice-topics button","Plan a snack");
  assert.equal(await evaluate("document.querySelectorAll('.af-snack-choices button[aria-pressed=true]').length"),0,"new session has no selection");
  await click(".af-snack-practice button","Next step");
  await click(".af-snack-practice button","Next step");
  assert.equal(await evaluate("document.querySelectorAll('.af-snack-result dd')[0].textContent"),"Not chosen");
  await click(".af-snack-practice button","Stop practice");
  // Every added pretend plan is keyboard reachable, reversible and session-local.
  const beforePlansStorage=await evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))");
  for(const [title,first,option,second,other,result] of [
    ["Plan an appointment","Choose a reminder","Use a calendar","Choose what to bring","Notes","Your pretend appointment plan"],
    ["Make a shopping plan","Choose an item","Bread","Choose shopping support","Ask for help","Your pretend shopping plan"],
    ["Get ready for work","Choose how to get ready","Check the schedule","Choose what to pack","Water","Your pretend work plan"],
  ]){
    const tag=title.toLowerCase().replaceAll(" ","-");
    await keyboardActivate(".af-practice-topics button",title);
    await poll(()=>evaluate(`document.activeElement?.textContent===${JSON.stringify(first)}`),"plan opening focus "+title);
    assert.equal(await evaluate("document.querySelectorAll('.af-plan-choices button').length"),2);
    assert.equal(await evaluate("document.querySelectorAll('.af-plan-choices button svg').length"),2);
    await auditExpanded("practice-"+tag+"-first",".af-plan-practice",6);
    await keyboardActivate(".af-plan-choices button",option);
    await poll(()=>evaluate(`document.querySelector('.af-plan-choices button[aria-pressed=true]')?.textContent.trim()===${JSON.stringify(option)}`),"selected plan choice");
    await keyboardActivate(".af-plan-practice button","Next step");
    await poll(()=>evaluate(`document.activeElement?.textContent===${JSON.stringify(second)}`),"plan next step focus");
    await keyboardActivate(".af-plan-choices button",other);
    await keyboardActivate(".af-plan-practice button","Skip this step");
    await poll(()=>evaluate(`document.activeElement?.textContent===${JSON.stringify(result)}`),"plan summary focus");
    assert.deepEqual(await evaluate("[...document.querySelectorAll('.af-plan-result dd')].map(e=>e.textContent.trim())"),[option,"Not chosen"]);
    await auditExpanded("practice-"+tag+"-summary",".af-plan-practice",3);
    await keyboardActivate(".af-plan-practice button","Previous step");
    await keyboardActivate(".af-plan-choices button",other);
    await keyboardActivate(".af-plan-practice button","Next step");
    assert.deepEqual(await evaluate("[...document.querySelectorAll('.af-plan-result dd')].map(e=>e.textContent.trim())"),[option,other]);
    await keyboardActivate(".af-plan-practice button","Start over");
    await poll(()=>evaluate(`document.activeElement?.textContent===${JSON.stringify(first)}`),"plan restart focus");
    assert.equal(await evaluate("document.querySelectorAll('.af-plan-choices button[aria-pressed=true]').length"),0);
    await keyboardActivate(".af-plan-practice button","Stop practice");
    await poll(()=>evaluate(`document.activeElement?.textContent.trim()===${JSON.stringify(title)}`),"plan return focus");
    await click(".af-practice-topics button",title);
    assert.equal(await evaluate("document.querySelectorAll('.af-plan-choices button[aria-pressed=true]').length"),0);
    await click(".af-plan-practice button","Stop practice");
  }
  assert.equal(await evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))"),beforePlansStorage,"all practice plans remain private");
  const planTheme=await evaluate("document.documentElement.dataset.theme");
  if(planTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark practice");}
  await click(".af-practice-topics button","Plan an appointment");
  await auditExpanded("practice-appointment-dark",".af-plan-practice",6);
  await click(".af-plan-practice button","Stop practice");
  if(planTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(planTheme)}`),"restore practice theme");}
  console.log("PASS three illustrated plans with private choices, skip, back, reset and focus recovery");
  await keyboardActivate(".af-practice-topics button","Money");
  await poll(()=>evaluate("document.activeElement?.textContent==='Money'"),"practice quiz opening focus");
  await auditExpanded("member-practice-money",".af-practice-question",7);
  await click(".af-practice-choices button","$2");
  await poll(()=>evaluate("document.querySelector('.af-practice-question [role=status]').textContent.includes('leaves $2')"),"fictional money practice feedback");
  await keyboardActivate(".af-practice-actions button","Choose another topic");
  await poll(()=>evaluate("document.activeElement?.textContent.trim()==='Money'"),"practice quiz exit focus");
  await click(".af-practice-topics button","My boundaries");
  await auditExpanded("member-practice-boundaries",".af-practice-question",7);
  await click(".af-practice-actions button","Stop practice");
  await click(".af-practice-topics button","Getting around");
  await auditExpanded("member-practice-community",".af-practice-question",7);
  await click(".af-practice-actions button","Stop practice");
  await click(".af-practice-topics button","Laundry");
  await auditExpanded("member-practice-laundry",".af-practice-question",7);
  await click(".af-practice-choices button","In a laundry basket");
  await poll(()=>evaluate("document.querySelector('.af-practice-question [role=status]').textContent.includes('keep dirty clothes together')"),"laundry practice feedback");
  await click(".af-practice-actions button","Stop practice");
  // Optional practice speech: use an isolated synthetic engine, never audible output.
  await openMemberSettings();
  const spokenPref="(()=>[...document.querySelectorAll('.af-settings-options button')].find(b=>b.textContent.includes('Offer read step button')))()";
  const wasSpoken=await evaluate(spokenPref+".getAttribute('aria-pressed')==='true'");
  if(!wasSpoken)await evaluate(spokenPref+".click()");
  await click(".af-member-settings-page button","Back to my activity");
  await evaluate("document.querySelector('.af-member-practice').open=true");
  await click(".af-practice-topics button","Plan a snack");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-practice-speech button:not([disabled])'))"),"optional prompt reader enabled");
  await evaluate(`(()=>{const oldEngine=Object.getOwnPropertyDescriptor(window,"speechSynthesis"),oldUtterance=Object.getOwnPropertyDescriptor(window,"SpeechSynthesisUtterance");
    const probe={spoken:[],cancelled:0,oldEngine,oldUtterance};
    window.__practiceSpeechProbe=probe;
    Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{speak:u=>probe.spoken.push(u.text),cancel:()=>probe.cancelled++}});
    Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class{constructor(text){this.text=text;}}});
  })()`);
  try{
    await keyboardActivate(".af-practice-speech button","Read prompt");
    await poll(()=>evaluate("window.__practiceSpeechProbe.spoken.length===1"),"explicit practice prompt spoken once");
    assert.match(await evaluate("window.__practiceSpeechProbe.spoken[0]"),/Choose a snack.*Apple.*Bread/);
    await evaluate("document.querySelector('.af-member-practice').open=false");
    await poll(()=>evaluate("window.__practiceSpeechProbe.cancelled===1&&document.querySelector('.af-practice-speech button').disabled"),"closed disclosure cancels prompt");
    await evaluate("document.querySelector('.af-member-practice').open=true");
    await poll(()=>evaluate("!document.querySelector('.af-practice-speech button').disabled"),"reopened practice prompt available");
    assert.equal(await evaluate("window.__practiceSpeechProbe.spoken.length"),1);
    await auditExpanded("member-practice-optional-speech",".af-snack-practice",6);
    await keyboardActivate(".af-practice-speech button","Read prompt");
    await poll(()=>evaluate("window.__practiceSpeechProbe.spoken.length===2"),"second explicit read");
    try{
      await evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'))");
      await poll(()=>evaluate("window.__practiceSpeechProbe.cancelled===2&&document.querySelector('.af-practice-speech button').disabled"),"synthetic hidden document cancels reading");
    }finally{
      await evaluate("delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'))");
    }
    await poll(()=>evaluate("!document.querySelector('.af-practice-speech button').disabled"),"visible restores control");
    assert.equal(await evaluate("window.__practiceSpeechProbe.spoken.length"),2);
    await keyboardActivate(".af-practice-speech button","Read prompt");
    await poll(()=>evaluate("window.__practiceSpeechProbe.spoken.length===3"),"third explicit read");
    await keyboardActivate(".af-practice-speech button","Stop reading");
    await poll(()=>evaluate("window.__practiceSpeechProbe.cancelled===3"),"explicit speech stop");
    await click(".af-snack-choices button","Apple");
    await keyboardActivate(".af-snack-practice button","Skip this step");
    await click(".af-snack-practice button","Next step");
    assert.equal(await evaluate("document.querySelector('.af-snack-result dd').textContent"),"Not chosen");
    await click(".af-snack-practice button","Stop practice");
  }finally{
    await evaluate(`(()=>{const p=window.__practiceSpeechProbe;
      for(const [name,descriptor] of [["speechSynthesis",p.oldEngine],["SpeechSynthesisUtterance",p.oldUtterance]]){if(descriptor)Object.defineProperty(window,name,descriptor);else delete window[name];}
      delete window.__practiceSpeechProbe;
    })()`);
  }
  if(!wasSpoken){await openMemberSettings();await evaluate(spokenPref+".click()");await click(".af-member-settings-page button","Back to my activity");}
  await evaluate("document.querySelector('.af-member-practice').open=false");
  assert.equal(await evaluate("document.querySelectorAll('.game-picker-grid button .af-member-illustration svg').length"),8,"all game tiles have illustrations");
  await auditExpanded("member-game-navigation",".game-picker-grid",8);
  await click(".game-picker-grid button","Choice Wheel");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-wheel-svg'))"),"choice wheel");
  for(const width of [390,768,1440]) {
    await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const g=await evaluate(`(()=>{
      const stage=document.querySelector('.af-wheel-stage'),wheel=document.querySelector('.af-wheel-svg');
      const a=stage.getBoundingClientRect(),b=wheel.getBoundingClientRect();
      return {width:a.width,height:a.height,svgWidth:b.width,svgHeight:b.height,overflow:document.querySelector('.af-choice-wheel').scrollWidth-document.querySelector('.af-choice-wheel').clientWidth};
    })()`);
    assert.ok(g.width>=200&&Math.abs(g.width-g.height)<1,JSON.stringify(g));
    assert.ok(Math.abs(g.svgWidth-g.svgHeight)<1&&g.overflow<=1,JSON.stringify(g));
    await evaluate("document.querySelector('.af-wheel-stage').scrollIntoView({block:'center'})");
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"wheel-dark-"+width+".png"),Buffer.from(shot.data,"base64"));
    console.log("PASS choice wheel square geometry",width,JSON.stringify(g));
  }
  await click(".af-wheel-spin","Spin the wheel");
  await poll(()=>evaluate("document.querySelector('[data-wheel-result-index]')!==null"),"animated wheel result");
  async function verifyWheelResult(){
    const actual=await evaluate(`(()=>{
      const matrix=new DOMMatrix(getComputedStyle(document.querySelector('.af-wheel-rotor')).transform);
      const angle=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
      const count=document.querySelectorAll('.af-wheel-legend li').length;
      return {index:Math.floor((((-angle%360)+360)%360)/(360/count)),announced:Number(document.querySelector('[data-wheel-result-index]').dataset.wheelResultIndex)};
    })()`);
    assert.equal(actual.index,actual.announced);
  }
  await verifyWheelResult();
  await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  await poll(()=>evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"),"reduced motion preference");
  for(let i=0;i<3;i++){
    const previous=await evaluate("document.querySelector('.af-wheel-rotor').style.transform");
    await click(".af-wheel-spin","Spin the wheel");
    // Allow React to commit and Chromium to apply its new style before reading
    // the computed transform; a DOM click alone is not a rendering barrier.
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    await poll(()=>evaluate("document.querySelector('[data-wheel-result-index]')!==null"),"reduced motion wheel result");
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.af-wheel-rotor')).transitionDuration"),"0s");
    await verifyWheelResult();
    console.log("PASS reduced motion wheel spin",i+1,previous);
  }
  await evaluate("document.querySelector('.af-wheel-editor').open=true");
  await click(".af-wheel-editor button","Add choice");
  assert.equal(await evaluate("document.querySelectorAll('.af-wheel-legend li').length"),7);
  await click(".af-wheel-editor button","Reset choices");
  assert.equal(await evaluate("document.querySelectorAll('.af-wheel-legend li').length"),6);
  await send("Emulation.setEmulatedMedia",{features:[]});
  await keyboardActivate(".af-wheel-direct-choice","Read");
  await poll(()=>evaluate("document.querySelector('[data-wheel-result-index]')?.textContent==='Read'"),"direct wheel choice");
  await verifyWheelResult();
  await auditExpanded("wheel-direct-choice",".af-choice-wheel",7);
  await click(".af-wheel-spin","Spin the wheel");
  await openMemberSettings();
  await click(".af-member-settings-page button","Back to my activity");
  await delay(2200);
  assert.equal(await evaluate("document.querySelector('[data-wheel-result-index]')===null"),true);
  assert.equal(await evaluate("document.querySelector('.af-wheel-spin').disabled"),false);
  await click(".af-wheel-spin","Spin the wheel");
  await keyboardActivate(".af-choice-wheel button","Stop spin");
  await poll(()=>evaluate("document.activeElement===document.querySelector('.af-wheel-spin')&&!document.querySelector('.af-wheel-spin').disabled"),"explicit wheel stop restores focus");
  await delay(2200);
  assert.equal(await evaluate("document.querySelector('[data-wheel-result-index]')===null"),true);
  console.log("PASS choice wheel animation, pointer alignment, reduced motion, add/reset");
  // Lightweight interaction checks for existing games, not a full game engine suite.
  await click(".game-picker-grid button","Tic Tac Toe");
  await evaluate("document.querySelector('.tic-tac-toe-board button').click()");
  await poll(()=>evaluate("document.querySelector('.tic-tac-toe-board button').disabled"),"occupied square disabled");
  assert.match(await evaluate("document.querySelector('.tic-tac-toe-board button').getAttribute('aria-label')"),/Row 1, column 1: X/);
  await click(".student-game-card button","Reset board");
  await poll(()=>evaluate("!document.querySelector('.tic-tac-toe-board button').disabled"),"reset board");
  await click(".game-picker-grid button","Memory Match");
  await evaluate("document.querySelectorAll('.memory-grid button')[0].click()");
  await poll(()=>evaluate("document.querySelectorAll('.memory-grid button')[0].disabled"),"first card shown");
  await evaluate("document.querySelectorAll('.memory-grid button')[1].click()");
  await click(".student-game-card button","New cards");
  await delay(900);
  assert.equal(await evaluate("document.querySelectorAll('.memory-grid button:not(:disabled)').length"),12);
  await evaluate("document.querySelectorAll('.memory-grid button')[0].click()");
  await poll(()=>evaluate("document.querySelectorAll('.memory-grid button')[0].disabled"),"memory first reveal");
  assert.match(await evaluate("document.querySelectorAll('.memory-grid button')[0].getAttribute('aria-label')"),/Card 1: (Star|Heart|Sun|Moon|Music|Apple)/);
  await openMemberSettings();
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("document.querySelectorAll('.memory-grid button:not(:disabled)').length===12"),"memory reveal cleared");
  await auditExpanded("memory-resumed",".student-game-card",12);
  await evaluate("document.querySelectorAll('.memory-grid button')[0].click()");
  await keyboardActivate(".student-game-card button","Turn cards back");
  await poll(()=>evaluate("document.querySelectorAll('.memory-grid button:not(:disabled)').length===12"),"explicit memory clear");
  await auditExpanded("memory-voluntary-clear",".student-game-card",12);
  console.log("PASS Tic Tac Toe labels/reset and Memory Match reset during reveal");
  await click(".game-picker-grid button","Rock Paper Scissors");
  await click(".student-game-card button strong","Rock");
  await poll(()=>evaluate("document.querySelector('.student-game-card [role=status]').textContent.includes('You picked')"),"Rock Paper Scissors result");
  await auditExpanded("game-rock-paper-scissors",".student-game-card",3);
  await click(".game-picker-grid button","Word Rescue");
  await click(".letter-grid button","A");
  assert.ok(await evaluate("document.querySelector('.letter-grid button').disabled"));
  await click(".student-game-card button","New word");
  await poll(()=>evaluate("!document.querySelector('.letter-grid button').disabled"),"word reset");
  await auditExpanded("game-word-rescue",".student-game-card",27);
  for(const [game,stage] of [["Snake",".snake-board"],["Dino Jump",".dino-game-stage"],["Float Bird",".float-bird-stage"]]){
    await click(".game-picker-grid button",game);
    await poll(()=>evaluate("Boolean(document.querySelector("+JSON.stringify(stage)+"))"),game+" stage");
    await auditExpanded("game-"+game.toLowerCase().replaceAll(" ","-"),".student-game-card",3);
    await click(".student-game-card button","Start");
    await poll(()=>evaluate("[...document.querySelectorAll('.student-game-card button')].some(b=>b.textContent.trim()==='Pause')"),game+" running");
    await openMemberSettings();
    await click(".af-member-settings-page button","Back to my activity");
    await poll(()=>evaluate("[...document.querySelectorAll('.student-game-card button')].some(b=>b.textContent.trim()==='Start'&&!b.disabled)"),game+" paused by settings");
    await click(".student-game-card button","Start");
    try{
      await evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'))");
      await poll(()=>evaluate("[...document.querySelectorAll('.student-game-card button')].some(b=>b.textContent.trim()==='Start')"),game+" paused when hidden");
    }finally{
      await evaluate("delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'))");
    }
    await poll(()=>evaluate("[...document.querySelectorAll('.student-game-card button')].some(b=>b.textContent.trim()==='Start'&&!b.disabled)"),game+" stays paused after visibility recovery");
    await click(".student-game-card button","Reset");
  }
  console.log("PASS representatives of all eight games including timed-game settings pause");
  // Visit every primary member page exposed by the current preset in phone and portrait layouts.
  const memberPages=await evaluate("Array.from(document.querySelectorAll('.workflow-tabs button')).map(b=>b.textContent.trim())");
  for(const [width,height] of [[390,844],[1080,1872],[1440,900]]){
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
    for(const label of memberPages){
      await click(".workflow-tabs button",label);
      await evaluate("window.scrollTo(0,0);new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
      const g=await evaluate("(()=>{const c=document.querySelector('.student-flow');return {page:c.dataset.memberPage,overflow:c.scrollWidth-c.clientWidth,documentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()");
      console.log("AUDIT member page",width,height,label,JSON.stringify(g));
      assert.ok(g.overflow<=2&&g.documentOverflow<=2,label+" "+width+" "+JSON.stringify(g));
      const shot=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(join(output,"member-"+g.page+"-"+width+".png"),Buffer.from(shot.data,"base64"));
    }
  }
  await click(".af-member-shortcuts button","How to use");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-help-center'))"),"member FAQ");
  await switchToStaff();
  await poll(()=>evaluate("Boolean(document.querySelector('.af-staff-sidebar'))"),"staff navigation");
  assert.equal(await evaluate("document.querySelectorAll('.af-staff-nav button .af-member-illustration svg').length"),14,"all staff routes use the shared visual language");
  await auditExpanded("sitewide-staff-navigation",".af-staff-sidebar",2);
  await resize(1440,900);
  const stickyMember=await evaluate(`(()=>{const side=document.querySelector('.af-staff-sidebar'), picker=side.querySelector('.af-member-picker');side.scrollTop=side.scrollHeight;const a=side.getBoundingClientRect(),b=picker.getBoundingClientRect();return {position:getComputedStyle(picker).position,scroll:side.scrollTop,top:b.top-a.top};})()`);
  assert.equal(stickyMember.position,"sticky");
  assert.ok(stickyMember.scroll>0&&stickyMember.top>=-18,JSON.stringify(stickyMember));
  await evaluate("document.querySelector('.af-staff-sidebar').scrollTop=0");
  await resize(1440,900);
  await click(".af-staff-nav button","Overview");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-review-list button'))"),"staff review list");
  const weeklyShortcut=await evaluate("[...document.querySelectorAll('.af-review-list button')].find(b=>b.querySelector('strong')?.textContent==='Weekly progress & handoff').textContent.trim()");
  await keyboardActivate(".af-review-list button",weeklyShortcut);
  await poll(()=>evaluate("Boolean(document.querySelector('.weekly-progress-panel'))"),"weekly dashboard shortcut");
  await evaluate("document.querySelector('.weekly-progress-panel').closest('details').open=false");
  await keyboardActivate(".staff-tab-screen .focus-header button","Go to weekly progress");
  await poll(()=>evaluate("document.activeElement?.id==='weekly-progress-heading'&&document.querySelector('.weekly-progress-panel').closest('details').open"),"weekly report focus after closed disclosure");
  await auditExpanded("staff-weekly-progress",".weekly-progress-panel",2);
  await resize(1440,900);
  await click(".af-staff-nav button","Help & FAQ");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-help-center input[type=search]'))"),"staff FAQ search");
  // Audit nested disclosures and the dense member editor at desktop width.
  await click(".af-staff-nav button","Members");
  await poll(()=>evaluate("Boolean(document.querySelector('.staff-tab-screen .staff-tool-group'))"),"members route");
  const disclosure=await evaluate(`(()=>{
    const parent=document.querySelector('.af-staff-content .staff-tool-group');
    const nested=document.createElement('details');
    nested.innerHTML='<summary>Nested check</summary><p>Example</p>';
    parent.querySelector('.staff-tool-group-body').append(nested);
    parent.open=true;
    const label=()=>getComputedStyle(nested.querySelector('summary'),'::after').content;
    const closed=label();nested.open=true;const opened=label();nested.remove();
    return {closed,opened};
  })()`);
  assert.equal(disclosure.closed,'"Open"');
  assert.equal(disclosure.opened,'"Close"');
  console.log("PASS nested disclosure state");
  await evaluate("Array.from(document.querySelectorAll('.staff-tool-group')).forEach(e=>e.open=true)");
  for(const width of [390,768,1440]){
    await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const geometry=await evaluate(`(()=>{
      const cards=[...document.querySelectorAll('.aac-editor-card,.visual-choice-editor-card')].filter(e=>e.getClientRects().length);
      return {count:cards.length,overflow:cards.reduce((max,e)=>Math.max(max,e.scrollWidth-e.clientWidth),0)};
    })()`);
    assert.ok(geometry.count>0,"expected visible editors");
    assert.ok(geometry.overflow<=2,JSON.stringify(geometry));
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"members-"+width+".png"),Buffer.from(shot.data,"base64"));
    console.log("PASS member editor overflow",width,JSON.stringify(geometry));
  }
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:900,deviceScaleFactor:1,mobile:false});
  await poll(()=>evaluate("Boolean(document.querySelector('.af-compact-navigation select')?.getClientRects().length)"),"mobile page selector");
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await click(".af-staff-nav button","Training & assessments");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-training-assessment'))"),"training route");
  await evaluate("Array.from(document.querySelectorAll('.af-training-assessment fieldset')).forEach((field,i)=>field.querySelectorAll('input[type=radio]')[[1,2,0][i]].click())");
  await click(".af-training-assessment button","Submit assessment");
  await poll(()=>evaluate("document.querySelector('.af-training-result')?.textContent.includes('Assessment passed')"),"training passed");
  await poll(()=>evaluate("Array.from(document.querySelectorAll('.af-training-page summary')).some(e=>e.textContent.includes('Assessment history (1)'))"),"training history");
  const shot=await send("Page.captureScreenshot",{format:"png"});
  await writeFile(join(output,"training-assessment.png"),Buffer.from(shot.data,"base64"));
  console.log("PASS sample training assessment and attempt history");
  // True portrait aspect ratio from the user's recording, plus a phone-sized viewport.
  for(const [width,height] of [[1080,1872],[390,844],[1440,900]]){
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const compact=await evaluate("Boolean(document.querySelector('.af-compact-navigation select').getClientRects().length)");
    assert.equal(compact,width!==1440,"navigation layout "+width);
    const pages=await evaluate("Array.from(document.querySelectorAll('.af-compact-navigation option')).map(e=>({id:e.value,label:e.textContent}))");
    for(const page of pages){
      if(compact){
        await evaluate("(()=>{const s=document.querySelector('.af-compact-navigation select');s.value="+JSON.stringify(page.id)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
      }else await click(".af-staff-nav button",page.label);
      await poll(()=>evaluate("document.querySelector('.af-staff-content')?.dataset.staffPage==="+JSON.stringify(page.id)),"staff page "+page.id);
      await evaluate("window.scrollTo(0,0);new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
      const geometry=await evaluate(`(()=>{const c=document.querySelector('.af-staff-content');return {overflow:c.scrollWidth-c.clientWidth,documentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};})()`);
      console.log("AUDIT staff page",width,height,page.id,JSON.stringify(geometry));
      const image=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(join(output,"staff-"+page.id+"-"+width+".png"),Buffer.from(image.data,"base64"));
      assert.ok(geometry.overflow<=2&&geometry.documentOverflow<=2,page.id+" "+width+" "+JSON.stringify(geometry));
    }
  }
  await click(".af-staff-nav button","Residential care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-form'))"),"care form");
  assert.equal(await evaluate("document.querySelector('.af-care-form button[type=submit]').disabled"),true);
  await click(".af-care-kind-grid button","Fluid intake");
  await evaluate("(()=>{const selects=document.querySelectorAll('.af-care-form select');selects[0].value='reported';selects[0].dispatchEvent(new Event('change',{bubbles:true}));selects[1].value='drank';selects[1].dispatchEvent(new Event('change',{bubbles:true}));})()");
  await click(".af-care-form button","Save observation");
  await poll(()=>evaluate("document.querySelector('.af-care-form [role=status]')?.textContent.includes('Observation saved')"),"care saved");
  assert.ok(await evaluate("document.querySelector('.af-care-receipt')?.textContent.includes('Staff recorded member report')&&document.querySelector('.af-care-receipt').textContent.includes('Occurred')&&document.querySelector('.af-care-receipt').textContent.includes('Recorded')"));
  assert.ok(await evaluate("document.querySelector('.af-care-receipt').textContent.includes(document.querySelector('.af-member-picker select').selectedOptions[0].textContent)"));
  const careReceiptDate=await evaluate("document.querySelector('.af-care-dashboard .af-adaptive-fields input[type=date]').value");
  await setInput(".af-care-dashboard .af-adaptive-fields input[type=date]","2000-01-01");
  await poll(()=>evaluate("document.querySelector('.af-care-receipt')?.textContent.includes('Outside the selected report filter.')"),"care receipt remains after filter change");
  await auditExpanded("care-saved-receipt",".af-care-form",5);
  await resize(1440,900);
  await setInput(".af-care-dashboard .af-adaptive-fields input[type=date]",careReceiptDate);
  await poll(()=>evaluate("document.querySelector('.af-care-receipt')?.textContent.includes('Included in the selected report.')"),"care receipt restores report inclusion");
  await poll(()=>evaluate("document.querySelector('.af-care-entry')?.parentElement.textContent.includes('Member-reported information — 1')"),"source-separated care timeline");
  assert.equal(await evaluate("document.querySelector('.af-care-form button[type=submit]').disabled"),true);
  console.log("PASS explicit care source, saved record and source-separated timeline");
  await click(".af-staff-nav button","Staff assignments");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-assignment-form'))"),"assignment planner");
  await evaluate(`(()=>{
    const inputs=document.querySelectorAll('.af-assignment-form input[type=datetime-local]');
    const format=d=>{const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes());};
    const now=Date.now();
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;
    inputs.forEach((input,i)=>{setter.call(input,format(new Date(now+(i+1)*3600000)));input.dispatchEvent(new Event("input",{bubbles:true}));});
  })()`);
  await click(".af-assignment-form button","Save planned assignment");
  await poll(()=>evaluate("document.querySelector('.af-assignment-form [role=status]')?.textContent.includes('planned assignment')"),"planned assignment saved");
  await click(".af-assignment-page button","Cancel plan");
  await poll(()=>evaluate("document.querySelector('.af-assignment-page')?.textContent.includes('No assignments in this view')"),"cancelled plan excluded");
  await click(".af-staff-nav button","Training & assessments");
  await evaluate("document.querySelector('.af-training-assignments').open=true");
  await evaluate("(()=>{const input=document.querySelector('.af-training-assignments input[type=number]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'1');input.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await click(".af-training-assignments button","Assign training");
  await poll(()=>evaluate("document.querySelector('.af-training-assignments [role=status]')?.textContent.includes('Training assignment saved')"),"training assignment saved");
  await evaluate("Array.from(document.querySelectorAll('.af-training-assessment fieldset')).forEach((field,i)=>field.querySelectorAll('input[type=radio]')[[1,2,0][i]].click())");
  await click(".af-training-assessment button","Submit assessment");
  await poll(()=>evaluate("Array.from(document.querySelectorAll('.af-training-assignments li')).some(e=>e.textContent.includes('Passed'))"),"assigned training passed");
  await poll(()=>evaluate("Array.from(document.querySelectorAll('.af-training-assignments li')).some(e=>e.textContent.includes('Current')&&e.textContent.includes('Expires'))"),"training renewal interval");
  console.log("PASS future staff plan, cancellation and assigned training completion with renewal");

  // Native disclosure keyboard behavior and actual mobile/touch emulation.
  await click(".af-staff-nav button","Residential care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-settings summary'))"),"care preferences disclosure");
  await evaluate("document.querySelector('.af-care-settings summary').focus()");
  assert.equal(await evaluate("document.activeElement===document.querySelector('.af-care-settings summary')"),true);
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await poll(()=>evaluate("document.querySelector('.af-care-settings').open"),"keyboard opens disclosure");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await poll(()=>evaluate("!document.querySelector('.af-care-settings').open"),"keyboard closes disclosure");
  console.log("PASS native disclosure keyboard operation");
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:2,mobile:true,screenOrientation:{type:"portraitPrimary",angle:0}});
  await send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:5});
  await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  const phone=await evaluate(`(()=>({width:innerWidth,touch:navigator.maxTouchPoints,portrait:matchMedia('(orientation: portrait)').matches,compact:Boolean(document.querySelector('.af-compact-navigation select').getClientRects().length)}))()`);
  assert.ok(phone.width===390&&phone.touch>0&&phone.portrait&&phone.compact,JSON.stringify(phone));
  const target=await evaluate(`(()=>{const b=document.querySelector('[data-care-kind="meal"]');b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height};})()`);
  assert.ok(target.height>=44&&target.width>=44,JSON.stringify(target));
  await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:target.x,y:target.y}]});
  await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await poll(()=>evaluate("document.querySelector('[data-care-kind=meal]').getAttribute('aria-pressed')==='true'"),"mobile touch selects care category");
  const mobileGeometry=await evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth");
  assert.ok(mobileGeometry<=2,"touch viewport overflow "+mobileGeometry);
  const mobileShot=await send("Page.captureScreenshot",{format:"png"});
  await writeFile(join(output,"care-phone-touch.png"),Buffer.from(mobileShot.data,"base64"));
  console.log("PASS mobile touch interaction and target geometry",JSON.stringify(phone),JSON.stringify(target));
  await send("Emulation.setTouchEmulationEnabled",{enabled:false});
  // Actual member preset controls and reflow, not direct state mutation.
  for(const [preset,expected,tabCount] of [["Simple visual schedule","schedule",3],["AAC / communication board","board",0],["First / Then support","schedule",0],["Advanced learning and self-management","schedule",8]]){
    await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false,screenOrientation:{type:"landscapePrimary",angle:90}});
    await click(".af-staff-nav button","Members");
    await poll(()=>evaluate("Boolean(document.querySelector('.student-mode-preset-panel'))"),"member preset controls");
    await evaluate("Array.from(document.querySelectorAll('.staff-tool-group')).forEach(e=>e.open=true)");
    await poll(()=>evaluate("(()=>{const b=Array.from(document.querySelectorAll('.student-mode-preset-panel button')).find(b=>b.getAttribute('aria-label')==="+JSON.stringify("Apply "+preset+" preset")+");if(!b||!b.getClientRects().length)return false;b.click();return true})()"),"apply "+preset);
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    await click(".combined-toggle button","Member Mode");
    await poll(()=>evaluate("document.querySelector('.student-flow')?.dataset.memberPage==="+JSON.stringify(expected)),"member preset "+preset);
    assert.equal(await evaluate("document.querySelectorAll('.workflow-tabs button').length"),tabCount,preset);
    for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
      await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
      await evaluate("window.scrollTo(0,0);new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
      const geometry=await evaluate("(()=>{const c=document.querySelector('.student-flow');return {overflow:c.scrollWidth-c.clientWidth,documentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()");
      console.log("AUDIT preset",preset,width,JSON.stringify(geometry));
      assert.ok(geometry.overflow<=2&&geometry.documentOverflow<=2,preset+" "+width+" "+JSON.stringify(geometry));
      const shot=await send("Page.captureScreenshot",{format:"png"});
      await writeFile(join(output,"preset-"+preset.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+width+".png"),Buffer.from(shot.data,"base64"));
    }
    await switchToStaff();
    await poll(()=>evaluate("Boolean(document.querySelector('.af-staff-sidebar'))"),"return to staff");
  }
  console.log("PASS alternate member preset layout and navigation");
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("Boolean(document.querySelector('.handoff-report-panel'))"),"handoff report");
  await evaluate("(()=>{const input=Array.from(document.querySelectorAll('.af-staff-content label')).find(l=>l.textContent.includes('Handoff date')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'2001-01-01');input.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.handoff-report-panel pre')?.textContent.includes('Date: 2001-01-01')"),"dated handoff");
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/No saved schedule for this date/);
  console.log("PASS historical handoff excludes undated activities");
  // Guided session must not overwrite ordinary sandbox storage.
  await send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  const sandbox=await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('accessflow.public-demo.v1:')).sort())");
  await click(".af-presentation button","Start guided demo");
  await poll(()=>evaluate("document.querySelector('.af-staff-content')?.dataset.staffPage==='care'"),"guided care");
  assert.match(await evaluate("document.querySelector('.af-staff-content').textContent"),/Member-reported information/);
  assert.match(await evaluate("document.querySelector('.af-staff-sidebar').textContent"),/Morgan/);
  for(const [width,height] of [[390,844],[768,1024],[1080,1872],[1440,900]]){
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate("window.scrollTo(0,0);new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const overflow=await evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth");
    assert.ok(overflow<=2,"guided care overflow "+width+" "+overflow);
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"guided-care-"+width+".png"),Buffer.from(shot.data,"base64"));
  }
  await evaluate("window.confirm=()=>true");
  await click(".af-presentation button","Reset scenario");
  await poll(()=>evaluate("document.querySelector('.af-staff-content')?.dataset.staffPage==='care'"),"reset guided care");
  assert.equal(await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('accessflow.public-demo.v1:')).sort())"),sandbox);
  const auditCards=async (name,width)=>{
    const geometry=await evaluate(`(()=>{
      const cards=Array.from(document.querySelectorAll('.student-flow :is(.choice-card-button,.choice-board-button,.support-button,.support-choice-button,.calm-action-button,.switch-scan-choice,.schedule-choice-button)')).filter(e=>e.getClientRects().length);
      const failures=[];let pairs=0;
      for(const card of cards){
        const symbol=Array.from(card.children).find(e=>e.matches('.visual-support,.icon-symbol,span[aria-hidden=true]')&&e.getClientRects().length);
        const label=Array.from(card.children).find(e=>e.matches('strong,.af-choice-label,.choice-card-label,.af-schedule-choice-copy')&&e.getClientRects().length);
        if(!symbol||!label)continue;
        pairs++;
        const a=symbol.getBoundingClientRect(),b=label.getBoundingClientRect(),c=card.getBoundingClientRect();
        const gap=Math.max(b.top-a.bottom,a.top-b.bottom,b.left-a.right,a.left-b.right);
        if(gap<7||a.left<c.left-1||a.right>c.right+1||b.left<c.left-1||b.right>c.right+1||b.top<c.top-1||b.bottom>c.bottom+1||card.scrollWidth>card.clientWidth+2)failures.push({label:label.textContent,gap});
      }
      return {pairs,failures,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
    })()`);
    assert.ok(geometry.pairs>0,name+" expected visible symbol/label cards");
    assert.deepEqual(geometry.failures,[],name+" "+width);
    assert.ok(geometry.overflow<=2,name+" "+width);
    console.log("PASS visual card geometry",name,width,JSON.stringify(geometry));
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"visual-cards-"+name+"-"+width+".png"),Buffer.from(shot.data,"base64"));
  };
  const chooseScenario=async id=>{
    if(await evaluate("Boolean(document.querySelector('.student-flow'))"))await openMemberSettings();
    await poll(()=>evaluate("Boolean(document.querySelector('.af-presentation select')?.getClientRects().length)"),"visible guided scenario chooser");
    await evaluate("(()=>{const s=document.querySelector('.af-presentation select');s.value="+JSON.stringify(id)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await click(".af-presentation button","Start selected scenario");
  };
  await chooseScenario("communication");
  await poll(()=>evaluate("document.querySelector('.student-flow')?.dataset.memberPage==='board'"),"guided AAC");
  for(const [width,height] of [[390,844],[768,1024],[1080,1872],[1440,900]]){
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    await auditCards("communication",width);
  }
  await chooseScenario("independence");
  await poll(()=>evaluate("document.querySelector('.student-flow')?.dataset.memberPage==='care'"),"guided member reports");
  // The independence scenario has Help and Calm routes; the board-only scenario intentionally does not. verify explicit alternatives without changing configured choices.
  await click(".workflow-tabs button","Help");
  await poll(()=>evaluate("Boolean(document.querySelector('.decision-support-panel [aria-label=\\\"Other ways to respond\\\"]'))"),"member refusal and deferral controls");
  await evaluate("Array.from(document.querySelectorAll('.student-help-screen details')).forEach(e=>e.open=true)");
  assert.equal(await evaluate("document.querySelectorAll('.decision-support-panel [aria-label=\\\"Other ways to respond\\\"] button').length"),3);
  await auditExpanded("member-decision-autonomy",".decision-support-panel",5);
  const transitionTimer=".transition-support-panel .timer-button";
  await poll(()=>evaluate("Boolean(document.querySelector("+JSON.stringify(transitionTimer)+")&&!document.querySelector("+JSON.stringify(transitionTimer)+").disabled)"),"open transition timer");
  await evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").click()");
  await poll(()=>evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").classList.contains('is-running')"),"transition timer starts");
  await evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").closest('details').open=false");
  await poll(()=>evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").disabled&&!document.querySelector("+JSON.stringify(transitionTimer)+").classList.contains('is-running')"),"closed transition disclosure pauses timer");
  const transitionPaused=await evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").getAttribute('aria-label')");
  await evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").closest('details').open=true");
  await poll(()=>evaluate("!document.querySelector("+JSON.stringify(transitionTimer)+").disabled"),"transition timer available after disclosure opens");
  assert.equal(await evaluate("document.querySelector("+JSON.stringify(transitionTimer)+").getAttribute('aria-label')"),transitionPaused);
  await auditExpanded("member-transition-timer-disclosure",".transition-support-panel",5);

  await click(".workflow-tabs button","Calm");
  await poll(()=>evaluate("Boolean(document.querySelector('.regulation-pathway-panel'))"),"voluntary regulation panel");
  await auditExpanded("member-direct-calm",".calm-screen-panel",8);
  await evaluate("Array.from(document.querySelectorAll('.student-relax-screen details')).forEach(e=>e.open=true)");
  assert.equal(await evaluate("document.querySelectorAll('.regulation-pathway-panel [aria-label=\\\"Optional regulation responses\\\"] button').length"),3);
  assert.equal(await evaluate("Boolean(document.querySelector('.sensory-panel > button'))"),true);
  await auditExpanded("member-voluntary-regulation",".regulation-pathway-panel",3);
  const scanRoot=".switch-scanner-panel";
  const highlighted=()=>evaluate("document.querySelector('.switch-scan-choice[aria-current=true]')?.getAttribute('aria-label')");
  await poll(()=>evaluate("Boolean(document.querySelector('.switch-scanner-panel select')?.getClientRects().length)"),"visible switch scanner");
  const beforeScan=await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent");
  assert.equal(await highlighted(),"Help");
  await click(scanRoot+" button","Previous choice");
  await poll(async()=>await highlighted()==="Board","scan wraps backward");
  await click(scanRoot+" button","Next choice");
  await poll(async()=>await highlighted()==="Help","scan wraps forward");
  assert.equal(await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent"),beforeScan);
  await evaluate("(()=>{const s=document.querySelector('.switch-scanner-panel select');s.value='4000';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-panel select').value==='4000'"),"member preferred scan speed");
  await click(scanRoot+" button","Start scan");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-controls button').textContent.trim()==='Pause scan'"),"automatic scanning armed");
  await evaluate("document.querySelector('.switch-scanner-panel input[type=checkbox]').click()");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-controls button').disabled"),"manual preference disarms scanning");
  await evaluate("document.querySelector('.switch-scanner-panel input[type=checkbox]').click()");
  await poll(()=>evaluate("!document.querySelector('.switch-scanner-controls button').disabled&&document.querySelector('.switch-scanner-controls button').textContent.trim()==='Start scan'"),"manual preference removal does not resume scanning");
  await evaluate("document.querySelector('.communication-repair-panel input[type=checkbox]').click()");
  await evaluate("(()=>{const s=document.querySelector('.communication-repair-panel select');s.value='pictures';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.communication-repair-panel select').value==='pictures'&&document.querySelector('.communication-repair-panel').textContent.includes('Not understood?')"),"member communication preferences");
  await evaluate("Array.from(document.querySelectorAll('.communication-repair-panel .af-partner-preferences label')).find(e=>e.textContent.trim()==='Less noise').querySelector('input').click()");
  await poll(()=>evaluate("document.querySelector('.communication-repair-panel .af-partner-preferences').textContent.includes('Saved preferences: Use pictures; Less noise')"),"combined communication and sensory preferences");
  assert.equal(await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent"),beforeScan);
  await auditExpanded("member-scanner-controls",".switch-scanner-controls",5);
  await click(".workflow-tabs button","Help");
  await click(".workflow-tabs button","Calm");
  await evaluate("Array.from(document.querySelectorAll('.student-relax-screen details')).forEach(e=>e.open=true)");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-panel select')?.value==='4000'&&document.querySelector('.communication-repair-panel select')?.value==='pictures'"),"preferences retained after route remount");
  assert.equal(await highlighted(),"Help");
  assert.ok(await evaluate("document.querySelector('.communication-repair-panel .af-partner-preferences').textContent.includes('Saved preferences: Use pictures; Less noise')"));
  // A hover only changes the highlight; a touch hover and cancelled hover must not.
  await evaluate("(()=>{const s=document.querySelector('.switch-scanner-panel label:nth-last-of-type(1) select');s.value='1000';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-panel label:nth-last-of-type(1) select')?.value==='1000'&&document.querySelector('.switch-scanner-controls button').disabled"),"dwell mode disables auto scanning");
  const dwellHover=async(pointerType,index)=>evaluate(`(()=>{
    const target=document.querySelectorAll('.switch-scan-choice')[${index}];
    target.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:${JSON.stringify(pointerType)},buttons:0}));
  })()`);
  await dwellHover("touch",1);
  await delay(1200);
  assert.equal(await highlighted(),"Help");
  await dwellHover("mouse",1);
  await evaluate("document.querySelectorAll('.switch-scan-choice')[1].dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',relatedTarget:document.body}))");
  await delay(1200);
  assert.equal(await highlighted(),"Help");
  await dwellHover("mouse",1);
  await poll(async()=>await highlighted()==="Break","dwell highlights without sending");
  assert.equal(await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent"),beforeScan);
  await evaluate("(()=>{const s=document.querySelector('.switch-scanner-panel label:nth-last-of-type(1) select');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("!document.querySelector('.switch-scanner-controls button').disabled"),"dwell disabled");
  console.log("PASS opt-in dwell highlight, cancellation and touch guard");
  console.log("PASS member scanner navigation, disarming and persistent communication preferences");
  console.log("PASS member autonomy and voluntary regulation controls");
  // Exercise real community cards and local-only social rehearsal on the member's Talk route.
  await resize(1440,900);
  await click(".workflow-tabs button","Talk");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-social-practice')&&document.querySelector('.community-access-panel'))"),"community and social panels");
  await evaluate("Array.from(document.querySelectorAll('.student-board-screen details')).forEach(e=>e.open=true)");
  await evaluate("(()=>{const s=document.querySelector('.af-social-practice select');s.value='space';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelectorAll('.af-social-practice [aria-label=\\\"Practice responses\\\"] button').length===3"),"fictional practice responses");
  const beforeRehearsal=await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent");
  await click(".af-social-practice button","No, thank you");
  await poll(()=>evaluate("document.querySelector('.af-social-practice [role=status]')?.textContent==='You can say no to touch.'"),"non-graded rehearsal feedback");
  assert.equal(await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent"),beforeRehearsal);
  await auditExpanded("member-social-practice",".af-social-practice",5);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-message-rehearsal').open=true");
  await click(".af-message-rehearsal .aac-grid button", "Help");
  await click(".af-message-rehearsal .aac-grid button", "More");
  await poll(() => evaluate("document.querySelector('.af-message-rehearsal .aac-message-display').textContent === 'Help More'"), "private message draft");
  await click(".af-message-rehearsal button", "Undo practice word");
  await click(".af-message-rehearsal button", "Show message");
  await poll(() => evaluate("document.querySelector('.af-message-rehearsal .aac-message-display h3')?.textContent === 'Help'"), "show private message");
  assert.equal(await evaluate("document.querySelector('.sr-only[aria-live=polite]').textContent"), beforeRehearsal);
  await click(".af-message-rehearsal button", "Edit message");
  await auditExpanded("member-message-rehearsal", ".af-message-rehearsal", 6);
  await click(".af-message-rehearsal button", "Stop message practice");
  assert.equal(await evaluate("document.querySelector('.af-message-rehearsal .aac-message-display').textContent"), "Choose words");
  await evaluate("document.querySelector('.af-message-rehearsal').open=false");
  await resize(1440,900);
  await click(".af-social-practice button","Stop practice");
  assert.equal(await evaluate("document.querySelector('.af-social-practice select').value"),"");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-social-practice [role=status]'))"),false);
  await auditExpanded("member-community-cards",".community-access-panel",8);
  await resize(1440,900);
  console.log("PASS local social rehearsal and community cards");
  await evaluate("(()=>{const s=document.querySelector('.af-community-participation select');s.value='m-library';s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.af-community-participation')?.textContent.includes('Pack bag')"),"member selected outing context");
  await auditExpanded("member-community-context",".af-community-participation",7);
  await resize(1440,900);
  await click(".af-community-participation button","I want to leave");
  await poll(()=>evaluate("document.body.textContent.includes('Community preference: I want to leave — Library visit recorded.')"),"explicit community preference");
  await click("[aria-labelledby=social-scripts-heading] button","Please ask me first");
  await poll(()=>evaluate("document.body.textContent.includes('Social script: Please ask me first recorded.')"),"explicit boundary phrase");
  console.log("PASS contextual community and explicit social messages");
  await click(".workflow-tabs button","Add");
  await poll(()=>evaluate("Boolean(document.querySelector('.choice-card-button'))"),"guided activity choices");
  for(const [width,height] of [[390,844],[768,1024],[1080,1872],[1440,900]]){
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    await auditCards("activities",width);
  }
  await click(".workflow-tabs button","Schedule");
  await poll(()=>evaluate("document.querySelectorAll('.activity-card').length>=3"),"guided schedule cards");
  await poll(()=>evaluate("Boolean(document.querySelector('.activity-card .emoji-picker-visual svg'))&&document.querySelector('.activity-card .emoji-picker-visual img')?.naturalWidth>0"),"typed schedule visuals");
  for(const [width,height] of sizes){
    await resize(width,height);
    const g=await evaluate(`(()=>{
      const cards=[...document.querySelectorAll('.activity-card')],failures=[];
      for(const card of cards){
        const icon=card.querySelector('.emoji-picker-visual'),label=card.querySelector('.activity-label'),slot=card.querySelector('.emoji-picker-shell');
        const a=icon.getBoundingClientRect(),b=label.getBoundingClientRect(),c=slot.getBoundingClientRect();
        if(b.left-a.right<10||a.width>c.width+1||a.height>c.height+1||card.scrollWidth>card.clientWidth+2)failures.push({label:label.textContent,gap:b.left-a.right,icon:a.width,slot:c.width});
      }
      const img=document.querySelector('.activity-card .emoji-picker-visual img');
      return {cards:cards.length,failures,fit:getComputedStyle(img).objectFit,loaded:img.naturalWidth>0,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,offenders:[...document.querySelectorAll('.af-shell *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>document.documentElement.clientWidth+2}).slice(0,12).map(e=>({tag:e.tagName,cls:String(e.className),right:e.getBoundingClientRect().right}))};
    })()`);
    assert.deepEqual(g.failures,[],width+" schedule");
    assert.equal(g.fit,"contain");assert.ok(g.loaded&&g.overflow<=2,JSON.stringify(g));
    console.log("PASS schedule visual spacing",width,height,JSON.stringify(g));
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"schedule-visuals-"+width+"x"+height+".png"),Buffer.from(shot.data,"base64"));
  }
  // Member-first entry must be readable and reachable without changing task completion.
  await poll(()=>evaluate("Boolean(document.querySelector('.af-member-now-action'))"),"member daily focus");
  const beforeDailyFocus=await evaluate("JSON.stringify([...document.querySelectorAll('.activity-card')].map(e=>e.classList.contains('is-complete')))");
  await poll(()=>evaluate("(()=>{const e=document.querySelector('.af-member-now-action [data-scene=library] img');return Boolean(e&&e.complete&&e.naturalWidth>0)})()"),"approved library artwork loaded");
  await auditExpanded("member-daily-focus",".af-member-daily-focus",3);
  assert.ok(await evaluate("document.querySelectorAll('.activity-main-button .af-activity-picture').length>=3"));
  await auditExpanded("member-illustrated-schedule",".schedule-list",6);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-member-now-action').click()");
  await poll(()=>evaluate("document.activeElement.classList.contains('activity-main-button')"),"Now opens activity and focuses steps control");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.activity-card')].map(e=>e.classList.contains('is-complete')))"),beforeDailyFocus);
  await evaluate("document.querySelector('.activity-main-button[aria-pressed=true]')?.click()");
  await click(".af-member-focus-actions button","Help");
  await poll(()=>evaluate("document.querySelector('.student-flow')?.dataset.memberPage==='help'&&Boolean(document.querySelector('.support-panel')?.getClientRects().length)"),"direct help navigation");
  await poll(()=>evaluate("document.activeElement?.dataset.memberRoute==='help'"),"shortcut focus returns to active member navigation");
  await click(".workflow-tabs button","Talk");
  await poll(()=>evaluate("Boolean(document.querySelector('.aac-message-actions .primary-wide-button')?.disabled)"),"empty AAC message cannot send unintended help");
  await auditExpanded("member-aac-composer",".aac-sentence-strip",3);
  assert.equal(await evaluate("Boolean(document.querySelector('.aac-sentence-strip .choice-board-grid').compareDocumentPosition(document.querySelector('.aac-message-actions')) & Node.DOCUMENT_POSITION_FOLLOWING)"),true,"picture vocabulary precedes Say and Clear controls");
  assert.ok(await evaluate("Boolean(document.querySelector('.af-member-return-bar [data-member-route=board]'))"));
  await auditExpanded("member-illustrated-aac",".aac-board-screen",4);
  await auditExpanded("member-task-return-navigation",".af-member-return-bar",4);
  await click(".workflow-tabs button","Schedule");
  console.log("PASS member daily focus, explicit help navigation and empty AAC guard");
  // Exercise an actual populated, expanded task, including the timer and prompt.
  await evaluate("document.querySelectorAll('.activity-main-button')[1].click()");
  await poll(()=>evaluate("document.querySelectorAll('.inline-steps-panel .step-button').length===3"),"expanded guided library task");
  const beforeStepView=await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))");
  await openMemberSettings();
  await evaluate("[...document.querySelectorAll('.af-settings-options button')].find(b=>b.textContent.includes('Show one step at a time')).click()");
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===1"),"saved preference applies to open activity");
  assert.equal(await evaluate("document.querySelector('.inline-step-list li:not([hidden]) .af-step-support-details')?.open"),false);
  await openMemberSettings();
  await evaluate("[...document.querySelectorAll('.af-settings-options button')].find(b=>b.textContent.includes('Show one step at a time')).click()");
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===3"),"all steps restored after preference change");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))"),beforeStepView);
  await click(".af-step-view-controls button","One step at a time");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===1"),"one visible task step");
  await auditExpanded("member-single-step",".af-step-view-controls",3);
  await auditExpanded("member-single-step-panel",".inline-steps-panel",4);
  assert.ok(await evaluate("Boolean(document.querySelector('.af-step-picture-art'))"));
  await auditExpanded("member-illustrated-step",".inline-steps-panel",4);
  const startStep=await evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>!e.hidden)");
  const expectedStart=await evaluate("(()=>{const rows=[...document.querySelectorAll('.inline-step-list > li')];const i=rows.findIndex(e=>!e.classList.contains('is-complete'));return i<0?0:i})()");
  assert.equal(startStep,expectedStart);
  const direction=startStep===2?-1:1;
  await click(".af-step-view-controls button",direction===1?"Next step":"Previous step");
  await poll(()=>evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>!e.hidden)==="+(startStep+direction)),"next step without completion");
  assert.equal(await evaluate("document.querySelector('.af-step-view-controls [aria-live]').textContent"),"Step "+(startStep+direction+1)+" of 3");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))"),beforeStepView);
  const movedIndex=startStep+direction;
  const boundaryDirection=movedIndex===0?1:-1;
  for(let n=0;n<(boundaryDirection===1?2-movedIndex:movedIndex);n++)await keyboardActivate(".af-step-view-controls button",boundaryDirection===1?"Next step":"Previous step");
  await poll(()=>evaluate("document.activeElement?.classList.contains('step-button')&&Boolean(document.activeElement.closest('li:not([hidden])'))"),"focus moves to current step when navigation becomes disabled");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))"),beforeStepView);
  const undoIndex=await evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>!e.hidden)");
  const currentStep=".inline-step-list li:not([hidden]) .step-button";
  const beforeMark=await evaluate("document.querySelector('.inline-step-list li:not([hidden]) .step-button').getAttribute('aria-label')");
  await evaluate("document.querySelector("+JSON.stringify(currentStep)+").focus()");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r",windowsVirtualKeyCode:13});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  await poll(()=>evaluate("document.querySelector("+JSON.stringify(currentStep)+").getAttribute('aria-label')!=="+JSON.stringify(beforeMark)),"explicit checklist toggle");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>!e.hidden)"),undoIndex);
  assert.equal(await evaluate("document.activeElement===document.querySelector("+JSON.stringify(currentStep)+")"),true);
  await evaluate("document.querySelector("+JSON.stringify(currentStep)+").click()");
  await poll(()=>evaluate("document.querySelector("+JSON.stringify(currentStep)+").getAttribute('aria-label')==="+JSON.stringify(beforeMark)),"undo on same step");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))"),beforeStepView);
  await auditExpanded("member-single-step-undo",".inline-steps-panel",4);
  await click(".af-step-view-controls button","Show all steps");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===3"),"all task steps restored");
  // Explicit member requests must not toggle checklist completion or change assistance selections.
  const beforeTaskRequest=await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))");
  await click(".af-task-recovery button","Try later");
  await poll(()=>evaluate("document.body.textContent.includes('I want to try later: Library visit recorded.')"),"task recovery recorded");
  assert.equal(await evaluate("JSON.stringify([...document.querySelectorAll('.inline-steps-panel .step-state,.inline-steps-panel select')].map(e=>e.tagName==='SELECT'?e.value:e.textContent))"),beforeTaskRequest);
  assert.equal(await evaluate("document.querySelectorAll('.af-task-recovery button').length"),3);
  await auditExpanded("member-task-recovery",".af-task-recovery",3);
  for(const [width,height] of sizes){
    await resize(width,height);
    const g=await evaluate(`(()=>{
      const panel=document.querySelector('.inline-steps-panel'), rows=[...panel.querySelectorAll('.inline-step-row')];
      const issues=rows.flatMap(row=>{
        const a=row.querySelector('.emoji-picker-trigger').getBoundingClientRect(),b=row.querySelector('.step-button').getBoundingClientRect();
        const overlap=Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
        return overlap||b.width<44||b.height<44||row.scrollWidth>row.clientWidth+2?[row.textContent]:[];
      });
      return {rows:rows.length,issues,overflow:panel.scrollWidth-panel.clientWidth,documentOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,timers:panel.querySelectorAll('.timer-button').length,prompts:panel.querySelectorAll('select').length};
    })()`);
    assert.equal(g.rows,3);assert.equal(g.timers,1);assert.equal(g.prompts,3);
    assert.deepEqual(g.issues,[]);assert.ok(g.overflow<=2&&g.documentOverflow<=2,JSON.stringify(g));
    console.log("PASS expanded guided task",width,height,JSON.stringify(g));
    await evaluate("document.querySelector('.inline-steps-panel').scrollIntoView({block:'start'})");
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"expanded-task-"+width+"x"+height+".png"),Buffer.from(shot.data,"base64"));
  }
  // Test real native timer interaction without a timing-dependent wait.
  const timerAction=()=>evaluate("document.querySelector('.inline-steps-panel .timer-button').getAttribute('aria-label')");
  assert.match(await timerAction(),/Start$/);
  await evaluate("document.querySelector('.inline-steps-panel .timer-button').click()");
  await poll(async()=>/Pause$/.test(await timerAction()),"timer running");
  await evaluate("document.querySelector('.inline-steps-panel .timer-button').click()");
  await poll(async()=>/(Start|Resume)$/.test(await timerAction()),"timer paused");
  assert.equal(await evaluate("document.querySelector('.inline-steps-panel .timer-button').classList.contains('is-running')"),false);
  console.log("PASS native timer visible and accessible actions");
  await evaluate("document.querySelector('.inline-steps-panel .timer-button').click()");
  await poll(async()=>/Pause$/.test(await timerAction()),"timer running before settings");
  await openMemberSettings();
  await poll(()=>evaluate("document.querySelector('.inline-steps-panel .timer-button').disabled&&!document.querySelector('.inline-steps-panel .timer-button').classList.contains('is-running')"),"timer paused in member settings");
  const suspendedTimer=await timerAction();
  await click(".af-member-settings-page button","Back to my activity");
  await poll(()=>evaluate("!document.querySelector('.inline-steps-panel .timer-button').disabled"),"timer available after settings");
  assert.equal(await timerAction(),suspendedTimer);
  await click(".af-step-view-controls button","One step at a time");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===1"),"timer scope one-step presentation");
  const timerIndex=await evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>e.querySelector('.timer-button'))");
  const visibleIndex=()=>evaluate("Array.from(document.querySelectorAll('.inline-step-list > li')).findIndex(e=>!e.hidden)");
  for(let n=0;n<3;n++){const current=await visibleIndex();if(current===timerIndex)break;await click(".af-step-view-controls button",current<timerIndex?"Next step":"Previous step");await poll(async()=>await visibleIndex()!==current,"move toward timer step");}
  assert.equal(await visibleIndex(),timerIndex);
  await poll(()=>evaluate("!document.querySelector('.inline-steps-panel .timer-button').disabled"),"visible step timer available");
  await evaluate("document.querySelector('.inline-steps-panel .timer-button').click()");
  await poll(async()=>/Pause$/.test(await timerAction()),"visible timer started");
  const away=timerIndex===0?"Next step":"Previous step";
  await click(".af-step-view-controls button",away);
  await poll(()=>evaluate("document.querySelector('.inline-steps-panel .timer-button').disabled&&!document.querySelector('.inline-steps-panel .timer-button').classList.contains('is-running')"),"hidden step timer paused");
  const hiddenTimer=await timerAction();
  await click(".af-step-view-controls button",timerIndex===0?"Previous step":"Next step");
  await poll(()=>evaluate("!document.querySelector('.inline-steps-panel .timer-button').disabled"),"timer step revisited");
  assert.equal(await timerAction(),hiddenTimer);
  await auditExpanded("member-timer-resume-explicit",".inline-steps-panel",4);
  await click(".af-step-view-controls button","Show all steps");
  await poll(()=>evaluate("document.querySelectorAll('.inline-step-list > li:not([hidden])').length===3"),"restore full steps after timer test");
  console.log("PASS settings and hidden step suspend countdown without automatic restart");

  // Open once and resize while open, including landscape phone. Verify native
  // modal geometry, actual cell hit areas and no squished grid columns.
  await evaluate("document.querySelectorAll('.activity-card .emoji-picker-trigger')[1].click()");
  await poll(()=>evaluate("Boolean(document.querySelector('dialog.emoji-picker-popover[open]'))"),"icon dialog open");
  for(const [width,height] of sizes){
    await resize(width,height);
    const g=await evaluate(`(()=>{
      const d=document.querySelector('dialog.emoji-picker-popover[open]'),r=d.getBoundingClientRect(),grid=d.querySelector('.emoji-picker-grid');
      const cells=[...grid.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
      return {count:cells.length,minWidth:Math.min(...cells.map(c=>c.width)),minHeight:Math.min(...cells.map(c=>c.height)),columns:getComputedStyle(grid).gridTemplateColumns.split(" ").length,inViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,overflow:d.scrollWidth-d.clientWidth,gridOverflow:grid.scrollWidth-grid.clientWidth};
    })()`);
    assert.equal(g.count,40);assert.ok(g.minWidth>=44&&g.minHeight>=44&&g.inViewport&&g.overflow<=2&&g.gridOverflow<=2,JSON.stringify(g));
    console.log("PASS responsive icon dialog",width,height,JSON.stringify(g));
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"icon-dialog-"+width+"x"+height+".png"),Buffer.from(shot.data,"base64"));
  }
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await poll(()=>evaluate("!document.querySelector('dialog.emoji-picker-popover[open]')"),"Escape closes icon dialog");
  assert.equal(await evaluate("document.activeElement===document.querySelectorAll('.activity-card .emoji-picker-trigger')[1]"),true);
  await evaluate("document.querySelectorAll('.activity-card .emoji-picker-trigger')[1].click()");
  await poll(()=>evaluate("Boolean(document.querySelector('dialog.emoji-picker-popover[open]'))"),"reopen icon dialog");
  await evaluate("document.querySelector('dialog.emoji-picker-popover .emoji-picker-grid button').click()");
  await poll(()=>evaluate("!document.querySelector('dialog.emoji-picker-popover[open]')&&document.querySelectorAll('.activity-card .emoji-picker-visual')[1].textContent.trim()==='⭐'"),"select and persist emoji");
  console.log("PASS icon dialog Escape, focus restoration and selection");
  // Apply conflicting preferences through real staff profile controls; verify
  // that the member still sees labels and has no empty icon-picker targets.
  await resize(1440,900);
  await switchToStaff();
  await poll(()=>evaluate("Boolean(document.querySelector('.af-staff-sidebar'))"),"guided staff settings");
  await click(".af-staff-nav button","Members");
  await poll(()=>evaluate("Boolean(document.querySelector('.staff-tool-group'))"),"guided member settings");
  await evaluate("Array.from(document.querySelectorAll('.staff-tool-group')).forEach(e=>e.open=true)");
  const setPreference=async(label,value)=>{
    await poll(()=>evaluate(`(()=>{
      const label=[...document.querySelectorAll('.af-staff-content label')].find(e=>e.firstChild?.textContent.trim()===${JSON.stringify(label)}&&e.querySelector('select'));
      const s=label?.querySelector('select');if(!s||!s.getClientRects().length)return false;
      s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}));return true;
    })()`),"change "+label);
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  };
  // Member-directed settings use the same profile-scoped values in Staff Mode.
  const readAccessSettings=()=>evaluate(`(()=>{
    const fields=[...document.querySelectorAll('.af-staff-content label')];
    const read=name=>fields.find(e=>e.firstChild?.textContent.trim()===name)?.querySelector('select')?.value;
    return {speed:read('Preferred scan speed'),partner:read('Communication partner preference')};
  })()`);
  await poll(async()=>{const p=await readAccessSettings();return p.speed==="4000"&&p.partner==="pictures";},"member preferences available to staff");
  const originalAccessMember=await evaluate("document.querySelector('.af-member-picker select').value");
  const otherAccessMember=await evaluate("Array.from(document.querySelector('.af-member-picker select').options).find(o=>o.value&&o.value!=="+JSON.stringify(originalAccessMember)+")?.value");
  assert.ok(otherAccessMember,"second fictional profile for preference isolation");
  const selectAccessMember=async id=>{
    await evaluate("(()=>{const s=document.querySelector('.af-member-picker select');s.value="+JSON.stringify(id)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await poll(()=>evaluate("document.querySelector('.af-member-picker select').value==="+JSON.stringify(id)),"select fictional access profile");
    await evaluate("Array.from(document.querySelectorAll('.staff-tool-group')).forEach(e=>e.open=true)");
  };
  await selectAccessMember(otherAccessMember);
  await poll(async()=>{const p=await readAccessSettings();return p.speed==="1500"&&p.partner==="unset";},"other profile has independent defaults");
  await selectAccessMember(originalAccessMember);
  await poll(async()=>{const p=await readAccessSettings();return p.speed==="4000"&&p.partner==="pictures";},"original profile preferences restored");
  const setReduceMotion=async enabled=>{
    await poll(()=>evaluate(`(()=>{
      const input=[...document.querySelectorAll('.af-staff-content label')].find(e=>e.textContent.trim()==='Reduce motion')?.querySelector('input[type=checkbox]');
      if(!input||!input.getClientRects().length)return false;
      if(input.checked!==${enabled})input.click();
      return true;
    })()`),"set reduce motion "+enabled);
  };
  await setReduceMotion(true);
  await click(".combined-toggle button","Member Mode");
  await poll(()=>evaluate("Boolean(document.querySelector('.student-flow.student-reduce-motion'))"),"member reduced-motion setting applied");
  await click(".workflow-tabs button","Calm");
  await evaluate("Array.from(document.querySelectorAll('.student-relax-screen details')).forEach(e=>e.open=true)");
  await poll(()=>evaluate("document.querySelector('.switch-scanner-controls button')?.disabled===true"),"reduced motion disables automatic scanning");
  await click(".switch-scanner-controls button","Next choice");
  await poll(()=>evaluate("document.querySelector('.switch-scan-choice[aria-current=true]')?.getAttribute('aria-label')==='Break'"),"manual scanning remains available in reduced motion");
  await switchToStaff();
  await poll(()=>evaluate("Boolean(document.querySelector('.af-staff-sidebar'))"),"return to staff settings");
  await click(".af-staff-nav button","Members");
  await poll(()=>evaluate("Boolean(document.querySelector('.staff-tool-group'))"),"reopen member settings");
  await evaluate("Array.from(document.querySelectorAll('.staff-tool-group')).forEach(e=>e.open=true)");
  await setReduceMotion(false);
  console.log("PASS profile-isolated member preferences and reduced-motion manual scanning");
  await setPreference("Text and visual display","iconsOnly");
  await setPreference("Visual preference","labelsOnly");
  await setPreference("Touch size","extraLarge");
  for(const label of ["Use larger Member Mode text","Give Member Mode controls more space","Show Play tab"]){
    await poll(()=>evaluate(`(()=>{const input=[...document.querySelectorAll(".af-staff-content label")].find(e=>e.textContent.trim()===${JSON.stringify(label)})?.querySelector("input[type=checkbox]");if(!input||!input.getClientRects().length)return false;if(!input.checked)input.click();return true})()`),"enable "+label);
  }
  await poll(()=>evaluate(`(()=>{
    const input=[...document.querySelectorAll('.af-staff-content label')].find(e=>e.textContent.trim()==='Show timers')?.querySelector('input[type=checkbox]');
    if(!input||!input.getClientRects().length)return false;if(input.checked)input.click();return true;
  })()`),"turn off timers");
  await click(".combined-toggle button","Member Mode");
  await poll(()=>evaluate("Boolean(document.querySelector('.student-flow.student-text-wordsOnly.student-touch-extraLarge'))"),"resolved member accessibility");
  await click(".workflow-tabs button","Schedule");
  await poll(()=>evaluate("document.querySelectorAll('.activity-card').length>=3"),"accessible populated schedule");
  assert.ok(await evaluate("Boolean(document.querySelector('.student-flow.af-member-reading-large.af-member-density-spacious'))"));
  assert.equal(await evaluate("document.querySelectorAll('.af-member-illustration').length"),0,"labels-only member retains no decorative illustrations");
  assert.ok(await evaluate("parseFloat(getComputedStyle(document.querySelector('.af-member-now-copy span')).fontSize)>=19"));
  await auditExpanded("member-personalized-reading",".af-member-daily-focus",3);
  await auditExpanded("member-personalized-navigation",".af-member-primary-routes",4);
  for(const [width,height] of sizes){
    await resize(width,height);
    const g=await evaluate(`(()=>{
      const cards=[...document.querySelectorAll('.activity-card')];
      return {labels:cards.filter(c=>c.querySelector('.activity-label')?.getClientRects().length&&!c.querySelector('.activity-text.sr-only')).length,cards:cards.length,pickers:cards.filter(c=>c.querySelector('.emoji-picker-trigger')).length,timers:document.querySelectorAll('.activity-card .timer-button,.inline-steps-panel .timer-button').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
    })()`);
    assert.equal(g.labels,g.cards);assert.equal(g.pickers,0);assert.equal(g.timers,0);assert.ok(g.overflow<=2,JSON.stringify(g));
    console.log("PASS accessible labels-only schedule with conflicting icon preference",width,height,JSON.stringify(g));
    const shot=await send("Page.captureScreenshot",{format:"png"});
    await writeFile(join(output,"accessible-schedule-"+width+"x"+height+".png"),Buffer.from(shot.data,"base64"));
  }

  // First/Then must reuse task-step settings and preserve meaningful labels.
  await resize(1440,900);
  await click(".view-mini-toggle button","First / Then");
  await poll(()=>evaluate("document.querySelectorAll('.first-then-main').length===2"),"populated first then");
  await evaluate("document.querySelector('.first-then-main').click()");
  await poll(()=>evaluate("document.querySelectorAll('.detail-panel .step-button').length===3"),"first then task detail");
  assert.equal(await evaluate("document.querySelectorAll('.first-then-main .visual-support,.detail-panel .emoji-picker-trigger,.detail-panel .timer-button').length"),0);
  assert.equal(await evaluate("document.querySelectorAll('.detail-panel .prompt-select-label select').length"),3);
  await auditExpanded("first-then-accessible",".first-then-workspace",5);
  // The "independence" scenario's seeded profile sets showGamesTab:false, so Play
  // is enabled above via staff settings before this member-side click is reachable.
  await click(".workflow-tabs button","Play");
  await click(".game-picker-grid button","Memory Match");
  await evaluate("document.querySelector('.memory-grid button').click()");
  await poll(()=>evaluate("document.querySelector('.memory-grid button').classList.contains('is-shown')"),"words-only memory revealed");
  assert.match(await evaluate("document.querySelector('.memory-grid button').textContent"),/^(Star|Heart|Sun|Moon|Music|Apple)$/);
  await auditExpanded("memory-words-only",".student-game-card",12);
  await click(".student-game-card button","Turn cards back");

  // Start the guided forms scenario, preserving sandbox isolation.
  await resize(1440,900);
  await chooseScenario("forms");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-conditional-forms'))"),"guided populated forms");
  const setSelect=async(selector,value)=>{
    await poll(()=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)return false;el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`),"set "+selector);
    await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  };
  await setSelect("#conditional-meal","breakfast");
  await setSelect("#conditional-participated","yes");
  await setSelect("#conditional-assistance","verbal");
  await poll(()=>evaluate("Boolean(document.querySelector('#conditional-verbal-count'))"),"nested follow-up");
  await evaluate("document.querySelector('[aria-label=\"Increase Number of prompts\"]').click()");
  await setSelect("#conditional-assistance","other");
  assert.equal(await evaluate("document.querySelector('#conditional-verbal-count')===null"),true);
  await setSelect("#conditional-assistance","verbal");
  assert.equal(await evaluate("document.querySelector('#conditional-verbal-count').value"),"");
  await evaluate("document.querySelector('.af-conditional-forms details:last-child').open=true");
  await click(".af-observation-form button","Submit observation");
  await poll(()=>evaluate("document.activeElement.id==='conditional-consumption'&&document.activeElement.getAttribute('aria-invalid')==='true'&&Boolean(document.getElementById(document.activeElement.getAttribute('aria-describedby')))"),"invalid form focuses first missing question");
  await auditExpanded("conditional-form",".af-conditional-forms",8);
  await evaluate("document.querySelector('.af-form-designer').open=true");
  await setSelect(".af-form-designer select","meal-observation");
  await poll(()=>evaluate("document.querySelectorAll('.af-question-editor').length>=7"),"populated nested designer");
  await auditExpanded("form-designer",".af-form-designer",20);
  await resize(1440,900);
  await click(".af-staff-nav button","Reports");
  await click(".af-staff-nav button","Forms & tracking");
  await poll(()=>evaluate("document.querySelector('#conditional-meal')?.value==='breakfast'&&document.querySelector('#conditional-assistance')?.value==='verbal'"),"form draft survives navigation");
  assert.equal(await evaluate("document.querySelector('#conditional-verbal-count').value"),"");
  assert.match(await evaluate("document.querySelector('.af-conditional-forms').textContent"),/Draft stored in this profile/);
  await evaluate("document.querySelector('.af-form-draft-index').open=true");
  await click(".af-form-draft-index button","Resume Fixture versioned form v1");
  await poll(()=>evaluate("document.querySelector('#conditional-old-note')?.value==='Saved original version answer'&&!document.querySelector('#conditional-new-note')"),"resume original template version");
  await auditExpanded("form-draft-index",".af-conditional-forms",5);
  await resize(1440,900);
  assert.match(await evaluate("document.querySelector('.af-form-version-note').textContent"),/Published version 1/);
  await click(".af-observation-form button","Submit observation");
  await poll(()=>evaluate("document.querySelector('.af-conditional-forms').textContent.includes('Fictional form submitted.')&&!document.querySelector('.af-form-draft-index').textContent.includes('Resume Fixture versioned form v1')"),"submit original version without newer required field");
  await poll(()=>evaluate("[...document.querySelectorAll('.af-conditional-forms details summary')].some(e=>e.textContent.includes('Fixture versioned form (v1)'))"),"submission displays immutable version");
  assert.ok(await evaluate("document.querySelector('.af-form-receipt')?.textContent.includes('Fixture versioned form (v1)')&&document.querySelector('.af-form-receipt').textContent.includes('Recorded')&&document.querySelector('.af-form-receipt').textContent.includes(document.querySelector('.af-member-picker select').selectedOptions[0].textContent)"));
  await auditExpanded("form-saved-receipt",".af-conditional-forms",5);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-submitted-form[data-submission-id=fixture-old-draft]').open=true");
  await poll(()=>evaluate("document.querySelector('.af-submitted-form[data-submission-id=fixture-old-draft] .af-form-history-schema')?.textContent.includes('Matches the retained published version.')"),"historical version matches published schema");
  assert.ok(await evaluate("document.querySelector('.af-submitted-form[data-submission-id=fixture-old-draft] dl').textContent.includes('Saved original version answer')"));
  assert.equal(await evaluate("document.querySelectorAll('.af-submitted-form[data-submission-id=fixture-old-draft] input,.af-submitted-form[data-submission-id=fixture-old-draft] textarea,.af-submitted-form[data-submission-id=fixture-old-draft] select').length"),0);
  await auditExpanded("form-history-readonly",".af-conditional-forms",5);
  await resize(1440,900);
  const schemaTheme=await evaluate("document.documentElement.dataset.theme");
  if(schemaTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark form history");}
  await auditExpanded("form-history-readonly-dark",".af-conditional-forms",5);
  await resize(1440,900);
  if(schemaTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(schemaTheme)}`),"restore history theme");}
  await evaluate("document.querySelector('.af-submitted-form[data-submission-id=fixture-old-draft]').open=false");
  console.log("PASS read-only historical schema and original answer in both themes");
  await click(".af-form-draft-index button","Resume Meal and intake observation v1");
  await poll(()=>evaluate("document.querySelector('#conditional-meal')?.value==='breakfast'&&document.querySelector('#conditional-assistance')?.value==='verbal'"),"other unfinished draft survives versioned submission");
  assert.equal(await evaluate("document.querySelector('#conditional-verbal-count').value"),"");
  console.log("PASS draft index original-version recovery and independent submission");
  await click(".af-observation-form button","Reset form");
  await poll(()=>evaluate("!!document.querySelector('.af-form-reset-confirm')&&document.querySelector('#conditional-meal').value==='breakfast'"),"reset requires confirmation");
  await auditExpanded("form-reset-confirmation",".af-conditional-forms",5);
  await resize(1440,900);
  await click(".af-form-reset-confirm button","Keep draft");
  await poll(()=>evaluate("!document.querySelector('.af-form-reset-confirm')&&document.querySelector('#conditional-meal').value==='breakfast'&&document.querySelector('#conditional-assistance').value==='verbal'"),"cancel reset preserves draft");
  console.log("PASS confirmed draft reset and cancel preserves unfinished answers");
  assert.match(await evaluate("document.activeElement.textContent"),/Reset form/);
  await setSelect(".af-form-template-select","fixture-versioned:2");
  const writeFormText=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const prototype=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(prototype,"value").set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event("input",{bubbles:true}));})()`);
  await writeFormText("#conditional-old-note","New draft on version two");
  await poll(()=>evaluate("document.querySelector('#conditional-old-note')?.value==='New draft on version two'"),"version two draft");
  await click(".af-observation-form button","Reset form");
  await poll(()=>evaluate("document.activeElement.textContent==='Keep draft'"),"safe reset focus");
  await writeFormText("#conditional-old-note","Edited after reset opened");
  await click(".af-form-reset-confirm button","Discard saved answers");
  await poll(()=>evaluate("document.querySelector('.af-conditional-forms').textContent.includes('Draft changed. Review the current answers before resetting.')&&document.querySelector('#conditional-old-note').value==='Edited after reset opened'"),"stale reset preserves later edit");
  await click(".af-observation-form button","Reset form");
  await poll(()=>evaluate("document.activeElement.textContent==='Keep draft'"),"reset focus restored");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await poll(()=>evaluate("!document.querySelector('.af-form-reset-confirm')&&document.activeElement.textContent==='Reset form'&&document.querySelector('#conditional-old-note').value==='Edited after reset opened'"),"Escape retains draft and restores focus");
  await click(".af-observation-form button","Reset form");
  await click(".af-form-reset-confirm button","Discard saved answers");
  await poll(()=>evaluate("document.querySelector('#conditional-old-note')?.value===''&&!document.querySelector('.af-form-reset-confirm')&&document.querySelector('.af-conditional-forms').textContent.includes('Draft reset.')"),"explicit reset discards only selected draft");
  assert.equal(await evaluate("document.activeElement.id"),"conditional-old-note");
  assert.ok(await evaluate("[...document.querySelectorAll('.af-conditional-forms details summary')].some(e=>e.textContent.includes('Fixture versioned form (v1)'))"));
  await click(".af-form-draft-index button","Resume Meal and intake observation v1");
  await poll(()=>evaluate("document.querySelector('#conditional-meal')?.value==='breakfast'&&document.querySelector('#conditional-assistance')?.value==='verbal'"),"separate draft retained after reset");
  const resetTheme=await evaluate("document.documentElement.dataset.theme");
  if(resetTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark reset theme");}
  await click(".af-observation-form button","Reset form");
  await auditExpanded("form-reset-dark",".af-conditional-forms",5);
  await resize(1440,900);
  await click(".af-form-reset-confirm button","Keep draft");
  if(resetTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(resetTheme)}`),"restore reset theme");}
  console.log("PASS stale and explicit reset, Escape focus, independent draft and historical submission preservation");
  await resize(1440,900);
  await click(".af-structured-tracking button","Metric (mL)");
  const fillInput=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await fillInput(".af-manual-measurement-form input","250");
  await click(".af-manual-measurement-form button","Record quantity");
  await poll(()=>evaluate("document.querySelector('.af-structured-tracking').textContent.includes('250 mL')&&document.querySelector('.af-structured-tracking li small')?.textContent.startsWith('Recorded ')"),"manual quantity and recording timestamp");
  await poll(()=>evaluate("document.querySelector('.af-measurement-receipt')?.textContent.includes('Saved: 250 mL')&&document.querySelector('.af-measurement-receipt').textContent.includes('Morgan')&&document.querySelector('.af-measurement-receipt').textContent.includes('Included in the selected report.')"),"persisted measurement receipt names member and report inclusion");
  const measurementDate=await evaluate("document.querySelector('.af-structured-tracking input[type=date]').value");
  await fillInput(".af-structured-tracking input[type=date]","2000-01-01");
  await poll(()=>evaluate("document.querySelector('.af-measurement-receipt').textContent.includes('Outside the selected report filter.')"),"saved receipt survives historical report filter");
  await fillInput(".af-structured-tracking input[type=date]",measurementDate);
  await poll(()=>evaluate("document.querySelector('.af-measurement-receipt').textContent.includes('Included in the selected report.')"),"measurement report inclusion restored");
  await click(".af-structured-tracking li button","Correct quantity");
  await fillInput(".af-manual-correction-form input[type=number]","300");
  await fillInput(".af-manual-correction-form input:not([type=number])","Fictional cup correction");
  await click(".af-manual-correction-form button","Save correction");
  await poll(()=>evaluate("document.querySelector('.af-structured-tracking').textContent.includes('300 mL')&&document.querySelector('.af-structured-tracking').textContent.includes('Corrected manual entry')"),"manual correction saved");
  await poll(()=>evaluate("document.querySelector('.af-measurement-receipt')?.textContent.includes('Corrected: 300 mL')&&document.querySelector('.af-measurement-receipt').textContent.includes('Original 250 mL retained.')"),"correction receipt shows latest and original quantities");
  const receiptTheme=await evaluate("document.documentElement.dataset.theme");
  if(receiptTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark receipt theme");}
  await auditExpanded("measurement-corrected-receipt-dark",".af-structured-tracking",8);
  await resize(1440,900);
  if(receiptTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(receiptTheme)}`),"restore receipt theme");}
  console.log("PASS persisted care, form and corrected measurement receipts with recording timestamps");
  await auditExpanded("timestamped-manual-tracking",".af-structured-tracking",8);
  console.log("PASS timestamped manual quantity and correction browser workflow");
  await resize(1440,900);
  const measurementTheme=await evaluate("document.documentElement.dataset.theme");
  if(measurementTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark measurement theme");}
  await auditExpanded("timestamped-manual-dark",".af-structured-tracking",8);
  await resize(1440,900);
  if(measurementTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(measurementTheme)}`),"restore measurement theme");}
  await resize(1440,900);
  await click(".af-staff-nav button","Residential care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-dashboard'))"),"populated care");
  await evaluate("[...document.querySelectorAll('.af-care-dashboard details')].forEach(e=>e.open=true)");
  const sourceSelector=await evaluate("(()=>{const e=[...document.querySelectorAll('.af-care-dashboard label')].find(e=>e.firstChild?.textContent.trim()==='Source'&&e.querySelector('select'));if(!e)return false;e.querySelector('select').id='audit-source';return true})()");
  assert.equal(sourceSelector,true);
  await setSelect("#audit-source","observed");
  await poll(()=>evaluate("document.querySelector('.af-reconciliation').textContent.includes('Member described water with breakfast')"),"cross-source reconciliation");
  await evaluate("document.querySelector('.af-reconciliation .af-care-review-editor').open=true");
  await setSelect(".af-reconciliation .af-care-review-editor select","separate");
  await evaluate("(()=>{const e=document.querySelector('.af-reviewer-name');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Demo reviewer Casey');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
  const fillText=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set;setter.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event("input",{bubbles:true}));})()`);
  await fillText(".af-reconciliation .af-care-review-editor textarea","Reviewed both fictional accounts separately.");
  await click(".af-reconciliation .af-review-form button","Save review decision");
  await poll(()=>evaluate("document.querySelector('.af-reconciliation .af-review-history')?.textContent.includes('Reviewed both fictional accounts separately.')"),"saved disposition");
  assert.match(await evaluate("document.querySelector('.af-reconciliation .af-review-history').textContent"),/Demo reviewer Casey \(self-entered\)/);
  await setSelect(".af-review-queue","unresolved");
  assert.equal(await evaluate("document.querySelector('.af-reconciliation').textContent.includes('Reviewed both fictional accounts separately.')"),false);
  await setSelect(".af-review-queue","resolved");
  assert.match(await evaluate("document.querySelector('.af-reconciliation').textContent"),/Reviewed both fictional accounts separately/);
  await setSelect(".af-review-queue","all");
  await evaluate("document.querySelector('.af-care-dashboard li .af-care-review-editor').open=true");
  await fillText(".af-care-dashboard li .af-care-review-editor textarea","Clarification: fictional breakfast context.");
  await click(".af-care-dashboard li .af-care-review-editor button","Save addendum");
  await poll(()=>evaluate("document.querySelector('.af-care-dashboard li .af-review-history')?.textContent.includes('Clarification: fictional breakfast context.')"),"saved observation addendum");
  await auditExpanded("care-reconciliation",".af-care-dashboard",10);
  await resize(1440,900);
  const amendmentSelector=await evaluate("(()=>{const e=[...document.querySelectorAll('.af-care-amendment')].find(e=>e.textContent.includes('Original Fluid volume'));if(!e)return false;e.open=true;e.id='audit-amendment';return true})()");
  assert.equal(amendmentSelector,true);
  const originalAmount=await evaluate("document.querySelector('#audit-amendment p').textContent");
  assert.match(originalAmount,/250 mL/);
  await evaluate("(()=>{const e=document.querySelector('#audit-amendment input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'300');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await fillText("#audit-amendment textarea","Fictional correction from measured cup.");
  await click("#audit-amendment button","Save quantitative amendment");
  await poll(()=>evaluate("document.querySelector('#audit-amendment').textContent.includes('Latest amended value: 300 mL')&&Boolean(document.querySelector('.af-amended-totals'))"),"amended care projection");
  assert.equal(await evaluate("document.querySelector('#audit-amendment p').textContent"),originalAmount);
  const latestProjection=await evaluate("document.querySelector('.af-amended-totals ul').textContent");
  await evaluate("(()=>{const e=document.querySelector('.af-amendment-cutoff');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'2000-01-01');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.af-amended-totals h4').textContent.includes('2000-01-01')"),"historical amendment cutoff");
  assert.notEqual(await evaluate("document.querySelector('.af-amended-totals ul').textContent"),latestProjection);
  await click(".af-amended-totals button","Use latest versions");
  await poll(()=>evaluate(`document.querySelector('.af-amended-totals ul').textContent===${JSON.stringify(latestProjection)}`),"restore latest projection");
  await auditExpanded("care-amendment",".af-care-dashboard",10);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-care-snapshot').open=true");
  await poll(()=>evaluate("document.querySelector('.af-snapshot-rows li')!==null"),"timestamped snapshot populated");
  const snapshotCounts=await evaluate("document.querySelector('.af-snapshot-counts').textContent");
  assert.match(snapshotCounts,/review events/);
  assert.match(await evaluate("document.querySelector('.af-snapshot-rows').textContent"),/amended v1/);
  assert.match(await evaluate("document.querySelector('.af-snapshot-manual').textContent"),/1 timestamped manual measurements/);
  assert.match(await evaluate("document.querySelector('.af-care-snapshot').textContent"),/Original 250 mL · As recorded through cutoff 300 mL/);
  await auditExpanded("care-recorded-snapshot",".af-care-snapshot",2);
  await resize(1440,900);
  await evaluate("(()=>{const e=document.querySelector('.af-care-snapshot-date');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'2000-01-01');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("document.querySelector('.af-snapshot-counts').textContent==='0 original records · 0 review events'"),"recorded cutoff excludes later originals and reviews");
  console.log("PASS timestamped care snapshot excludes future-recorded originals and reviews");
  await resize(1440,900);
  await evaluate("document.querySelector('.af-care-schedule').open=true");
  await fillInput(".af-schedule-shift-name","Revised day shift");
  await fillInput(".af-schedule-reason","Fictional schedule adjustment");
  await click(".af-care-schedule button","Save care schedule");
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Version 1')"),"saved effective schedule revision");
  await evaluate("document.querySelector('.af-schedule-history').open=true");
  assert.match(await evaluate("document.querySelector('.af-schedule-history').textContent"),/Fictional schedule adjustment/);
  await auditExpanded("care-schedule-revisions",".af-care-schedule",8);
  await resize(1440,900);
  const eventDay=await evaluate("document.querySelector('.af-care-dashboard .af-adaptive-fields input[type=date]').value");
  const earlierDay=new Date(Date.parse(eventDay+"T12:00:00Z")-86400000).toISOString().slice(0,10);
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",earlierDay);
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Unversioned baseline')"),"earlier date retains baseline");
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",eventDay);
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Version 1')"),"return to effective revision");
  console.log("PASS effective-date schedule revision and preserved earlier baseline");
  const futureDay=new Date(Date.parse(eventDay+"T12:00:00Z")+86400000*3).toISOString().slice(0,10);
  await fillInput(".af-schedule-effective",futureDay);
  await fillInput(".af-schedule-shift-name","Future shift");
  await fillInput(".af-schedule-reason","Future schedule");
  await click(".af-care-schedule button","Save care schedule");
  await poll(()=>evaluate("document.querySelector('.af-future-schedule-load')!==null"),"future schedule saved");
  await click(".af-schedule-history button","Load future version 2");
  await poll(()=>evaluate("document.querySelector('.af-schedule-shift-name').value==='Future shift'"),"load future schedule");
  await fillInput(".af-schedule-shift-name","Replacement future shift");
  await fillInput(".af-schedule-reason","Replace future revision");
  await click(".af-care-schedule button","Save care schedule");
  await poll(()=>evaluate("document.querySelector('.af-schedule-history summary').textContent.includes('(3)')"),"future revision replaced by append");
  assert.match(await evaluate("document.querySelector('.af-care-schedule-version').textContent"),/Version 1/);
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",futureDay);
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Version 3')"),"replacement future revision effective");
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",eventDay);
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Version 1')"),"today unchanged");
  const scheduleTheme=await evaluate("document.documentElement.dataset.theme");
  if(scheduleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark schedule theme");}
  await auditExpanded("care-schedule-dark",".af-care-schedule",8);
  await resize(1440,900);
  if(scheduleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(scheduleTheme)}`),"restore schedule theme");}
  console.log("PASS future revision replacement and dark schedule and manual tracking audits");
  await fillInput(".af-schedule-reviewer","Demo reviewer Casey");
  await click(".af-schedule-history button","Cancel planned date for version 3");
  await fillInput(".af-schedule-cancel-form input","Fictional future plan canceled");
  await click(".af-schedule-cancel-form button","Confirm future cancellation");
  await poll(()=>evaluate("document.querySelector('.af-schedule-history').textContent.includes('Canceled planned date (target 3)')"),"future cancellation recorded");
  assert.match(await evaluate("document.querySelector('.af-schedule-history').textContent"),/Demo reviewer Casey \(self-entered\)/);
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",futureDay);
  await poll(()=>evaluate("document.querySelector('.af-care-schedule-version').textContent.includes('Version 1')"),"canceled future date restores preceding schedule");
  await fillInput(".af-care-dashboard .af-adaptive-fields input[type=date]",eventDay);
  await auditExpanded("care-schedule-cancellation",".af-care-schedule",8);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-care-snapshot').open=true");
  await fillInput(".af-care-snapshot-date",eventDay);
  await poll(()=>evaluate("document.querySelector('.af-snapshot-schedule').textContent.includes('Schedule version 1')"),"snapshot schedule metadata");
  await evaluate("window.print=()=>{}");
  await click(".af-care-snapshot button","Print historical care report");
  await send("Emulation.setEmulatedMedia",{media:"print"});
  assert.match(await evaluate("document.querySelector('.af-care-print-target h1').textContent"),/historical care report/);
  assert.match(await evaluate("document.querySelector('.af-care-print-target').textContent"),/Schedule version 1/);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.af-care-print-target')).display"),"block");
  await send("Emulation.setEmulatedMedia",{media:"screen"});
  await evaluate("window.dispatchEvent(new Event('afterprint'))");
  await poll(()=>evaluate("document.querySelector('.af-care-print-target')===null"),"print state resets");
  await auditExpanded("care-historical-print-source",".af-care-snapshot",3);
  await resize(1440,900);
  console.log("PASS auditable future cancellation and printable historical care report");
  await resize(1440,900);
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("Boolean(document.querySelector('.handoff-report-panel pre'))"),"populated report");
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Morgan/);
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Staff care review decisions recorded on this date: 1/);
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Staff care addenda recorded on this date: 1/);
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Staff quantitative amendments recorded on this date: 1/);
  await click(".af-staff-nav button","Residential care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-dashboard'))"),"return to saved care");
  await evaluate("[...document.querySelectorAll('.af-care-dashboard details')].forEach(e=>e.open=true)");
  assert.match(await evaluate("document.querySelector('.af-reconciliation').textContent"),/Reviewed both fictional accounts separately/);
  assert.match(await evaluate("document.querySelector('.af-care-dashboard').textContent"),/Clarification: fictional breakfast context/);
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("Boolean(document.querySelector('.handoff-report-panel pre'))"),"return to handoff");
  const reportDate=await evaluate("document.querySelector('.staff-tool-group-body input[type=date]').value");
  await setInput(".staff-tool-group-body input[type=date]","2000-01-05");
  await poll(()=>evaluate("document.querySelector('.weekly-progress-panel pre')?.textContent.includes('Records through: 2000-01-05')"),"historical weekly scope");
  const missingWeek=await evaluate("document.querySelector('.weekly-progress-panel').textContent");
  assert.match(missingWeek,/Saved schedule days: 0\/3/);
  assert.match(missingWeek,/No recorded activities/);
  assert.match(missingWeek,/No recorded steps/);
  assert.match(missingWeek,/No saved schedule/);
  assert.doesNotMatch(missingWeek,/0% complete/);
  await auditExpanded("staff-weekly-progress-no-records",".weekly-progress-panel",2);
  const weeklyExport=await evaluate(`(async()=>{
    const create=URL.createObjectURL,anchorClick=HTMLAnchorElement.prototype.click;
    let captured,filename;
    try{
      URL.createObjectURL=blob=>{captured=blob;return create.call(URL,blob)};
      HTMLAnchorElement.prototype.click=function(){filename=this.download};
      [...document.querySelectorAll('.weekly-progress-panel button')].find(b=>b.textContent==='Download weekly daily-evidence CSV').click();
      return {text:await captured.text(),filename};
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=anchorClick}
  })()`);
  assert.match(weeklyExport.filename,/through-2000-01-05-daily-evidence\.csv$/);
  assert.deepEqual(weeklyExport.text.split("\n").slice(1),["2000-01-03","2000-01-04","2000-01-05"].map(day=>'"'+day+'","missing","0","0","","0","0","","0"'));
  await keyboardActivate(".af-staff-content button","Edit daily note for selected date");
  await poll(()=>evaluate("document.activeElement?.id==='staff-notes-heading'&&document.querySelector('.documentation-panel input[type=date]')?.value==='2000-01-05'"),"reports to same-date daily note with heading focus");
  await keyboardActivate(".af-staff-content button","View reports for selected date");
  await poll(()=>evaluate("document.activeElement?.id==='staff-reports-heading'&&document.querySelector('.weekly-progress-panel pre')?.textContent.includes('Records through: 2000-01-05')"),"daily note to same-date reports with heading focus");
  await auditExpanded("staff-dated-workflow-shortcuts",".af-staff-content .focus-header",2);

  await setInput(".staff-tool-group-body input[type=date]",reportDate);
  await poll(()=>evaluate(`document.querySelector('.weekly-progress-panel pre')?.textContent.includes(${JSON.stringify("Records through: "+reportDate)})`),"restore selected report date");
  console.log("PASS weekly report cutoff and missing evidence without editable schedule fallback");
  await click(".af-staff-nav button","Daily notes");
  await poll(()=>evaluate("Boolean(document.querySelector('.documentation-panel'))"),"daily note open");
  await setInput(".documentation-panel input[type=date]","2000-01-05");
  await poll(()=>evaluate("document.querySelector('.af-documentation-evidence')?.dataset.scheduleState==='missing'"),"missing daily evidence");
  assert.match(await evaluate("document.querySelector('.documentation-panel textarea[readonly]').value"),/Date: 2000-01-05/);
  assert.match(await evaluate("document.querySelector('.documentation-panel textarea[readonly]').value"),/no recorded activities/);
  await keyboardActivate(".documentation-panel button","Go to note fields");
  assert.ok(await evaluate("document.activeElement===document.querySelector('.documentation-form-grid select')"));
  await keyboardActivate(".documentation-panel button","Go to copy & downloads");
  assert.equal(await evaluate("document.activeElement.textContent"),"Copy-ready summary");
  await auditExpanded("staff-daily-note-missing-evidence",".documentation-panel",8);
  await keyboardActivate(".documentation-panel button","Back to documentation date");
  assert.equal(await evaluate("document.activeElement===document.querySelector('.documentation-panel input[type=date]')"),true);
  const printed=await evaluate(`(()=>{const original=window.print;let text;try{
    window.print=()=>{text=document.querySelector('.af-text-report-print')?.textContent;};
    [...document.querySelectorAll('.documentation-panel button')].find(b=>b.textContent==='Print daily note').click();
    return {text,preview:document.querySelector('.documentation-panel textarea[readonly]').value};
  }finally{window.print=original;window.dispatchEvent(new Event('afterprint'));}})()`);
  assert.equal(printed.text,printed.preview);
  assert.match(printed.text,/No saved daily note for this date/);
  const noteReceipt=await evaluate(`(async()=>{const create=URL.createObjectURL,anchorClick=HTMLAnchorElement.prototype.click;let captured;
    try{URL.createObjectURL=blob=>{captured=blob;return create.call(URL,blob)};
      HTMLAnchorElement.prototype.click=function(){};
      [...document.querySelectorAll('.documentation-panel button')].find(b=>b.textContent==='Download note provenance CSV').click();
      return await captured.text();
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=anchorClick;}
  })()`);
  assert.match(noteReceipt,/last_recorded_update_utc/);
  assert.match(noteReceipt,/"2000-01-05",.*"no",""$/);
  const dateSupportDownload=await evaluate(`(async()=>{
    const create=URL.createObjectURL,anchorClick=HTMLAnchorElement.prototype.click;
    let captured,filename;
    try{
      URL.createObjectURL=blob=>{captured=blob;return create.call(URL,blob)};
      HTMLAnchorElement.prototype.click=function(){filename=this.download};
      [...document.querySelectorAll('.documentation-panel button')].find(b=>b.textContent==='Download dated support CSV').click();
      return {text:await captured.text(),filename};
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=anchorClick}
  })()`);
  assert.match(dateSupportDownload.filename,/^2000-01-05-.*-dated-support-events\.csv$/);
  assert.equal(dateSupportDownload.text,'"selected_date","recording_time_utc","type","label","activity"');

  await setInput(".documentation-panel input[type=date]",reportDate);
  await poll(()=>evaluate("document.querySelector('.documentation-panel textarea[readonly]').value.includes("+JSON.stringify("Date: "+reportDate)+")"),"restore daily report date");
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("Boolean(document.querySelector('.handoff-report-panel pre'))"),"return to dated handoff");

  await evaluate("document.querySelector('.handoff-report-panel .weekly-report-details').open=false");
  await keyboardActivate(".handoff-report-panel button","Read handoff report");
  await poll(()=>evaluate("document.querySelector('.handoff-report-panel .weekly-report-details').open&&document.activeElement===document.querySelector('.handoff-report-panel .weekly-report-details summary')"),"handoff preview opened and focused");
  await keyboardActivate(".handoff-report-panel button","Go to reviewer");
  assert.ok(await evaluate("document.activeElement===document.querySelector('.af-handoff-reviewer')"));
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Selected-date support events:/);
  const printableHandoff=await evaluate(`(()=>{const original=window.print;const preview=document.querySelector('.handoff-report-panel .weekly-report-details pre').textContent;let printed;
    try{window.print=()=>{printed=document.querySelector('.af-text-report-print')?.textContent};
      [...document.querySelectorAll('.handoff-report-panel button')].find(b=>b.textContent==='Print handoff').click();
      return {preview,printed};
    }finally{window.print=original;window.dispatchEvent(new Event('afterprint'));}
  })()`);
  assert.equal(printableHandoff.printed,printableHandoff.preview);
  assert.match(printableHandoff.printed,/Note evidence:/);
  await auditExpanded("staff-handoff-review-shortcuts",".handoff-report-panel",4);
  await auditExpanded("handoff",".handoff-report-panel",1);
  await resize(390,844);
  const selectedResidentialMember=await evaluate("document.querySelector('.af-member-picker select').value");
  const residentialHandoff=await evaluate("document.querySelector('.handoff-report-panel pre').textContent");
  assert.ok(await evaluate("document.querySelector('.handoff-report-panel').getBoundingClientRect().top<document.querySelector('.handoff-report-panel').closest('.staff-tool-group-body').children[2].getBoundingClientRect().top"));
  assert.deepEqual(await evaluate("[...document.querySelector('.af-compact-navigation optgroup[label=\"Residential documentation\"]').querySelectorAll('option')].map(e=>e.value)"),["bedchecks","care","forms","notes","reports"]);
  await setSelect(".af-compact-navigation select","bedchecks");
  await poll(()=>evaluate("document.querySelector('.af-staff-scope')?.textContent.includes('selected unit')&&!!document.querySelector('.af-night-recording')"),"mobile unit scope");
  await auditExpanded("residential-navigation-unit",".af-staff-sidebar",2);
  await resize(390,844);
  await setSelect(".af-compact-navigation select","forms");
  await poll(()=>evaluate("document.querySelector('#conditional-meal')?.value==='breakfast'&&document.querySelector('#conditional-assistance')?.value==='verbal'"),"mobile return to saved form draft");
  await evaluate("[...document.querySelectorAll('.staff-tool-group')].find(e=>e.querySelector('.af-structured-tracking')).open=true");
  await poll(()=>evaluate("document.querySelector('.af-structured-tracking').textContent.includes('300 mL')"),"mobile return to corrected measurement");
  await setSelect(".af-compact-navigation select","care");
  await poll(()=>evaluate("document.querySelector('.af-care-dashboard')?.textContent.includes('Clarification: fictional breakfast context')"),"mobile return to care history");
  await setSelect(".af-compact-navigation select","reports");
  await poll(()=>evaluate(`document.querySelector('.handoff-report-panel pre')?.textContent===${JSON.stringify(residentialHandoff)}`),"mobile return to unchanged handoff");
  assert.equal(await evaluate("document.querySelector('.af-member-picker select').value"),selectedResidentialMember);
  const residentialTheme=await evaluate("document.documentElement.dataset.theme");
  if(residentialTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark residential navigation");}
  await auditExpanded("residential-navigation-handoff-dark",".af-staff-sidebar",2);
  await resize(1440,900);
  if(residentialTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(residentialTheme)}`),"restore navigation theme");}
  console.log("PASS grouped residential navigation, unit/member scope, preserved draft, correction, care history and handoff");
  await click(".af-staff-nav button","Activities & AAC");
  await poll(()=>evaluate("Boolean(document.querySelector('.visual-library-panel'))"),"visual library route");
  await evaluate("[...document.querySelectorAll('.staff-tool-group')].forEach(e=>{if(e.querySelector('.visual-library-panel'))e.open=true})");
  await poll(()=>evaluate("document.querySelectorAll('.visual-library-card [data-visual-fallback=image]').length>=2&&document.querySelectorAll('.visual-library-card [data-visual-fallback=fontawesome]').length>=2"),"broken image and unknown SVG fallback");
  assert.ok(await evaluate("[...document.querySelectorAll('.visual-library-card [data-visual-fallback]')].every(e=>e.textContent.trim()==='⭐'&&e.getAttribute('aria-label'))"));
  await poll(()=>evaluate("[...document.querySelectorAll('.visual-library-card img')].some(e=>e.naturalWidth>0)&&Boolean(document.querySelector('.visual-library-card svg'))"),"valid raster and SVG previews");
  await auditExpanded("visual-library",".visual-library-panel",20);
  console.log("PASS populated First/Then, conditional branches, designer, care reconciliation, handoff and visual fallback");
  await resize(1440,900);
  await chooseScenario("bedchecks");
  await poll(()=>evaluate("document.querySelectorAll('.af-quick-check').length>0"),"focused recording landing");
  // Move the browser clock across the final interval without changing the
  // stored charts. Use the real window-focus refresh path; restore immediately.
  await click(".af-night-task-nav button","Review chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"fixture chart before clock transition");
  const lastSlot=await evaluate("Math.max(...[...document.querySelectorAll('.af-night-matrix-box')].map(e=>Number(e.dataset.slot)))");
  const beforeExpiryRecorded=await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded]').length");
  await evaluate(`(()=>{window.savedBedCheckNow=Date.now;Date.now=()=>${lastSlot+60000};window.dispatchEvent(new Event("focus"));})()`);
  await click(".af-night-task-nav button","Perform checks");
  await poll(()=>evaluate("document.querySelector('[data-queue=current]')?.getAttribute('aria-pressed')==='true'&&document.querySelectorAll('.af-quick-check').length===1"),"current final round is initially selected");
  const expiryDue=await evaluate("Number(document.querySelector('.af-quick-progress strong').textContent)");
  await evaluate(`(()=>{const e=document.querySelector(".af-night-dashboard input[placeholder='Required to record']");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,"Demo staff Casey");e.dispatchEvent(new Event("input",{bubbles:true}));})()`);
  // Hold the old rendered card while advancing the actual recording clock.
  await evaluate(`Date.now=()=>${lastSlot+30*60000}`);
  await evaluate("document.querySelector('.af-quick-actions button[data-status=awake]').click()");
  await poll(()=>evaluate("document.querySelector('.af-quick-check [role=alert]')?.textContent.includes('monitoring interval has ended')"),"stale current action rejected before refresh");
  await evaluate("window.dispatchEvent(new Event('focus'))");
  await poll(()=>evaluate("document.querySelector('[data-queue=current]')?.getAttribute('aria-pressed')==='true'&&document.querySelectorAll('.af-quick-check').length===0&&document.querySelector('.af-quick-empty')?.textContent.includes('Earlier checks still need documentation')"),"expired interval preserves current task and exposes earlier queue");
  assert.equal(await evaluate("Number(document.querySelector('.af-quick-progress strong').textContent)"),expiryDue);
  await auditExpanded("unit-expired-current",".af-night-dashboard",8);
  await resize(1440,900);
  await evaluate("document.querySelector('[data-queue=earlier]').click()");
  await poll(()=>evaluate("document.querySelector('[data-queue=earlier]').getAttribute('aria-pressed')==='true'&&document.querySelectorAll('.af-quick-check').length>0"),"earlier checks accessible after final interval");
  const expiryTheme=await evaluate("document.documentElement.dataset.theme");
  if(expiryTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark expired queue");}
  await auditExpanded("unit-expired-earlier-dark",".af-night-dashboard",8);
  await resize(1440,900);
  if(expiryTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(expiryTheme)}`),"restore expiry theme");}
  await evaluate("Date.now=window.savedBedCheckNow;delete window.savedBedCheckNow;window.dispatchEvent(new Event('focus'))");
  await click(".af-night-task-nav button","Review chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"fixture chart after clock transition");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded]').length"),beforeExpiryRecorded);
  // Reset only the fictional scenario, not the sandbox, to preserve the
  // preexisting test's exact initial staff and chart conditions.
  await chooseScenario("bedchecks");
  await poll(()=>evaluate("document.querySelectorAll('.af-quick-check').length>0&&[...document.querySelectorAll('.af-quick-actions button')].every(b=>b.disabled)"),"fresh focused recording landing");
  console.log("PASS interval expiration preserves selected queue, rejects stale action and never records on navigation");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-roster,.af-night-history,.af-night-cell,.af-night-filter').length"),0);
  assert.ok(await evaluate("[...document.querySelectorAll('.af-quick-actions button')].every(b=>b.disabled)"));
  const quickInput=async(value)=>evaluate(`(()=>{const e=document.querySelector(".af-night-dashboard input[placeholder='Required to record']");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event("input",{bubbles:true}));})()`);
  await quickInput("Demo staff Casey");
  await poll(()=>evaluate("document.querySelector('.af-quick-actions button')?.disabled===false"),"staff enables explicit actions");
  await auditExpanded("unit-focused-checks",".af-night-recording",6);
  await resize(1440,900);
  const simpleTheme=await evaluate("document.documentElement.dataset.theme");
  if(simpleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark focused checks");}
  await evaluate("document.querySelector('.af-quick-exception').open=true");
  await setSelect(".af-quick-exception select","unobserved");
  await auditExpanded("unit-focused-exception-dark",".af-night-recording",6);
  await resize(1440,900);
  if(simpleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(simpleTheme)}`),"restore focused theme");}
  await click(".af-night-task-nav button","Review chart");
  await click(".af-night-view button","Full chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-cell').length===71"),"populated overnight unit chart");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-row').length"),43);
  assert.equal(await evaluate("document.querySelector('.af-night-roster')===null"),true);
  await setInput(".af-night-dashboard input[placeholder='Required to record']","Demo staff Casey");
  await setSelect(".af-night-cell[data-check-state=pending] select","toilet");
  await click(".af-night-cell[data-check-state=pending] button","Record check");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-night-cell[data-check-state=toilet]'))"),"record unit check");
  await setSelect(".af-night-cell[data-check-state=toilet] select","awake");
  await fillText(".af-night-cell[data-check-state=toilet] textarea","Correction after fictional review.");
  await click(".af-night-cell[data-check-state=toilet] button","Save correction");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-cell[data-check-state=awake]').length===2"),"append unit check correction");
  await evaluate("document.querySelector('.af-night-cell details').open=true");
  await auditExpanded("unit-bed-checks",".af-night-dashboard",70);
  await resize(1440,900);
  await click(".af-staff-nav button","Residential care");
  await click(".af-staff-nav button","Unit bed checks");
  await poll(()=>evaluate("document.querySelector('.af-night-recording')!==null"),"recording landing after navigation");
  await click(".af-night-task-nav button","Review chart");
  await click(".af-night-view button","Full chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-cell[data-check-state=awake]').length===2"),"saved unit check after navigation");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-cell').length"),71);
  console.log("PASS unit bed check roster, overnight intervals, observation, correction and persistence");
  assert.ok(await evaluate("document.querySelectorAll('.af-night-carry[data-carry-status=awake]').length>=38"));
  await setInput(".af-night-dashboard input[placeholder='Required to record']","Demo staff Casey");
  await click(".af-night-view button","Current round");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-row').length===1"),"single round");
  const priorRound=await evaluate("[...document.querySelectorAll('.af-night-dashboard label')].find(e=>e.firstChild?.textContent==='Check round').querySelector('select').value");
  await click(".af-night-confirm","Confirm Awake");
  await poll(()=>evaluate(`[...document.querySelectorAll('.af-night-dashboard label')].find(e=>e.firstChild?.textContent==='Check round').querySelector('select').value!==${JSON.stringify(priorRound)}`),"confirmed round advances to next outstanding time");
  await auditExpanded("unit-current-round",".af-night-dashboard",8);
  await resize(1440,900);
  await click(".af-night-view button","Full chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-cell[data-check-state=awake]').length===3"),"one-tap confirmation retained in full chart");
  await setSelect(".af-night-cell[data-check-state=pending] select","loa");
  await evaluate("document.querySelector('.af-night-cell[data-check-state=pending] input[type=checkbox]').click()");
  await click(".af-night-cell[data-check-state=pending] button","Record check");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-carry[data-carry-status=loa]').length>0"),"LOA carry range");
  await evaluate("document.querySelector('.af-night-handoff').open=true");
  assert.match(await evaluate("document.querySelector('.af-night-handoff').textContent"),/due range slots/);
  await auditExpanded("unit-loa-handoff",".af-night-dashboard",70);
  await resize(1440,900);
  await send("Emulation.setEmulatedMedia",{media:"print"});
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.af-night-print')).display"),"block");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-print tbody tr').length"),71);
  await send("Emulation.setEmulatedMedia",{media:"screen"});
  await click(".af-night-task-nav button","Set up night");
  await evaluate("document.querySelector('.af-night-roster').open=true");
  await evaluate("document.querySelector('.af-night-reusable').open=true");
  await evaluate("document.querySelector('.af-night-roster input[type=checkbox]').click()");
  await click(".af-night-roster button","Save reusable roster");
  await poll(()=>evaluate("document.querySelector('.af-night-roster').textContent.includes('Reusable unit roster saved')"),"save reusable roster");
  await auditExpanded("unit-reusable-roster",".af-night-roster",5);
  console.log("PASS carry-forward, one-tap round, LOA range, print and reusable roster");
  await resize(1440,900);
  await click(".af-night-roster button","Copy previous night roster");
  await poll(()=>evaluate("document.querySelector('.af-night-roster').textContent.includes('No earlier chart for this unit')"),"empty previous roster feedback");
  await click(".af-night-task-nav button","Review chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"full mixed-interval matrix");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix thead th').length"),4);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.af-night-matrix thead th')).position"),"sticky");
  // Morgan's preceding LOA range replaces all remaining Awake suggestions.
  // Exercise actual range cells and explicitly establish a different member's
  // ongoing status before asserting the existence of suggested cells.
  assert.ok(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=\"Reported range\"]').length>0"));
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Suggested]').length"),0);
  await poll(()=>evaluate(`(()=>{const b=[...document.querySelectorAll('.af-night-matrix-box[data-entry-type=Due]')].find(e=>e.getAttribute('aria-label').startsWith('Riley'));if(!b)return false;b.click();return true})()`),"open independent Riley check");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-night-matrix-editor .af-night-entry select'))"),"matrix status editor");
  await setSelect(".af-night-matrix-editor select","asleep");
  await click(".af-night-matrix-editor button","Record check");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Suggested][data-status=asleep]').length>0"),"asleep suggestions created without confirmed entries");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded][data-status=asleep]').length"),1);
  await click(".af-night-matrix-editor button","Close check editor");
  await poll(()=>evaluate("!document.querySelector('.af-night-matrix-editor')&&document.activeElement.classList.contains('af-night-matrix-box')"),"close restores focus before next selection");
  await evaluate("document.querySelector('.af-night-matrix-box[data-entry-type=Suggested]').click()");
  await poll(()=>evaluate("document.activeElement.classList.contains('af-night-matrix-editor')"),"matrix editor focus");
  await auditExpanded("unit-matrix",".af-night-dashboard",70);
  await resize(1440,900);
  // Record an actual subsequent observation from the selected suggestion.
  await click(".af-night-matrix-editor .af-night-confirm","Confirm Asleep");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded][data-status=asleep]').length===2"),"one explicit confirmation increments observed count");
  assert.ok(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Suggested][data-status=asleep]').length>0"));
  await resize(1440,900);
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  await poll(()=>evaluate("!document.querySelector('.af-night-matrix-editor')&&document.activeElement.classList.contains('af-night-matrix-box')"),"matrix focus returns");
  await evaluate("document.querySelector('.af-night-history').open=true");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-history-card').length===3"),"populated historical counts");
  await setSelect(".af-night-history select","month");
  await auditExpanded("unit-history",".af-night-history",2);
  await resize(1440,900);
  const originalTheme=await evaluate("document.documentElement.dataset.theme");
  if(originalTheme!=="dark"){
    await poll(()=>evaluate("(()=>{const b=document.querySelector('.theme-segment-button');if(!b)return false;b.click();return true})()"),"staff theme toggle");
    await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark staff theme applied");
  }
  await auditExpanded("unit-matrix-dark",".af-night-dashboard",70);
  await auditExpanded("unit-history-dark",".af-night-history",2);
  await resize(1440,900);
  await click(".af-night-view button","Current round");
  await auditExpanded("unit-round-dark",".af-night-dashboard",8);
  await resize(1440,900);
  if(originalTheme!=="dark"){
    await evaluate("document.querySelector('.theme-segment-button').click()");
    await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(originalTheme)}`),"restore theme");
  }
  console.log("PASS compact matrix, keyboard focus and historical reports");
  await resize(1440,900);
  const oldNight=await evaluate("document.querySelector('.af-night-date').value");
  const nextNight=new Date(Date.parse(oldNight+"T12:00:00Z")+86400000).toISOString().slice(0,10);
  await setInput(".af-night-date",nextNight);
  await poll(()=>evaluate("document.querySelector('.af-night-dashboard').textContent.includes('No saved member schedules for this unit and night.')"),"new night empty");
  await click(".af-night-task-nav button","Set up night");
  await evaluate("document.querySelector('.af-night-roster').open=true");
  await click(".af-night-roster button","Copy previous night roster");
  await poll(()=>evaluate("document.querySelector('.af-night-roster').textContent.includes('Copied schedules from')"),"copied previous roster");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-roster input[type=checkbox]:checked').length"),3);
  await click(".af-night-roster button","Save selected member schedules");
  await poll(()=>evaluate("document.querySelector('.af-night-roster').textContent.includes('Night schedules saved.')"),"new night roster saved");
  await click(".af-night-task-nav button","Review chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"new night matrix");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded],.af-night-matrix-box[data-entry-type=Suggested]').length"),0);
  await auditExpanded("unit-new-night",".af-night-dashboard",70);
  await resize(1440,900);
  await setInput(".af-night-date",oldNight);
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded][data-status=asleep]').length===2"),"prior night preserved");
  // Explicit foreground/background contrast for all populated status boxes in both themes.
  const contrast=()=>evaluate(`(()=>{const rgb=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number),lum=a=>a.map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
    const ratios=[...document.querySelectorAll('.af-night-matrix-box')].map(e=>{const c=getComputedStyle(e),a=lum(rgb(c.color)),b=lum(rgb(c.backgroundColor));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)});return {count:ratios.length,min:Math.min(...ratios)};})()`);
  for(const theme of ["light","dark"]){
    if(await evaluate("document.documentElement.dataset.theme")!==theme){
      await evaluate("document.querySelector('.theme-segment-button').click()");
      await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(theme)}`),"contrast theme");
    }
    const g=await contrast();assert.ok(g.count===71&&g.min>=4.5,JSON.stringify(g));
    console.log("PASS matrix text contrast",theme,JSON.stringify(g));
  }
  if(await evaluate("document.documentElement.dataset.theme")!==originalTheme){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(originalTheme)}`),"restore contrast theme");}
  console.log("PASS previous-night roster copy, new night isolation and status contrast");
  await resize(1440,900);
  await evaluate("document.querySelector('.af-night-matrix-box').focus()");
  const initialLabel=await evaluate("document.activeElement.getAttribute('aria-label')");
  const recordedBefore=await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded]').length");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowDown",code:"ArrowDown",windowsVirtualKeyCode:40});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowDown",code:"ArrowDown",windowsVirtualKeyCode:40});
  await poll(()=>evaluate(`document.activeElement.classList.contains('af-night-matrix-box')&&document.activeElement.getAttribute('aria-label')!==${JSON.stringify(initialLabel)}`),"arrow navigation to next scheduled check");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded]').length"),recordedBefore);
  await evaluate("document.querySelector('.af-night-outstanding').open=true");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-outstanding-member').length===3"),"outstanding member queue");
  await auditExpanded("unit-outstanding",".af-night-outstanding",2);
  await resize(1440,900);
  await click(".af-night-outstanding button","Open earliest outstanding round");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-row').length===1"),"open outstanding round");
  await evaluate("document.querySelector('.af-night-history').open=true");
  await setSelect(".af-night-history select","week");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-trend-panel .af-night-trend-row').length>0"),"historical trend populated");
  await auditExpanded("unit-weekly-trends",".af-night-dashboard",8);
  await resize(1440,900);
  await evaluate("window.print=()=>{}");
  await click(".af-night-history button","Print historical report");
  await send("Emulation.setEmulatedMedia",{media:"print"});
  assert.match(await evaluate("document.querySelector('.af-night-print h1').textContent"),/historical bed-check report/);
  assert.ok(await evaluate("document.querySelectorAll('.af-night-print .af-night-trend-row').length>0"));
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.af-night-print')).display"),"block");
  await send("Emulation.setEmulatedMedia",{media:"screen"});
  await evaluate("window.dispatchEvent(new Event('afterprint'))");
  console.log("PASS outstanding round queue, keyboard navigation without recording and historical print");
  await evaluate("document.querySelector('.af-night-handoff').open=true");
  await auditExpanded("unit-handoff-report",".af-night-dashboard",8);
  await resize(1440,900);
  await click(".af-night-handoff button","Print unit handoff");
  await send("Emulation.setEmulatedMedia",{media:"print"});
  assert.match(await evaluate("document.querySelector('.af-night-print h1').textContent"),/unit morning handoff/);
  assert.equal(await evaluate("document.querySelectorAll('.af-night-print .af-unit-handoff-member').length"),3);
  assert.match(await evaluate("document.querySelector('.af-night-print').textContent"),/outstanding/);
  await send("Emulation.setEmulatedMedia",{media:"screen"});
  await evaluate("window.dispatchEvent(new Event('afterprint'))");
  if(await evaluate("document.documentElement.dataset.theme")!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark handoff theme");}
  await auditExpanded("unit-handoff-dark",".af-night-dashboard",8);
  await resize(1440,900);
  if(await evaluate("document.documentElement.dataset.theme")!==originalTheme){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(originalTheme)}`),"restore handoff theme");}
  console.log("PASS printable unit handoff and dark reporting geometry");
  await click(".af-night-view button","Current round");
  await click(".af-night-dashboard button","Review outstanding only");
  await poll(()=>evaluate("document.querySelector('.af-night-filter').value==='pending'&&document.querySelectorAll('.af-night-row').length===1"),"mobile outstanding-only round");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-cell:not([data-check-state=pending])').length"),0);
  await auditExpanded("unit-outstanding-round",".af-night-dashboard",8);
  await resize(1440,900);
  console.log("PASS outstanding-only round filtering");
  await setSelect(".af-night-member-filter","demo-riley");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-cell').length===1&&document.querySelector('.af-night-cell strong').textContent.includes('Riley')"),"member outstanding round");
  const pinned=await evaluate("document.querySelector('.af-night-round-select').value");
  await setSelect(".af-night-round-select",pinned);
  await setInput(".af-night-dashboard input[placeholder='Required to record']","Demo staff Casey");
  await setSelect(".af-night-cell select","awake");
  await click(".af-night-cell button","Record check");
  await poll(()=>evaluate(`document.querySelector('.af-night-round-select').value!==${JSON.stringify(pinned)}`),"explicit confirmation advances pinned outstanding round");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-cell[data-check-state=awake]').length"),0);
  await auditExpanded("unit-member-round",".af-night-dashboard",8);
  await resize(1440,900);
  await click(".af-night-view button","Compact matrix");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix thead th').length===2"),"filtered matrix member column");
  await evaluate("document.querySelector('.af-night-matrix-box').click()");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-night-matrix-editor'))"),"filtered check editor");
  const beforeNext=await evaluate("document.querySelector('.af-night-matrix-editor .af-night-cell small').textContent");
  await click(".af-night-matrix-editor button","Open next outstanding check");
  await poll(()=>evaluate(`document.querySelector('.af-night-matrix-editor .af-night-cell small').textContent!==${JSON.stringify(beforeNext)}`),"next outstanding editor without recording");
  await evaluate("document.querySelector('.af-night-auto-advance input').click()");
  const autoBefore=await evaluate("document.querySelector('.af-night-matrix-editor .af-night-cell small').textContent");
  await click(".af-night-matrix-editor .af-night-confirm","Confirm Awake");
  await poll(()=>evaluate(`document.querySelector('.af-night-matrix-editor .af-night-cell small')?.textContent!==${JSON.stringify(autoBefore)}&&!!document.querySelector('.af-night-matrix-editor .af-night-confirm')`),"successful explicit confirmation advances matrix editor");
  assert.equal(await evaluate("document.querySelector('.af-night-matrix-editor .af-night-cell').dataset.checkState"),"pending");
  await auditExpanded("unit-auto-editor",".af-night-dashboard",8);
  await resize(1440,900);
  await setSelect(".af-night-member-filter","all");
  await setSelect(".af-night-filter","all");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"all members restored");
  console.log("PASS member filter, pinned round progression and next outstanding matrix editor");
  await evaluate("document.querySelector('.af-night-outstanding').open=true");
  const rileyQueue=".af-night-outstanding-member[data-member-id='demo-riley']";
  await poll(()=>evaluate(`Boolean(document.querySelector(${JSON.stringify(rileyQueue+" button")}))`),"Riley has outstanding work");
  assert.match(await evaluate(`document.querySelector(${JSON.stringify(rileyQueue+" strong")}).textContent`),/Riley/);
  const memberQueue=await evaluate(`document.querySelector(${JSON.stringify(rileyQueue+" button")}).textContent`);
  assert.ok(memberQueue);
  await click(rileyQueue+" button",memberQueue);
  await poll(()=>evaluate("document.querySelector('.af-night-member-filter').value==='demo-riley'&&document.querySelector('.af-night-filter').value==='pending'&&document.querySelectorAll('.af-night-cell').length===1"),"member-specific queue jump");
  await evaluate("document.querySelector('.af-night-history').open=true");
  await fillInput(".af-night-history-cutoff","2000-01-01");
  await poll(()=>evaluate("document.querySelector('.af-night-history').textContent.includes('No saved charts in this period.')"),"historical cutoff excludes later created charts");
  await click(".af-night-history button","Use latest recorded checks");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-history-card').length===3"),"restore latest history");
  const reportTheme=await evaluate("document.documentElement.dataset.theme");
  if(reportTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark historical queue");}
  await auditExpanded("unit-member-queue-dark",".af-night-dashboard",8);
  await resize(1440,900);
  if(reportTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(reportTheme)}`),"restore report theme");}
  console.log("PASS member queue jump and recorded-time historical bed-check cutoff");
  await click(".af-night-task-nav button","Perform checks");
  await quickInput("Demo staff Casey");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-quick-check'))"),"focused due checks after review");
  const dueBefore=await evaluate("Number(document.querySelector('.af-quick-progress strong').textContent)");
  const activeQuick=await evaluate("document.querySelector('.af-quick-check').dataset.memberId+'|'+document.querySelector('.af-quick-check').dataset.slot");
  await evaluate("document.querySelector('.af-quick-actions button[data-status=asleep]').click()");
  await poll(()=>evaluate(`Number(document.querySelector('.af-quick-progress strong').textContent)===${dueBefore-1}`),"one explicit quick check records exactly one observation");
  assert.ok(await evaluate(`![...document.querySelectorAll('.af-quick-check')].some(e=>e.dataset.memberId+'|'+e.dataset.slot===${JSON.stringify(activeQuick)})`));
  await poll(()=>evaluate("document.querySelector('.af-quick-receipt')?.textContent.includes('Saved:')&&document.querySelector('.af-quick-receipt').textContent.includes('Asleep')"),"confirmed saved receipt");
  assert.ok(await evaluate("document.activeElement.closest('.af-quick-receipt')!==null"));
  await click(".af-quick-receipt button","Correct last saved check");
  await setSelect(".af-quick-receipt select","awake");
  await fillText(".af-quick-receipt textarea","Fictional correction after reviewing observation");
  await auditExpanded("unit-quick-correction",".af-night-recording",8);
  await resize(1440,900);
  const correctionTheme=await evaluate("document.documentElement.dataset.theme");
  if(correctionTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark correction view");}
  await auditExpanded("unit-quick-correction-dark",".af-night-recording",8);
  await resize(1440,900);
  if(correctionTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(correctionTheme)}`),"restore correction theme");}
  await click(".af-quick-receipt button","Save correction");
  await poll(()=>evaluate("document.querySelector('.af-quick-receipt').textContent.includes('Awake')&&!document.querySelector('.af-quick-receipt .af-night-cell')"),"correction receipt");
  assert.equal(await evaluate("Number(document.querySelector('.af-quick-progress strong').textContent)"),dueBefore-1);
  await click(".af-quick-receipt button","Correct last saved check");
  assert.ok(await evaluate("document.querySelector('.af-quick-receipt .af-night-cell details summary').textContent.includes('Entry history (2)')"));
  await click(".af-quick-receipt button","Close correction");
  assert.ok(await evaluate("document.querySelector('.af-quick-earlier-note').textContent.includes('do not use a present observation')"));
  console.log("PASS saved receipt, inline correction history, no extra completion, earlier check warning");
  await click(".af-night-task-nav button","Reports");
  assert.ok(await evaluate("document.querySelector('.af-night-history')&&!document.querySelector('.af-night-timeline')"));
  await click(".af-night-task-nav button","Set up night");
  assert.ok(await evaluate("document.querySelector('.af-night-roster')&&!document.querySelector('.af-night-recording')"));
  await click(".af-night-task-nav button","Perform checks");
  await poll(()=>evaluate(`Number(document.querySelector('.af-quick-progress strong').textContent)===${dueBefore-1}`),"navigation does not record");
  console.log("PASS focused recording, explicit quick action, setup and reporting separation");
  await evaluate("document.querySelector('.af-loa-returns').open=true");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-loa-return-card select'))"),"active reported LOA return options");
  await auditExpanded("unit-loa-return-focused",".af-night-recording",8);
  await resize(1440,900);
  const returnTheme=await evaluate("document.documentElement.dataset.theme");
  if(returnTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark return view");}
  await auditExpanded("unit-loa-return-dark",".af-night-recording",8);
  await resize(1440,900);
  if(returnTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(returnTheme)}`),"restore return theme");}
  const returnId=await evaluate("document.querySelector('.af-loa-return-card').dataset.memberId");
  const returnSlot=await evaluate("document.querySelector('.af-loa-return-card select').options[0].value");
  await setSelect(".af-loa-return-card select",returnSlot);
  await click(".af-loa-return-card button","Returned — observed Awake");
  await poll(()=>evaluate(`![...document.querySelectorAll('.af-loa-return-card')].some(e=>e.dataset.memberId===${JSON.stringify(returnId)})`),"explicit return ends active range");
  await click(".af-night-task-nav button","Review chart");
  const returnCell=await evaluate(`[...document.querySelectorAll('.af-night-matrix-box')].find(e=>e.dataset.member===${JSON.stringify(returnId)}&&e.dataset.slot===${JSON.stringify(returnSlot)})?.dataset.entryType`);
  assert.equal(returnCell,"Recorded");
  assert.equal(await evaluate(`[...document.querySelectorAll('.af-night-matrix-box')].filter(e=>e.dataset.member===${JSON.stringify(returnId)}&&Number(e.dataset.slot)>Number(${JSON.stringify(returnSlot)})&&e.dataset.entryType==="Suggested"&&e.dataset.status==="awake").length>0`),true);
  console.log("PASS direct early LOA return with subsequent unconfirmed Awake suggestions");
  // Separate fictional first-night setup: create new unit without reusing
  // prior observations, apply common settings then override one member.
  const setupDate=new Date(Date.parse(nextNight+"T12:00:00Z")+86400000).toISOString().slice(0,10);
  await setInput(".af-night-date",setupDate);
  await setInput(".af-night-dashboard input[list=af-night-units]","Unit B");
  await click(".af-night-task-nav button","Set up night");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-member').length===3"),"first-night roster");
  await evaluate("[...document.querySelectorAll('.af-night-member input[type=checkbox]')].slice(0,2).forEach(e=>{if(!e.checked)e.click()})");
  await poll(()=>evaluate("document.querySelector('.af-night-shared-schedule')!==null"),"shared settings available for two selected residents");
  await evaluate("document.querySelector('.af-night-shared-schedule').open=true");
  await setSelect(".af-night-shared-schedule select","30");
  await fillInput(".af-night-shared-schedule input[type=time]","21:00");
  await click(".af-night-shared-schedule button","Apply to 2 selected new schedules");
  await poll(()=>evaluate("[...document.querySelectorAll('.af-member-schedule-summary')].length===2&&[...document.querySelectorAll('.af-member-schedule-summary')].every(e=>e.dataset.interval==='30'&&e.dataset.start==='21:00')"),"shared settings visible in compact schedule summaries");
  assert.equal(await evaluate("document.querySelectorAll('.af-member-schedule-edit[open]').length"),0);
  assert.equal(await evaluate("document.querySelectorAll('.af-night-member select').length"),2);
  assert.ok(await evaluate("[...document.querySelectorAll('.af-night-member select')].every(e=>e.getClientRects().length===0)"));
  assert.match(await evaluate("document.querySelector('.af-night-setup-preview').textContent"),/2 new schedules · 38 planned checks/);
  await evaluate("document.querySelector('.af-night-shared-schedule').open=false");
  await auditExpanded("unit-compact-setup",".af-night-roster",7);
  await resize(1440,900);
  const compactTheme=await evaluate("document.documentElement.dataset.theme");
  if(compactTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark compact setup");}
  await auditExpanded("unit-compact-setup-dark",".af-night-roster",7);
  await resize(1440,900);
  if(compactTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(compactTheme)}`),"restore compact theme");}
  await evaluate("[...document.querySelectorAll('.af-member-schedule-edit')].forEach(e=>e.open=true);document.querySelector('.af-night-shared-schedule').open=true");
  await poll(()=>evaluate("[...document.querySelectorAll('.af-night-member select')].length===2&&[...document.querySelectorAll('.af-night-member select')].every(e=>e.value==='30')"),"shared interval applied only to selected residents");
  assert.ok(await evaluate("[...document.querySelectorAll('.af-night-member input[type=time]')].filter((e,i)=>i%2===0).every(e=>e.value==='21:00')"));
  await setSelect(".af-night-member select","15");
  await poll(()=>evaluate("document.querySelector('.af-night-setup-preview').textContent.includes('56 planned checks')"),"individual override updates planned count");
  await fillInput(".af-night-member input[type=time]","06:00");
  await poll(()=>evaluate("document.querySelector('.af-night-setup-preview [role=alert]')&&document.querySelector('.af-night-roster button[type=submit]').disabled"),"invalid equal start and end prevents save");
  await fillInput(".af-night-member input[type=time]","21:00");
  await poll(()=>evaluate("!document.querySelector('.af-night-setup-preview [role=alert]')&&!document.querySelector('.af-night-roster button[type=submit]').disabled"),"valid individual schedule restores save");
  await auditExpanded("unit-first-night-shared",".af-night-roster",10);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-night-reusable').open=true");
  await click(".af-night-roster button","Save reusable roster");
  await poll(()=>evaluate("document.querySelector('.af-roster-change-confirm')?.textContent.includes('Move')"),"cross-unit preference change requires confirmation");
  const setupTheme=await evaluate("document.documentElement.dataset.theme");
  if(setupTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark roster confirmation");}
  await auditExpanded("unit-roster-change-dark",".af-night-roster",10);
  await resize(1440,900);
  if(setupTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(setupTheme)}`),"restore setup theme");}
  await click(".af-roster-change-confirm button","Keep existing roster");
  await poll(()=>evaluate("!document.querySelector('.af-roster-change-confirm')"),"cancel retains reusable roster");
  await click(".af-night-roster button","Save selected member schedules");
  await poll(()=>evaluate("document.querySelector('.af-night-roster').textContent.includes('Night schedules saved.')"),"shared settings and individual override saved");
  await click(".af-night-task-nav button","Review chart");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===56"),"new chart has individual 15/30 minute schedules");
  assert.equal(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded],.af-night-matrix-box[data-entry-type=Suggested]').length"),0);
  assert.ok(await evaluate("document.querySelector('.af-night-matrix thead').textContent.includes('15 min')&&document.querySelector('.af-night-matrix thead').textContent.includes('30 min')"));
  await setInput(".af-night-date",oldNight);
  await setInput(".af-night-dashboard input[list=af-night-units]","Unit A");
  await poll(()=>evaluate("document.querySelectorAll('.af-night-matrix-box').length===71"),"original chart unchanged by new unit setup");
  assert.ok(await evaluate("document.querySelectorAll('.af-night-matrix-box[data-entry-type=Recorded]').length>0"));
  console.log("PASS first-night shared settings, individual override, canceled roster move and historical chart preservation");
  console.log("PASS compact roster summaries, planned check preview, invalid schedule guard and six-size dark/light geometry");
  await click(".af-staff-nav button","Settings & data");
  await evaluate("[...document.querySelectorAll('.staff-tool-group')].find(e=>e.querySelector('.data-management-panel')).open=true");
  const beforeImportMember=await evaluate("document.querySelector('.af-member-picker select').value");
  const beforeImportOptions=await evaluate("[...document.querySelector('.af-member-picker select').options].map(e=>e.value)");
  const importFixture={app:"AccessFlow",backupVersion:"accessflow-backup-v1",data:{profiles:[{id:"import-fixture",name:"Fictional import review",formSubmissions:[{id:"forged",templateId:"meal-observation",templateVersion:1,template:{id:"meal-observation",version:1,title:"Altered",questions:[]},answers:{},recordedAt:100}]}],templates:[],mode:"staff",selectedProfileId:"import-fixture"}};
  const selectBackup=async payload=>evaluate(`(()=>{const input=document.querySelector('.data-management-panel input[type=file]'),dt=new DataTransfer();dt.items.add(new File([JSON.stringify(${JSON.stringify(payload)})],"fixture-backup.json",{type:"application/json"}));input.files=dt.files;input.dispatchEvent(new Event("change",{bubbles:true}));})()`);
  await selectBackup(importFixture);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('Schema conflicts with retained published version')"),"lossy import preview explains schema rejection");
  assert.ok(await evaluate("document.querySelector('.af-import-preview button[disabled]')?.textContent.includes('Replace current workspace')"));
  assert.equal(await evaluate("document.querySelector('.af-member-picker select').value"),beforeImportMember);
  await auditExpanded("backup-blocked-review",".data-management-panel",4);
  await resize(1440,900);
  const importTheme=await evaluate("document.documentElement.dataset.theme");
  if(importTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark backup preview");}
  await auditExpanded("backup-blocked-review-dark",".data-management-panel",4);
  await resize(1440,900);
  if(importTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(importTheme)}`),"restore backup theme");}
  await click(".af-import-preview button","Cancel restore");
  assert.deepEqual(await evaluate("[...document.querySelector('.af-member-picker select').options].map(e=>e.value)"),beforeImportOptions);
  importFixture.data.profiles[0].formSubmissions=[];
  importFixture.data.profiles[0].careObservations=[{id:"field-loss",kind:"drink",status:"none",source:"observed",occurredAt:100,recordedAt:101,notes:"Original",quantity:{originalValue:250,originalUnit:"mL"}}];
  await selectBackup(importFixture);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('fields would change or be removed (quantity)')"),"retained record field loss blocks import");
  assert.ok(await evaluate("document.querySelector('.af-import-preview button[disabled]')?.textContent.includes('Replace current workspace')"));
  await auditExpanded("backup-field-loss-review",".data-management-panel",4);
  await resize(1440,900);
  await click(".af-import-preview button","Cancel restore");
  delete importFixture.data.profiles[0].careObservations;
  await selectBackup(importFixture);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('No exclusions detected')"),"clean preview before stale selection");
  const otherImportMember=beforeImportOptions.find(id=>id!==beforeImportMember);
  assert.ok(otherImportMember);
  await setSelect(".af-member-picker select",otherImportMember);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('Current workspace changed since this review')"),"member change invalidates preview");
  await setSelect(".af-member-picker select",beforeImportMember);
  await poll(()=>evaluate("Boolean(document.querySelector('.af-import-preview')?.textContent.includes('Current workspace changed since this review')&&document.querySelector('.af-import-preview button[disabled]')?.disabled)"),"returning to original selection does not revive preview");
  const staleTheme=await evaluate("document.documentElement.dataset.theme");
  if(staleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate("document.documentElement.dataset.theme==='dark'"),"dark stale import preview");}
  await auditExpanded("backup-stale-review-dark",".data-management-panel",4);
  await resize(1440,900);
  if(staleTheme!=="dark"){await evaluate("document.querySelector('.theme-segment-button').click()");await poll(()=>evaluate(`document.documentElement.dataset.theme===${JSON.stringify(staleTheme)}`),"restore stale review theme");}
  await click(".af-import-preview button","Cancel restore");
  console.log("PASS retained field loss blocks restore and stale review never revives");
  importFixture.data.documentationDate="2026-12-06";
  await selectBackup(importFixture);
  await poll(()=>evaluate("document.querySelector('.af-import-compatibility')?.textContent.includes('Legacy backup has no separate schedule date')"),"legacy schedule fallback disclosed");
  assert.ok(await evaluate("document.activeElement===document.querySelector('.af-import-preview h3')"));
  // Legacy representations remain compatible; replacement omissions require separate consent.
  await poll(()=>evaluate("Boolean(document.querySelector('.af-historical-replacement'))"),"legacy replacement consequences");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-import-preview button[disabled]'))"),true);
  await evaluate("document.querySelector('.af-handoff-omission-ack').click()");
  await poll(()=>evaluate("!document.querySelector('.af-import-preview button[disabled]')"),"acknowledged compatible legacy replacement");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-import-preview button[disabled]'))"),false);
  await evaluate("document.querySelector('.af-import-compatibility').open=true");
  await auditExpanded("backup-compatible-legacy",".data-management-panel",4);
  await resize(1440,900);
  await click(".af-import-preview button","Cancel restore");
  await poll(()=>evaluate("document.activeElement===document.querySelector('.data-management-panel input[type=file]')"),"cancel returns keyboard focus to backup selector");
  console.log("PASS disclosed legacy date fallback and restore review focus");
  await selectBackup(importFixture);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('No exclusions detected')"),"clean import preview");
  assert.equal(await evaluate("document.querySelector('.af-member-picker select').value"),beforeImportMember);
  assert.equal(await evaluate("Boolean(document.querySelector('.af-import-preview button[disabled]'))"),true);
  await evaluate("document.querySelector('.af-handoff-omission-ack').click()");
  await poll(()=>evaluate("!document.querySelector('.af-import-preview button[disabled]')"),"explicit consent for clean replacement omissions");
  await click(".af-import-preview button","Replace current workspace");
  await poll(()=>evaluate("document.querySelector('.af-member-picker select').value==='import-fixture'"),"confirmed clean import replaces workspace");
  console.log("PASS blocked schema import, cancellation, clean preview and explicit restoration");
  // Fresh fictional care scenario: explicit task source and retained plan reference.
  await chooseScenario("care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-form'))"),"task assistance care form");
  await click(".af-care-kind-grid button","Task assistance");
  await setInput(".af-assistance-task","Laundry sorting");
  await setInput(".af-assistance-plan","Demo support plan v1 / daily living");
  await evaluate("(()=>{const s=document.querySelectorAll('.af-care-form select');s[0].value='observed';s[0].dispatchEvent(new Event('change',{bubbles:true}));s[1].value='verbal';s[1].dispatchEvent(new Event('change',{bubbles:true}));})()");
  await auditExpanded("care-task-assistance-entry",".af-care-form",7);
  await resize(1440,900);
  await click(".af-care-form button","Save observation");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-receipt')?.textContent.includes('Laundry sorting')&&document.querySelector('.af-care-receipt')?.textContent.includes('Demo support plan v1')&&document.querySelector('.af-care-receipt')?.textContent.includes('Staff directly observed'))"),"task assistance receipt");
  await auditExpanded("care-task-assistance-receipt",".af-care-form",7);
  await resize(1440,900);
  console.log("PASS task assistance source and plan reference");
  // Create an explicit fictional draft and review, link a factual report, then retire the reference.
  await evaluate("document.querySelector('.af-care-plan-register').open=true");
  await setInput(".af-plan-reference","Fictional daily living plan / v1");
  await evaluate("document.querySelector('.af-care-plan-register input[value=task-assistance]').click()");
  await click(".af-care-plan-register button","Save plan draft");
  await poll(()=>evaluate("document.querySelector('.af-care-plan-register [role=status]')?.textContent==='Draft revision saved.'"),"saved plan draft");
  await setInput(".af-plan-reviewer","Demo reviewer");
  await click(".af-care-plan-register button","Record review");
  await poll(()=>evaluate("document.querySelector('.af-care-plan-register [role=status]')?.textContent.includes('Review recorded')"),"explicit plan review");
  await auditExpanded("care-plan-register",".af-care-plan-register",7);
  await resize(1440,900);
  await click(".af-care-kind-grid button","Task assistance");
  await setInput(".af-assistance-task","Laundry folding");
  await evaluate("(()=>{const s=document.querySelectorAll('.af-care-form select');s[0].value='observed';s[0].dispatchEvent(new Event('change',{bubbles:true}));s[1].value='verbal';s[1].dispatchEvent(new Event('change',{bubbles:true}));})()");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-plan-link select option:nth-child(2)'))"),"eligible reviewed reference");
  await evaluate("(()=>{const s=document.querySelector('.af-plan-link select');s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await click(".af-care-form button","Save observation");
  await poll(()=>evaluate("document.querySelector('.af-care-receipt')?.textContent.includes('Linked reference: Fictional daily living plan / v1')"),"retained linked receipt");
  await click(".af-care-plan-register button","Retire reference");
  await poll(()=>evaluate("document.querySelector('.af-care-plan-register [role=status]')?.textContent==='Retirement recorded.'"),"explicit plan retirement");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-plan-link select'))"),false);
  assert.ok(await evaluate("document.querySelector('.af-care-receipt')?.textContent.includes('Linked reference: Fictional daily living plan / v1')"));
  await auditExpanded("care-plan-retained-receipt",".af-care-form",7);
  await resize(1440,900);
  console.log("PASS versioned plan reference and historical receipt");
  // Add a reviewed bowel reference and use the existing conditional form engine.
  await setInput(".af-plan-reference","Fictional bowel observation plan");
  await evaluate("document.querySelector('.af-care-plan-register input[value=bowel]').click()");
  await click(".af-care-plan-register button","Save plan draft");
  await click(".af-care-plan-register button","Record review");
  await poll(()=>evaluate("document.querySelector('.af-care-plan-register [role=status]')?.textContent.includes('Review recorded')"),"reviewed descriptive form reference");
  await click(".af-staff-nav button","Forms & tracking");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-form-observation-context'))"),"descriptive observation form");
  await setSelect(".af-form-template-select","bowel-observation:1");
  await setSelect("#conditional-status","none");
  await evaluate("document.querySelector('.af-form-observation-context').open=true;document.querySelector('.af-form-context-enabled').click()");
  await setSelect(".af-form-context-source","reported");
  await setInput(".af-form-context-reference","Original external reference");
  await poll(()=>evaluate("document.querySelector('.af-form-context-plan')?.options.length===2"),"exact reviewed form reference");
  await evaluate("(()=>{const s=document.querySelector('.af-form-context-plan');s.value=s.options[1].value;s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  // Version switching and staff navigation retain the context, without copying it to another form.
  const chosenPlan=await evaluate("document.querySelector('.af-form-context-plan').value");
  await setSelect(".af-form-template-select","meal-observation:1");
  assert.equal(await evaluate("document.querySelector('.af-form-context-enabled').checked"),false);
  await setSelect(".af-form-template-select","bowel-observation:1");
  await poll(()=>evaluate("document.querySelector('.af-form-context-reference')?.value==='Original external reference'"),"version-specific context restored");
  await click(".af-staff-nav button","Residential care");
  await click(".af-staff-nav button","Forms & tracking");
  await setSelect(".af-form-template-select","bowel-observation:1");
  await poll(()=>evaluate("document.querySelector('.af-form-context-source')?.value==='reported'&&document.querySelector('.af-form-context-reference')?.value==='Original external reference'"),"context retained after navigation");
  assert.equal(await evaluate("document.querySelector('.af-form-context-plan').value"),chosenPlan);
  await evaluate("document.querySelector('.af-form-observation-context').open=true");
  await click(".af-observation-form button","Reset form");
  await poll(()=>evaluate("document.querySelector('.af-form-reset-confirm')?.textContent.includes('observation context')"),"context reset confirmation");
  await click(".af-form-reset-confirm button","Keep draft");
  assert.equal(await evaluate("document.querySelector('.af-form-context-plan').value"),chosenPlan);
  await auditExpanded("descriptive-form-context",".af-form-observation-context",5);
  await resize(1440,900);
  await click(".af-observation-form button","Submit observation");
  await poll(()=>evaluate("document.querySelector('.af-form-receipt')?.textContent.includes('Linked reference: Fictional bowel observation plan')"),"linked form receipt");
  await evaluate("document.querySelector('.af-submitted-form').open=true");
  await poll(()=>evaluate("document.querySelector('.af-form-retained-context')?.textContent.includes('Staff recorded member report')&&document.querySelector('.af-form-retained-context')?.textContent.includes('Original external reference')"),"retained descriptive context");
  await auditExpanded("descriptive-form-history",".af-conditional-forms",5);
  await resize(1440,900);
  console.log("PASS exact linked descriptive form and retained provenance");
  await click(".af-presentation button","Return to sandbox");
  await poll(()=>evaluate("document.querySelector('.af-presentation button')?.textContent==='Start guided demo'"),"return to sandbox");
  await evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
  assert.equal(await evaluate("JSON.stringify(Object.entries(localStorage).filter(([key])=>key.startsWith('accessflow.public-demo.v1:')).sort())"),sandbox);
  console.log("PASS guided care, four layouts, reset and sandbox storage isolation");
  // Real reload must exercise the persistent sandbox, not the intentionally ephemeral guided session.
  await click(".af-staff-nav button","Residential care");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-plan-register'))"),"sandbox plan register");
  await evaluate("document.querySelector('.af-care-plan-register').open=true");
  await setInput(".af-plan-reference","Fictional reload discomfort reference");
  await evaluate("document.querySelector('.af-care-plan-register input[value=pain-discomfort]').click()");
  await click(".af-care-plan-register button","Save plan draft");
  await setInput(".af-plan-reviewer","Reload test reviewer");
  await click(".af-care-plan-register button","Record review");
  await poll(()=>evaluate("document.querySelector('.af-care-plan-register [role=status]')?.textContent.includes('Review recorded')"),"sandbox reviewed reference");
  await click(".af-staff-nav button","Forms & tracking");
  await evaluate("document.querySelector('.af-form-designer').open=true");
  await setSelect(".af-descriptive-starter","pain-discomfort");
  await click(".af-form-designer button","Publish form version");
  await poll(()=>evaluate("Array.from(document.querySelector('.af-form-template-select').options).some(o=>o.textContent.includes('Pain / discomfort observation'))"),"published fictional starter");
  const reloadTemplate=await evaluate("Array.from(document.querySelector('.af-form-template-select').options).find(o=>o.textContent.includes('Pain / discomfort observation')).value");
  await setSelect(".af-form-template-select",reloadTemplate);
  await setSelect("#conditional-observation-status","unknown");
  await evaluate("document.querySelector('.af-form-observation-context').open=true;document.querySelector('.af-form-context-enabled').click()");
  await setSelect(".af-form-context-kind","pain-discomfort");
  await setSelect(".af-form-context-source","reported");
  await setInput(".af-form-context-reference","Fictional original reload text");
  await poll(()=>evaluate("Array.from(document.querySelector('.af-form-context-plan').options).some(o=>o.textContent.includes('Fictional reload discomfort reference'))"),"eligible reload reference");
  const reloadPlan=await evaluate("Array.from(document.querySelector('.af-form-context-plan').options).find(o=>o.textContent.includes('Fictional reload discomfort reference')).value");
  await setSelect(".af-form-context-plan",reloadPlan);
  await poll(()=>evaluate("Object.entries(localStorage).some(([k,v])=>k.startsWith('accessflow.public-demo.v1:')&&v.includes('Fictional original reload text')&&v.includes('observationDraft'))"),"persisted draft before reload");
  await send("Page.reload",{ignoreCache:true});
  await poll(()=>evaluate("Boolean(document.querySelector('.af-staff-nav'))"),"sandbox staff after actual reload");
  await click(".af-staff-nav button","Forms & tracking");
  await setSelect(".af-form-template-select",reloadTemplate);
  await poll(()=>evaluate("document.querySelector('.af-form-context-reference')?.value==='Fictional original reload text'&&document.querySelector('.af-form-context-source')?.value==='reported'&&document.querySelector('#conditional-observation-status')?.value==='unknown'"),"actual reload retained draft");
  assert.equal(await evaluate("document.querySelector('.af-form-context-plan').value"),reloadPlan);
  await evaluate("document.querySelector('.af-form-observation-context').open=true");
  await auditExpanded("descriptive-context-reload",".af-form-observation-context",5);
  await resize(1440,900);
  await click(".af-observation-form button","Submit observation");
  await poll(()=>evaluate("document.querySelector('.af-form-receipt')?.textContent.includes('Linked reference: Fictional reload discomfort reference')"),"reloaded draft explicit submission");
  console.log("PASS actual sandbox reload retains exact form and plan context");
  // Explicitly configure a newer version of the same template; preserve original unconfigured history.
  await evaluate("document.querySelector('.af-form-designer').open=true");
  await setSelect(".af-form-designer select",reloadTemplate.split(":")[0]);
  await setSelect(".af-designer-category","pain-discomfort");
  await click(".af-form-designer button","Publish form version");
  const configuredTemplate=reloadTemplate.split(":")[0]+":2";
  await poll(()=>evaluate("Array.from(document.querySelector('.af-form-template-select').options).some(o=>o.value.endsWith(':2')&&o.textContent.includes('Pain / discomfort observation'))"),"configured version published");
  await setSelect(".af-form-template-select",configuredTemplate);
  await setSelect("#conditional-observation-status","not-observed");
  await evaluate("document.querySelector('.af-form-observation-context').open=true;document.querySelector('.af-form-context-enabled').click()");
  await poll(()=>evaluate("document.querySelector('.af-form-context-fixed')?.textContent.includes('Pain / discomfort')"),"fixed published category");
  assert.equal(await evaluate("Boolean(document.querySelector('.af-form-context-kind'))"),false);
  await setSelect(".af-form-context-source","observed");
  await setSelect(".af-form-context-plan",reloadPlan);
  await auditExpanded("configured-observation-context",".af-form-observation-context",5);
  await resize(1440,900);
  await click(".af-observation-form button","Submit observation");
  await poll(()=>evaluate("document.querySelector('.af-form-receipt')?.textContent.includes('(v2)')&&document.querySelector('.af-form-receipt')?.textContent.includes('Linked reference: Fictional reload discomfort reference')"),"configured version receipt");
  await click(".af-staff-nav button","Residential care");
  await evaluate("document.querySelector('.af-care-snapshot').open=true");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-snapshot-descriptive'))"),"historical descriptive report");
  await setSelect(".af-descriptive-kind","pain-discomfort");
  await setSelect(".af-descriptive-source","reported");
  await poll(()=>evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form summary')?.textContent.includes('(v1)')"),"reported original version");
  assert.equal(await evaluate("document.querySelectorAll('.af-snapshot-descriptive .af-submitted-form').length"),1);
  await setSelect(".af-descriptive-source","observed");
  await poll(()=>evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form summary')?.textContent.includes('(v2)')"),"observed configured version");
  assert.equal(await evaluate("document.querySelectorAll('.af-snapshot-descriptive .af-submitted-form').length"),1);
  await evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form').open=true");
  await auditExpanded("descriptive-history-filter",".af-snapshot-descriptive",3);
  await resize(1440,900);
  console.log("PASS explicit published category and exact-source historical filters");
  const exactRevision=await evaluate("Array.from(document.querySelector('.af-descriptive-plan').options).find(o=>o.textContent.includes('Fictional reload discomfort reference')).value");
  await setSelect(".af-descriptive-plan","unlinked");
  await poll(()=>evaluate("document.querySelector('.af-descriptive-visible-count')?.textContent.startsWith('Showing 0 ')"),"no unlinked matching forms");
  await setSelect(".af-descriptive-plan",exactRevision);
  await poll(()=>evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form summary')?.textContent.includes('(v2)')"),"exact historical revision filter");
  await auditExpanded("descriptive-exact-revision-filter",".af-snapshot-descriptive",3);
  await resize(1440,900);
  await evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form').open=false;window.print=()=>{}");
  await click(".af-care-snapshot button","Print historical care report");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-print-target .af-printed-form'))"),"static expanded print record");
  assert.match(await evaluate("document.querySelector('.af-care-print-target .af-descriptive-print-filters').textContent"),/Fictional reload discomfort reference/);
  assert.match(await evaluate("document.querySelector('.af-care-print-target .af-printed-form').textContent"),/Not observed during this period/);
  assert.equal(await evaluate("document.querySelectorAll('.af-care-print-target .af-printed-form').length"),1);
  await send("Emulation.setEmulatedMedia",{media:"print"});
  assert.ok(await evaluate("document.querySelector('.af-care-print-target .af-printed-form dd').getBoundingClientRect().height>0"));
  await send("Emulation.setEmulatedMedia",{media:"screen"});
  await evaluate("window.dispatchEvent(new Event('afterprint'))");
  await poll(()=>evaluate("document.querySelector('.af-descriptive-plan')?.value!==undefined"),"print filter restored");
  assert.equal(await evaluate("document.querySelector('.af-descriptive-plan').value"),exactRevision);
  // Preserve the screen disclosure through print, including the open state.
  await evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form').open=true");
  await click(".af-care-snapshot button","Print historical care report");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-care-print-target .af-printed-form'))"),"expanded print repeat");
  assert.equal(await evaluate("document.querySelector('.af-descriptive-screen-records').hidden"),true);
  assert.equal(await evaluate("document.querySelector('.af-descriptive-screen-records .af-submitted-form').open"),true);
  await evaluate("window.dispatchEvent(new Event('afterprint'))");
  await poll(()=>evaluate("document.querySelector('.af-printed-form')===null"),"repeat print resets");
  assert.equal(await evaluate("document.querySelector('.af-snapshot-descriptive .af-submitted-form').open"),true);
  const originalCutoff=await evaluate("document.querySelector('.af-care-snapshot-date').value");
  await fillInput(".af-care-snapshot-date","2000-01-01");
  await poll(()=>evaluate("document.querySelector('.af-descriptive-visible-count')?.textContent.startsWith('Showing 0 of 0')"),"empty cutoff retains active descriptive filter");
  assert.equal(await evaluate("document.querySelector('.af-descriptive-plan').value"),exactRevision);
  await fillInput(".af-care-snapshot-date",originalCutoff);
  await poll(()=>evaluate("document.querySelector('.af-descriptive-visible-count')?.textContent.startsWith('Showing 1 of')"),"restored cutoff retains exact filter");
  assert.equal(await evaluate("document.querySelector('.af-descriptive-plan').value"),exactRevision);
  console.log("PASS descriptive disclosure print continuity and empty-cutoff filter retention");
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("Boolean(document.querySelector('.handoff-report-panel pre'))"),"staff handoff after descriptive forms");
  const handoffDay=await evaluate("new Date().toLocaleDateString('en-CA')");
  await fillInput(".af-staff-content label:has(input[type=date]) input[type=date]",handoffDay);
  await poll(()=>evaluate("document.querySelector('.handoff-report-panel pre')?.textContent.includes('Fictional reload discomfort reference')"),"source-separated descriptive handoff");
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Unknown \/ not established/);
  assert.match(await evaluate("document.querySelector('.handoff-report-panel pre').textContent"),/Not observed during this period/);
  console.log("PASS exact revision filter, expanded print and descriptive staff handoff");
  await setInput(".af-handoff-reviewer","Fictional staff reviewer");
  await click(".af-handoff-review button","Prepare attributed review copy");
  await poll(()=>evaluate("document.querySelector('.af-handoff-review-status')?.textContent.includes('Fictional staff reviewer')"),"explicit handoff review");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-handoff-review button')).find(b=>b.textContent==='Download reviewed copy').disabled"),false);
  await auditExpanded("staff-handoff-review",".af-handoff-review",5);
  await resize(1440,900);
  await fillInput(".af-staff-content label:has(input[type=date]) input[type=date]","2001-01-01");
  await poll(()=>evaluate("document.querySelector('.af-handoff-review-status')?.textContent.includes('Prepare a new review copy')"),"changed date invalidates review");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-handoff-review button')).find(b=>b.textContent==='Download reviewed copy').disabled"),true);
  await click(".af-handoff-review button","Clear local review");
  await click(".af-handoff-review button","Review unfinished forms");
  await poll(()=>evaluate("Boolean(document.querySelector('.af-conditional-forms'))"),"unfinished forms navigation");
  console.log("PASS explicit local handoff review and unfinished documentation navigation");
  await click(".af-staff-nav button","Reports");
  await fillInput(".af-staff-content label:has(input[type=date]) input[type=date]",handoffDay);
  await poll(()=>evaluate("document.querySelector('.handoff-report-panel pre')?.textContent.includes('Fictional reload discomfort reference')"),"current handoff before saving history");
  await setInput(".af-handoff-reviewer","Historical fictional reviewer");
  await click(".af-handoff-review button","Prepare attributed review copy");
  await click(".af-handoff-review button","Save historical review");
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(1)')"),"saved handoff history");
  await evaluate("document.querySelector('.af-handoff-history').open=true;document.querySelector('.af-handoff-history-row').open=true");
  assert.match(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),/Historical fictional reviewer/);
  assert.match(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),/Unknown \/ not established/);
  assert.match(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),/not authenticated sign-off, clinical approval or completion/);
  await auditExpanded("historical-handoff-review",".af-handoff-history",2);
  await resize(1440,900);
  const historyCutoff=await evaluate("document.querySelector('.af-handoff-history-cutoff').value");
  await fillInput(".af-handoff-history-cutoff","2001-01-01");
  await poll(()=>evaluate("document.querySelector('.af-handoff-history-count')?.textContent.startsWith('0 saved reviews')"),"historical save cutoff excludes later review");
  await fillInput(".af-handoff-history-cutoff",historyCutoff);
  await poll(()=>evaluate("document.querySelector('.af-handoff-history-count')?.textContent.startsWith('1 saved reviews')"),"restored history cutoff");
  await click(".af-staff-nav button","Forms & tracking");
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(1)')"),"saved history survives navigation");
  console.log("PASS persistent historical handoff review, cutoff and navigation");
  // Preserve exact historical text across a real reload in the persistent sandbox.
  await evaluate("document.querySelector('.af-handoff-history').open=true;document.querySelector('.af-handoff-history-row').open=true");
  const savedHistoryText=await evaluate("document.querySelector('.af-handoff-history-row pre').textContent");
  const reviewedMember=await evaluate("document.querySelector('.af-member-picker select').value");
  await poll(()=>evaluate("Object.entries(localStorage).some(([k,v])=>k.startsWith('accessflow.public-demo.v1:')&&v.includes('handoffReviews')&&v.includes('Historical fictional reviewer'))"),"saved review reaches browser storage");
  await evaluate("window.__handoffReloadMarker=true");
  await send("Page.reload",{ignoreCache:true});
  await poll(()=>evaluate("!window.__handoffReloadMarker&&Boolean(document.querySelector('.af-staff-nav'))"),"actual historical review page reload");
  assert.equal(await evaluate("document.querySelector('.af-member-picker select').value"),reviewedMember);
  await click(".af-staff-nav button","Reports");
  await fillInput(".af-staff-content label:has(input[type=date]) input[type=date]",handoffDay);
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(1)')"),"saved review after actual reload");
  await evaluate("document.querySelector('.af-handoff-history').open=true;document.querySelector('.af-handoff-history-row').open=true");
  assert.equal(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),savedHistoryText);
  // Intercept the browser download boundary and inspect the actual Blob bytes, without writing personal files.
  const downloadText=await evaluate(`(async()=>{
    const create=URL.createObjectURL,anchorClick=HTMLAnchorElement.prototype.click;
    let captured,filename;
    try{
      URL.createObjectURL=blob=>{captured=blob;return create.call(URL,blob)};
      HTMLAnchorElement.prototype.click=function(){filename=this.download};
      document.querySelector('.af-handoff-history-row button').click();
      return {text:await captured.text(),filename};
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=anchorClick}
  })()`);
  assert.equal(downloadText.text,savedHistoryText);
  assert.match(downloadText.filename,/historical-handoff\.txt$/);
  await auditExpanded("historical-handoff-reloaded",".af-handoff-history",2);
  await resize(1440,900);
  // The prior import fixture may leave one profile. Create a fictional second member through the UI if needed.
  let otherMember=await evaluate("Array.from(document.querySelector('.af-member-picker select').options).find(o=>o.value&&o.value!=="+JSON.stringify(reviewedMember)+")?.value");
  if(!otherMember){
   await click(".af-staff-nav button","Members");
   await evaluate("document.querySelectorAll('.staff-tool-group').forEach(e=>e.open=true)");
   await setInput(".profile-panel .compact-form input","Fictional handoff isolation member");
   await click(".profile-panel .compact-form button","Add");
   await poll(()=>evaluate("document.querySelector('.af-member-picker select').value!=="+JSON.stringify(reviewedMember)),"new fictional member selected");
   otherMember=await evaluate("document.querySelector('.af-member-picker select').value");
  }else await setSelect(".af-member-picker select",otherMember);
  assert.notEqual(otherMember,reviewedMember);
  await click(".af-staff-nav button","Reports");
  await fillInput(".af-staff-content label:has(input[type=date]) input[type=date]",handoffDay);
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(0)')"),"isolated member has no saved review");
  assert.equal(await evaluate("document.querySelector('.af-handoff-history')?.textContent.includes('Historical fictional reviewer')"),false);
  await setSelect(".af-member-picker select",reviewedMember);
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(1)')"),"original member review restored");
  await evaluate("document.querySelector('.af-handoff-history').open=true;document.querySelector('.af-handoff-history-row').open=true");
  assert.equal(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),savedHistoryText);
  console.log("PASS actual saved handoff reload, exact download bytes and profile isolation");
  const retainedReview=await evaluate("JSON.parse(localStorage.getItem('accessflow.public-demo.v1:accessflow.profiles.v5')).find(p=>p.id==="+JSON.stringify(reviewedMember)+").handoffReviews[0]");
  await click(".af-staff-nav button","Settings & data");
  await poll(()=>evaluate("Boolean(document.querySelector('.data-management-panel input[type=file]'))"),"backup conflict review route");
  const candidate={app:"AccessFlow",backupVersion:"accessflow-backup-v1",data:{profiles:[{id:reviewedMember,name:"Fictional conflict candidate",handoffReviews:[{...retainedReview,report:"Changed fictional snapshot"}]}],templates:[],mode:"staff",selectedProfileId:reviewedMember}};
  await selectBackup(candidate);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('Incoming history conflicts with retained review identity')"),"retained historical review conflict blocks replacement");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await click(".af-import-preview button","Cancel restore");
  candidate.data.profiles[0].handoffReviews=[];
  await selectBackup(candidate);
  await poll(()=>evaluate("Boolean(document.querySelector('.af-handoff-omission-ack'))"),"omitted saved review consequence");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await evaluate("document.querySelector('.af-handoff-omission-ack').click()");
  await poll(()=>evaluate("!Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),"explicit omission acknowledgement enables reviewed replacement");
  await auditExpanded("handoff-replacement-consequences",".data-management-panel",5);
  await resize(1440,900);
  await selectBackup(candidate);
  await poll(()=>evaluate("Boolean(document.querySelector('.af-handoff-omission-ack')&&!document.querySelector('.af-handoff-omission-ack').checked)"),"new file review cannot reuse omission consent");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await click(".af-import-preview button","Cancel restore");
  await click(".af-staff-nav button","Reports");
  await poll(()=>evaluate("document.querySelector('.af-handoff-history summary')?.textContent.includes('(1)')"),"cancelled replacement preserved historical review");
  await evaluate("document.querySelector('.af-handoff-history').open=true;document.querySelector('.af-handoff-history-row').open=true");
  assert.equal(await evaluate("document.querySelector('.af-handoff-history-row pre').textContent"),savedHistoryText);
  console.log("PASS retained handoff conflict blocks restore and omission acknowledgement is preview-scoped");
  const residentialProfile=await evaluate("JSON.parse(localStorage.getItem('accessflow.public-demo.v1:accessflow.profiles.v5')).find(p=>p.id==="+JSON.stringify(reviewedMember)+")");
  await click(".af-staff-nav button","Settings & data");
  const alteredProfile=JSON.parse(JSON.stringify(residentialProfile));
  alteredProfile.formSubmissions[0].answers["observation-status"]="declined";
  const historicalCandidate={...candidate,data:{...candidate.data,profiles:[alteredProfile]}};
  await selectBackup(historicalCandidate);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('Submitted forms replacement')"),"retained submitted form conflict");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await auditExpanded("residential-history-conflict",".data-management-panel",4);
  await resize(1440,900);
  await click(".af-import-preview button","Cancel restore");
  console.log("PASS retained residential form conflict blocks replacement");
  // Create a real persistent manual measurement before inspecting a rewritten backup.
  await click(".af-staff-nav button","Forms & tracking");
  await click(".af-structured-tracking button","Metric (mL)");
  await fillInput(".af-manual-measurement-form input","250");
  await click(".af-manual-measurement-form button","Record quantity");
  await poll(()=>evaluate("document.querySelector('.af-measurement-receipt')?.textContent.includes('Saved: 250 mL')"),"retained tracking measurement saved");
  const trackingProfile=await poll(()=>evaluate("(()=>{const p=JSON.parse(localStorage.getItem('accessflow.public-demo.v1:accessflow.profiles.v5')).find(p=>p.id==="+JSON.stringify(reviewedMember)+");return p.tracking?.measurements?.some(m=>m.originalValue===250&&m.originalUnit==='mL')?p:null})()"),"measurement reaches persistent storage");
  const changedTracking=JSON.parse(JSON.stringify(trackingProfile));
  const measurement=changedTracking.tracking.measurements.find(m=>m.originalValue===250&&m.originalUnit==="mL");
  measurement.originalValue=275;measurement.normalizedValue=275;
  const trackingCandidate={...candidate,data:{...candidate.data,profiles:[changedTracking]}};
  await click(".af-staff-nav button","Settings & data");
  await selectBackup(trackingCandidate);
  await poll(()=>evaluate("document.querySelector('.af-import-preview')?.textContent.includes('Measurements replacement')"),"retained measurement conflict");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await auditExpanded("tracking-history-conflict",".data-management-panel",4);
  await resize(1440,900);
  await click(".af-import-preview button","Cancel restore");
  console.log("PASS retained measurement conflict blocks replacement");
  // Inspect categories without overriding the global blocking count or exposing original answer values.
  const diagnosticCandidate=JSON.parse(JSON.stringify(trackingCandidate));
  diagnosticCandidate.data.profiles[0].formSubmissions[0].answers["observation-status"]="declined";
  await selectBackup(diagnosticCandidate);
  await poll(()=>evaluate("document.querySelector('.af-backup-category-issues')?.textContent.includes('Measurements replacement')&&document.querySelector('.af-backup-category-issues')?.textContent.includes('Submitted forms replacement')"),"combined category diagnostics");
  await setSelect(".af-backup-category","Measurements");
  await poll(()=>evaluate("document.querySelector('.af-backup-category-issues')?.textContent.includes('Measurements replacement')&&!document.querySelector('.af-backup-category-issues')?.textContent.includes('Submitted forms replacement')"),"measurement category filter");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await setSelect(".af-backup-category","Submitted forms");
  await poll(()=>evaluate("document.querySelector('.af-backup-category-issues')?.textContent.includes('Submitted forms replacement')&&!document.querySelector('.af-backup-category-issues')?.textContent.includes('Measurements replacement')"),"submitted form category filter");
  await auditExpanded("backup-category-review",".data-management-panel",5);
  await resize(1440,900);
  await setSelect(".af-backup-category","");
  await poll(()=>evaluate("document.querySelector('.af-backup-category-issues')?.textContent.includes('Measurements replacement')&&document.querySelector('.af-backup-category-issues')?.textContent.includes('Submitted forms replacement')"),"all diagnostics restored");
  await click(".af-import-preview button","Cancel restore");
  console.log("FOCUS DIAGNOSTIC",JSON.stringify(await evaluate(`(()=>{const e=document.querySelector('.data-management-panel input[type=file]'),a=document.activeElement,s=e&&getComputedStyle(e);return {activeTag:a?.tagName,activeType:a?.type,activeClass:a?.className,connected:e?.isConnected,display:s?.display,visibility:s?.visibility,tabIndex:e?.tabIndex,disabled:e?.disabled,rects:e?.getClientRects().length,disclosures:(()=>{const rows=[];for(let p=e?.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS")rows.push(p.open);return rows})(),inert:Boolean(e?.closest("[inert]")),documentFocused:document.hasFocus(),preview:Boolean(document.querySelector('.af-import-preview'))}})()`)));
  await poll(()=>evaluate("document.activeElement===document.querySelector('.data-management-panel input[type=file]')"),"category review cancellation focus");
  console.log("PASS category diagnostic navigation preserves global restore blocking");
  // Explicit export is count-only, independent of the selected category, and cannot authorize restore.
  await selectBackup(diagnosticCandidate);
  await poll(()=>evaluate("Boolean(document.querySelector('.af-download-integrity-review'))"),"redacted review export available");
  await setSelect(".af-backup-category","Measurements");
  const reviewExport=await evaluate(`(async()=>{
    const create=URL.createObjectURL,anchorClick=HTMLAnchorElement.prototype.click;
    let captured,filename;
    try{
      URL.createObjectURL=blob=>{captured=blob;return create.call(URL,blob)};
      HTMLAnchorElement.prototype.click=function(){filename=this.download};
      document.querySelector('.af-download-integrity-review').click();
      return {text:await captured.text(),filename};
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=anchorClick}
  })()`);
  assert.equal(reviewExport.filename,"accessflow-redacted-integrity-review.json");
  const reviewSummary=JSON.parse(reviewExport.text);
  assert.equal(reviewSummary.status,"blocked");
  assert.equal(reviewSummary.blockingDiagnostics,Number(await evaluate("document.querySelector('.af-import-preview [role=alert]').textContent.match(/\\d+/)[0]")));
  assert.ok(reviewSummary.categories.some(c=>c.category==="Measurements"&&c.blockingDiagnostics>0));
  assert.ok(reviewSummary.categories.some(c=>c.category==="Submitted forms"&&c.blockingDiagnostics>0));
  for(const privateText of ["fixture-backup.json","Historical fictional reviewer","Fictional reload discomfort reference","observation-status","Changed fictional snapshot"])assert.equal(reviewExport.text.includes(privateText),false,privateText);
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Replace current workspace').disabled"),true);
  await auditExpanded("redacted-integrity-review",".data-management-panel",5);
  await resize(1440,900);
  await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Cancel restore').focus()");
  console.log("KEYBOARD CANCEL BEFORE",JSON.stringify(await evaluate(`(()=>{const b=[...document.querySelectorAll(".af-import-preview button")].find(b=>b.textContent==="Cancel restore");return {focused:document.activeElement===b,activeTag:document.activeElement?.tagName,disclosure:b?.closest("details")?.open}})()`)));
  assert.equal(await evaluate("document.activeElement===Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Cancel restore')"),true,"cancel button can receive keyboard focus");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",text:"\r",unmodifiedText:"\r",windowsVirtualKeyCode:13});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
  console.log("KEYBOARD CANCEL AFTER",JSON.stringify(await evaluate(`(()=>({preview:!!document.querySelector(".af-import-preview"),activeTag:document.activeElement?.tagName,activeType:document.activeElement?.type,disclosure:document.querySelector(".data-management-panel")?.closest("details")?.open}))()`)));
  await poll(()=>evaluate("!document.querySelector('.af-import-preview')&&document.activeElement===document.querySelector('.data-management-panel input[type=file]')"),"keyboard cancel restores native import focus");
  assert.equal(await evaluate("document.querySelector('.file-input-button').matches(':focus-within')"),true);
  await selectBackup(diagnosticCandidate);
  await poll(()=>evaluate("Boolean(document.querySelector('.af-import-preview'))"),"reopen for Space cancellation");
  await evaluate("Array.from(document.querySelectorAll('.af-import-preview button')).find(b=>b.textContent==='Cancel restore').focus()");
  assert.equal(await evaluate("document.activeElement.textContent"),"Cancel restore");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",text:" ",windowsVirtualKeyCode:32});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await poll(()=>evaluate("!document.querySelector('.af-import-preview')&&document.activeElement===document.querySelector('.data-management-panel input[type=file]')"),"Space cancel restores native import focus");
  console.log("PASS redacted all-category integrity review Blob and keyboard cancellation");
  console.log("PASS member/staff help and compact navigation");
  }
} finally {
  socket?.close();
  browser.kill();
  server.kill();
  await delay(300);
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}

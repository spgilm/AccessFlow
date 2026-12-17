import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "vite";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";

test("actual member components render dedicated settings, reversible header controls, and all world/game entries",async t=>{
 const server=await createServer({server:{middlewareMode:true,hmr:false},appType:"custom"});
 try {
  const {default:Header}=await server.ssrLoadModule("/src/components/app/WorkspaceHeader.jsx");
  const {default:Settings}=await server.ssrLoadModule("/src/components/student/MemberSettings.jsx");
  const render=(Component,props)=>renderToStaticMarkup(React.createElement(Component,props));
  await t.test("header controls expose accessible names and reversible states",()=>{
   const defaults=render(Header,{mode:"student",settingsOpen:false,theme:"light",textToSpeechEnabled:false,textToSpeechAvailable:true});
   assert.match(defaults,/id="af-member-settings-button"/);
   assert.doesNotMatch(defaults,/href="#af-member-display-controls"/);
   assert.match(defaults,/aria-label="Larger text" aria-pressed="false"/);
   assert.match(defaults,/aria-label="Switch to dark mode"/);
   assert.match(defaults,/aria-label="Turn read aloud on"/);
   const changed=render(Header,{mode:"student",settingsOpen:true,theme:"dark",displaySettings:{memberLargeText:true},textToSpeechEnabled:true,textToSpeechAvailable:true});
   assert.match(changed,/aria-label="Member display and mode settings" aria-pressed="true"/);
   assert.match(changed,/aria-label="Larger text" aria-pressed="true"/);
   assert.match(changed,/aria-label="Switch to light mode"/);
   assert.match(changed,/aria-label="Turn read aloud off"/);
  });
  await t.test("staff access and demo control remain distinct from member preferences",()=>{
   const restricted=render(Settings,{hideStaffAccess:true,displaySettings:{memberLargeText:true}});
   assert.match(restricted,/id="af-member-settings-heading" tabindex="-1">My settings/);
   assert.match(restricted,/Back to my activity/);
   assert.match(restricted,/aria-pressed="true"><strong>Larger text/);
   assert.doesNotMatch(restricted,/Staff Mode/);
   assert.doesNotMatch(restricted,/Guided demonstrations/);
   const full=render(Settings,{hideStaffAccess:false,presentationControl:React.createElement("button",null,"Start guided demo")});
   assert.match(full,/aria-label="Staff workspace"/);
   assert.match(full,/Staff Mode/);
   assert.match(full,/aria-label="Guided demonstrations"/);
   assert.match(full,/Fictional|Prototype only/);
  });
  await t.test("preference previews reflect individual modes without interactive sample controls",async()=>{
   const {default:Preview}=await server.ssrLoadModule("/src/components/shared/PreferencePreview.jsx");
   const normal=render(Preview,{displaySettings:{}});
   assert.match(normal,/data-single-step="false"/);
   assert.match(normal,/Read the book/);
   assert.match(normal,/data-art="book"/);
   const changed=render(Preview,{displaySettings:{singleStepByDefault:true,memberLargeText:true,memberSpaciousLayout:true,textDisplay:"wordsOnly"}});
   assert.match(changed,/is-large is-spacious/);
   assert.match(changed,/data-single-step="true" data-pictures="false"/);
   assert.doesNotMatch(changed,/Read the book|<button|<svg/);
  });
  await t.test("snack planning begins as an optional, accessible single-step activity",async()=>{
   const {default:Snack}=await server.ssrLoadModule("/src/components/student/games/SnackPractice.jsx");
   const withArt=render(Snack,{visuals:true});
   assert.match(withArt,/Choose a snack/);
   assert.match(withArt,/aria-label="Choose a snack"/);
   assert.match(withArt,/data-art="food"/);
   assert.match(withArt,/Stop practice/);
   assert.doesNotMatch(withArt,/Choose a drink/);
   const withoutArt=render(Snack,{visuals:false});
   assert.doesNotMatch(withoutArt,/<svg/);
   assert.match(withoutArt,/Apple/);
  });
  await t.test("all three new practice plans use one illustrated choice group and optional exit",async()=>{
   const {default:Plan}=await server.ssrLoadModule("/src/components/student/games/PracticePlan.jsx");
   const {practicePlans}=await server.ssrLoadModule("/src/utils/practicePlans.js");
   const {default:Panel}=await server.ssrLoadModule("/src/components/student/games/MemberPracticePanel.jsx");
   const launchers=render(Panel,{displaySettings:{}});
   for(const plan of practicePlans){
    assert.ok(launchers.includes(plan.title));
    const html=render(Plan,{plan,visuals:true});
    assert.ok(html.includes(plan.steps[0].label));
    assert.ok(!html.includes(plan.steps[1].label));
    assert.equal((html.match(/aria-pressed="false"/g)||[]).length,2);
    assert.match(html,/Skip this step/);
    assert.match(html,/Stop practice/);
    assert.match(html,/data-art=/);
    const words=render(Plan,{plan,visuals:false});
    assert.doesNotMatch(words,/<svg/);
    for(const option of plan.steps[0].options)assert.ok(words.includes(option.label));
   }
  });
  await t.test("weekly progress renders missing evidence and shared report scope",async()=>{
   const {default:Weekly}=await server.ssrLoadModule("/src/components/staff/reports/WeeklyProgressPanel.jsx");
   const {buildWeeklyProgressSummary,formatWeeklyProgressReport}=await server.ssrLoadModule("/src/utils/progressDashboard.js");
   const summary=buildWeeklyProgressSummary(null,"2026-12-17",[{id:1,title:"Example",linkedActivityName:"Example"}]);
   const html=render(Weekly,{summary,report:formatWeeklyProgressReport(null,summary)});
   assert.match(html,/No recorded activities/);
   assert.match(html,/No recorded steps/);
   assert.match(html,/No saved schedule/);
   assert.match(html,/No linked days recorded/);
   assert.match(html,/Saved schedule days: 0\/4/);
   assert.doesNotMatch(html,/0% complete|Target not met yet/);
  });
  const core=await server.ssrLoadModule("/src/components/student/games/CorePlayWorlds.jsx");
  const {extraWorlds,ExtraPlayWorld}=await server.ssrLoadModule("/src/components/student/games/ExtraPlayWorld.jsx");
  const {default:StudentGamesPanel}=await server.ssrLoadModule("/src/components/student/games/StudentGamesPanel.jsx");
  await t.test("all fifteen play worlds render real native controls in picture and words-only presentations",()=>{
   assert.equal(extraWorlds.length,12);
   assert.equal(new Set(extraWorlds.map(w=>w.id)).size,12);
   for(const name of ["Shop","Garden","Mosaic"]){
    for(const visuals of [true,false])assert.match(render(core[name],{visuals,reduced:false}),/<button/);
   }
   for(const world of extraWorlds){
    for(const visuals of [true,false]){
     const html=render(ExtraPlayWorld,{world:world.id,visuals,reduced:false});
     assert.match(html,/<button/,world.label);
     if(!visuals)assert.doesNotMatch(html,/class="af-member-illustration/,world.label);
    }
   }
  });
  await t.test("all eight game choices are still exposed",()=>{
   const html=render(StudentGamesPanel,{displaySettings:{}});
   for(const name of ["Rock Paper Scissors","Choice Wheel","Word Rescue","Tic Tac Toe","Snake","Dino Jump","Memory Match","Float Bird"])
    assert.ok(html.includes('aria-label="'+name+'"'),name);
  });
 }finally{await server.close();}
});

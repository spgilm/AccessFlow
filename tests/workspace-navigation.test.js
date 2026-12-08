import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {staffRouteIds,resolveMemberRoute} from "../src/data/workspaceNavigation.js";
import {staffHelp,memberHelp,filterHelp} from "../src/data/helpContent.js";
import {staffFeatureMap} from "../src/data/featureMap.js";
import {resolveStudentTabs} from "../src/data/displaySettings.js";
test("all staff routes and guide destinations exist",()=>{
 const src=readFileSync(new URL("../src/components/staff/StaffView.jsx",import.meta.url),"utf8");
 assert.equal(new Set(staffRouteIds).size,staffRouteIds.length);
 for(const id of staffRouteIds)assert.ok(src.includes('activeStaffTab === "'+id+'"'),id);
 for(const item of staffHelp)assert.ok(staffRouteIds.includes(item[2]),item[2]);
 for(const item of staffFeatureMap)assert.ok(staffRouteIds.includes(item.route),item.route);
});
test("optional reports and FAQ preserve single-purpose layouts",()=>{
 for(const layout of ["boardOnly","firstThenOnly"]){
 const tabs=resolveStudentTabs({studentModeLayout:layout});
 assert.equal(tabs.length,1);
 assert.equal(resolveMemberRoute("faq",tabs,false),"faq");
 assert.equal(resolveMemberRoute("care",tabs,false),tabs[0].id);
 assert.equal(resolveMemberRoute("care",tabs,true),"care");
 assert.equal(resolveMemberRoute("missing",tabs,true),tabs[0].id);}
});
test("FAQ search and member routes",()=>{
 assert.equal(filterHelp(staffHelp,"").length,staffHelp.length);
 assert.ok(filterHelp(staffHelp,"BED check").some(x=>x[2]==="care"));
 assert.deepEqual(filterHelp(staffHelp,"zzzz-no-match"),[]);
 const tabs=resolveStudentTabs({studentNavigationPreset:"full"}).map(t=>t.id);
 for(const item of memberHelp){assert.ok(item[4].length);if(item[2])assert.ok([...tabs,"care"].includes(item[2]));}
});

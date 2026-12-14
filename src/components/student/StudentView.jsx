/**
 * Student-facing workflow screen. v53 keeps advanced tools available but defaults to a lower-clutter Schedule, Talk, Help, and Calm layout.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import MemberDailyFocus from "./schedule/MemberDailyFocus.jsx";
import {memberDailyFocus,memberRouteSymbols} from "../../utils/memberDailyFocus.js";
import MemberNavigation from "./MemberNavigation.jsx";
import MemberIllustration from "./MemberIllustration.jsx";
import {memberRouteArt} from "../../utils/memberIllustration.js";
import HelpCenter from "../shared/HelpCenter.jsx";
import {resolveMemberRoute} from "../../data/workspaceNavigation.js";
import ToolGroup from "../shared/ToolGroup.jsx";
import ActivityCard from "../shared/ActivityCard.jsx";
import EmptyState from "../shared/EmptyState.jsx";
import FirstThenView from "./schedule/FirstThenView.jsx";
import ProgressSummary from "../shared/ProgressSummary.jsx";
import ScheduleDatePicker from "../shared/ScheduleDatePicker.jsx";
import StudentBreakPlan from "./support/StudentBreakPlan.jsx";
import StudentActivityDetail from "./schedule/StudentActivityDetail.jsx";
import StudentChoiceBank from "./schedule/StudentChoiceBank.jsx";
import StudentScheduleChoiceLauncher from "./schedule/StudentScheduleChoiceLauncher.jsx";
import StudentGuidedScheduleBuilder from "./schedule/StudentGuidedScheduleBuilder.jsx";
import StudentChoiceBoard from "./communication/StudentChoiceBoard.jsx";
import StudentSupportPanel from "./support/StudentSupportPanel.jsx";
import StudentTransitionPanel from "./support/StudentTransitionPanel.jsx";
import StudentCheckInPanel from "./profile/StudentCheckInPanel.jsx";
import CareObservationForm from "../shared/CareObservationForm.jsx";
import StudentRewardPanel from "./profile/StudentRewardPanel.jsx";
import StudentPainBodyPanel from "./communication/StudentPainBodyPanel.jsx";
import StudentSensoryPanel from "./communication/StudentSensoryPanel.jsx";
import StudentRegulationPathway from "./support/StudentRegulationPathway.jsx";
import StudentWaitingSupport from "./support/StudentWaitingSupport.jsx";
import StudentYesNoPanel from "./communication/StudentYesNoPanel.jsx";
import StudentHelpRequestBuilder from "./communication/StudentHelpRequestBuilder.jsx";
import StudentDecisionSupport from "./communication/StudentDecisionSupport.jsx";
import StudentStuckPathway from "./communication/StudentStuckPathway.jsx";
import StudentScheduleChangeRequest from "./communication/StudentScheduleChangeRequest.jsx";
import StudentCommunityAccessPanel from "./communication/StudentCommunityAccessPanel.jsx";
import StudentVocationalTaskPanel from "./communication/StudentVocationalTaskPanel.jsx";
import StudentAboutMePanel from "./profile/StudentAboutMePanel.jsx";
import MemberGoalsPanel from "./profile/MemberGoalsPanel.jsx";
import StudentActivityPrepPanel from "./support/StudentActivityPrepPanel.jsx";
import StudentActivityReflectionPanel from "./support/StudentActivityReflectionPanel.jsx";
import StudentTryAgainLaterPanel from "./support/StudentTryAgainLaterPanel.jsx";
import StudentCalmScreenPanel from "./support/StudentCalmScreenPanel.jsx";
import StudentCommunicationRepairPanel from "./support/StudentCommunicationRepairPanel.jsx";
import StudentSwitchScannerPanel from "./support/StudentSwitchScannerPanel.jsx";
import StudentAacCoreWordsPanel from "./communication/StudentAacCoreWordsPanel.jsx";
import StudentQuickPhrasesPanel from "./communication/StudentQuickPhrasesPanel.jsx";
import StudentFeelingsIntensityPanel from "./communication/StudentFeelingsIntensityPanel.jsx";
import StudentSocialScriptsPanel from "./communication/StudentSocialScriptsPanel.jsx";
import StudentInlineSteps from "./schedule/StudentInlineSteps.jsx";
import StudentMakeActivity from "./schedule/StudentMakeActivity.jsx";
import StudentGamesPanel from "./games/StudentGamesPanel.jsx";
import MemberPracticePanel from "./games/MemberPracticePanel.jsx";
import MemberPlayLab from "./games/MemberPlayLab.jsx";
import StaffAccessPanel from "../app/StaffAccessPanel.jsx";
import PrototypeSafetyFooter from "../app/PrototypeSafetyFooter.jsx";
import { effectiveTextDisplay, resolveInitialStudentTab, resolveStudentTabs, shouldShowVisuals } from "../../data/displaySettings.js";
import { getVisualPreferenceClass, getVisualPreferenceLabel } from "../../utils/visualPreferences.js";
import {memberReadingPreferences} from "../../utils/memberReadingPreferences.js";


function StudentAccessibilitySummary({ displaySettings }) {
  return (
    <section className="student-accessibility-summary" aria-label="Student display settings">
      <span>{displaySettings?.interfaceLevel ?? "standard"} mode</span>
      <span>{displaySettings?.touchSize ?? "standard"} touch</span>
      <span>{displaySettings?.textDisplay ?? "iconsAndWords"}</span>
      <span>{getVisualPreferenceLabel(displaySettings)} visual preference</span>
      <span>{memberReadingPreferences(displaySettings).textSize==="large"?"Larger text":"Standard text"}</span>
      <span>{memberReadingPreferences(displaySettings).density==="spacious"?"More space":"Standard spacing"}</span>
    </section>
  );
}

export default function StudentView({
  profile,
  activities,
  selectedActivity,
  selectedActivityId,
  scheduleDate,
  onScheduleDateChange,
  studentActivityLibrary,
  choiceBoardItems,
  independenceSettings,
  displaySettings,
  transitionSettings,
  reinforcementSettings,
  communicationSupportSettings,
  selfAdvocacySupportSettings,
  lifeSkillsSettings,
  aboutMeProfile,
  aacExpansionSettings,
  hideStaffAccess = false,
  supportEvents,
  onSelectActivity,
  onToggleActivityComplete,
  onToggleStep,
  onUpdateActivityVisual,
  onUpdateStepVisual,
  onUpdateStepPrompt,
  onStudentAddActivity,
  onSupportRequest,
  onRecordCheckIn,
  onRecordCare,
  onRequestReward,
  onMoveActivity,
  onRemoveActivity,
  onStudentClearSchedule,
  onCloseDetail,
  session,
  authStatus,
  isAuthWorking,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  onSignOut,
  onOpenStaffMode,
}) {
  const [activeStudentTab, setActiveStudentTab] = useState(resolveInitialStudentTab(displaySettings));
  const [todayView, setTodayView] = useState(
    displaySettings?.studentModeLayout === "firstThenOnly" ? "firstThen" : "schedule"
  );
  const studentTabs = useMemo(() => resolveStudentTabs(displaySettings), [displaySettings]);
  const hasAddTab = studentTabs.some((tab) => tab.id === "choose");
  const {current:currentActivity,next:nextActivity}=memberDailyFocus(activities);
  const memberRoot=useRef(null);
  const requestedActivity=useRef(null);
  const requestedRoute=useRef(null);
  useEffect(()=>{
    if(requestedRoute.current!==activeStudentTab)return;
    requestedRoute.current=null;
    const root=memberRoot.current;
    const top=Array.from(root?.querySelectorAll(".af-member-return-bar [data-member-route],.af-member-navigation [data-member-route]")??[]).find(el=>el.dataset.memberRoute===activeStudentTab);
    if(top&&(!root?.querySelector(".af-member-return-bar")||top.closest(".af-member-return-bar")))top.focus();
    else {const heading=root?.querySelector(".student-tab-screen h2");if(heading){heading.tabIndex=-1;heading.focus();}else top?.focus();}
    window.scrollTo({top:0,behavior:"instant"});
  },[activeStudentTab]);
  function navigateFromShortcut(route){requestedRoute.current=route;setActiveStudentTab(route);}

  // An explicit Now action opens the existing schedule detail and focuses its control.
  useEffect(()=>{
    if(!requestedActivity.current||selectedActivityId!==requestedActivity.current||todayView!=="schedule")return;
    const id=requestedActivity.current;requestedActivity.current=null;
    const frame=requestAnimationFrame(()=>{
      const item=Array.from(memberRoot.current?.querySelectorAll("[data-member-activity-id]")??[]).find(row=>row.dataset.memberActivityId===id);
      item?.querySelector(".activity-main-button")?.focus();
    });
    return ()=>cancelAnimationFrame(frame);
  },[selectedActivityId,todayView]);
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);

  const canReorder = independenceSettings.studentCanReorderSchedule;
  const canRemove = independenceSettings.studentCanRemoveActivities;
  const canClear = independenceSettings.studentCanClearSchedule;
  const canEditSchedule = canReorder || canRemove || canClear;
const isSimpleMode = displaySettings?.interfaceLevel === "simple";
const isFirstThenOnly = displaySettings?.studentModeLayout === "firstThenOnly";
const studentFlowClasses = [
  "student-flow",
  "v13-student-flow",
  `af-member-reading-${memberReadingPreferences(displaySettings).textSize}`,
  `af-member-density-${memberReadingPreferences(displaySettings).density}`,
  `student-level-${displaySettings?.interfaceLevel ?? "standard"}`,
  `student-layout-${displaySettings?.studentModeLayout ?? "tabs"}`,
  `student-touch-${displaySettings?.touchSize ?? "standard"}`,
  `student-text-${effectiveTextDisplay(displaySettings)}`,
  getVisualPreferenceClass(displaySettings),
  `student-panel-layout-${displaySettings?.studentPanelLayout ?? "grouped"}`,
  displaySettings?.reduceMotion ? "student-reduce-motion" : "",
  displaySettings?.reducedChoiceMode ? "student-reduced-choice-mode" : "",
  displaySettings?.eyeGazeFriendly ? "student-eye-gaze-friendly" : "",
]
  .filter(Boolean)
  .join(" ");
const studentPanelLayout = displaySettings?.studentPanelLayout ?? "grouped";
const hasSupportTools =
  displaySettings?.showSupportButtons !== false ||
  displaySettings?.showBreakPlan !== false ||
  displaySettings?.showTransitionSupports !== false;
const hasCommunicationTools =
  displaySettings?.showPainBodyPanel !== false ||
  displaySettings?.showSensoryPanel !== false ||
  displaySettings?.showRegulationPathway !== false ||
  displaySettings?.showWaitingSupport !== false;
const hasSelfAdvocacyTools =
  displaySettings?.showYesNoPanel !== false ||
  displaySettings?.showHelpRequestBuilder !== false ||
  displaySettings?.showDecisionSupport !== false ||
  displaySettings?.showStuckPathway !== false ||
  displaySettings?.showScheduleChangeRequest !== false;
const hasHelpTools = hasSupportTools || hasSelfAdvocacyTools;
const hasLifeSkillsTools =
  displaySettings?.showCommunityAccessPanel !== false ||
  displaySettings?.showVocationalTaskPanel !== false;
const hasActivityReadinessTools =
  displaySettings?.showActivityPrepPanel !== false ||
  displaySettings?.showActivityReflectionPanel !== false ||
  displaySettings?.showTryAgainLaterPanel !== false;
const hasAlternativeAccessTools =
  displaySettings?.showCommunicationRepairPanel !== false ||
  displaySettings?.showSwitchScannerPanel !== false;
const hasAacExpansionTools =
  displaySettings?.showCoreWordsPanel !== false ||
  displaySettings?.showQuickPhrasesPanel !== false ||
  displaySettings?.showFeelingsIntensityPanel !== false ||
  displaySettings?.showSocialScriptsPanel !== false;

useEffect(() => {
  const route=resolveMemberRoute(activeStudentTab,studentTabs,profile?.careSelfReportEnabled);
  if(route!==activeStudentTab)setActiveStudentTab(route);

  if (isFirstThenOnly) {
    setTodayView("firstThen");
  }
}, [activeStudentTab, isFirstThenOnly, studentTabs, profile?.careSelfReportEnabled]);


  function openCurrentActivity(activityId){
    requestedActivity.current=activityId;
    setTodayView("schedule");
    if(selectedActivityId===activityId&&todayView==="schedule"){
      requestedActivity.current=null;
      Array.from(memberRoot.current?.querySelectorAll("[data-member-activity-id]")??[]).find(row=>row.dataset.memberActivityId===activityId)?.querySelector(".activity-main-button")?.focus();
    }else onSelectActivity(activityId);
  }

  function handleScheduleCardSelect(activityId) {
    if (activityId === selectedActivityId) {
      onCloseDetail();
      return;
    }

    onSelectActivity(activityId);
  }

  const navigation=(studentTabs.length > 1 ? (
        <MemberNavigation
          key={profile?.id}
          tabs={studentTabs}
          activeTab={activeStudentTab}
          onChange={navigateFromShortcut}
          compact={displaySettings?.compactMemberNavigation===true}
          symbols={shouldShowVisuals(displaySettings)?memberRouteSymbols:{}}
        />
      ) : null);
  return (
    <div ref={memberRoot} className={studentFlowClasses} data-member-page={activeStudentTab}>




      {activeStudentTab === "faq" && displaySettings?.showStudentToolSummary !== false ? (
        <details className="af-faq-item">
          <summary>My display settings</summary>
          <div className="af-faq-answer">
            <StudentAccessibilitySummary displaySettings={displaySettings} />
          </div>
        </details>
      ) : null}

      {activeStudentTab==="schedule"&&!isFirstThenOnly?<MemberDailyFocus activities={activities} tabs={studentTabs} displaySettings={displaySettings} onOpenActivity={openCurrentActivity} onNavigate={navigateFromShortcut}/>:null}

      {activeStudentTab==="schedule"?navigation:null}
      {activeStudentTab!=="schedule"&&studentTabs.length>1?<nav className="af-member-return-bar" aria-label="Quick navigation">{studentTabs.filter(tab=>["schedule","board","help","relax"].includes(tab.id)).map(tab=><button type="button" key={tab.id} data-member-route={tab.id} aria-pressed={tab.id===activeStudentTab} aria-label={tab.id==="schedule"?"Back to my day":tab.label} onClick={()=>navigateFromShortcut(tab.id)}>{shouldShowVisuals(displaySettings)?<MemberIllustration name={memberRouteArt(tab.id)}/>:null}<span>{tab.id==="schedule"?"Home":tab.label}</span></button>)}</nav>:null}

      {activeStudentTab === "faq" ? <HelpCenter audience="member" availableRoutes={[...studentTabs.map(t=>t.id),...(profile?.careSelfReportEnabled?["care"]:[])]} onNavigate={setActiveStudentTab} onBack={()=>setActiveStudentTab(studentTabs[0]?.id??"schedule")}/> : null}
      {activeStudentTab === "care" && profile?.careSelfReportEnabled ? <section className="student-tab-screen" aria-labelledby="member-care-heading"><div className="af-page-heading"><div><h2 id="member-care-heading">My daily reports</h2><p>Choose what you want to share with staff.</p></div><button type="button" className="secondary-button" onClick={()=>setActiveStudentTab(studentTabs[0]?.id??"schedule")}>Back to my day</button></div><CareObservationForm key={profile.id} channel="member" unitSystem={profile.tracking?.unitSystem} onRecord={onRecordCare}/></section>:null}
      {activeStudentTab === "profile" ? (
        <section className="student-tab-screen student-profile-screen" aria-labelledby="student-profile-heading">
          <div className="focus-header compact-focus-header">
            <h2 id="student-profile-heading">My space</h2>
            <p>Things that matter to me and support I can choose.</p>
          </div>

          {displaySettings?.showAboutMePanel !== false ? (
            <StudentAboutMePanel
              profile={profile}
              aboutMeProfile={aboutMeProfile}
              displaySettings={displaySettings}
            />
          ) : null}

          {displaySettings?.showCheckIn !== false ? (
            <StudentCheckInPanel onRecordCheckIn={onRecordCheckIn} displaySettings={displaySettings}/>
          ) : null}

          {displaySettings?.showRewardBoard !== false ? (
            <StudentRewardPanel
              displaySettings={displaySettings}
              reinforcementSettings={reinforcementSettings}
              onRequestReward={onRequestReward}
            />
          ) : null}

          {displaySettings?.showProgress !== false ? <MemberGoalsPanel profile={profile} displaySettings={displaySettings}/>:null}
          {displaySettings?.showProgress !== false ? (
            <ProgressSummary activities={activities} />
          ) : null}
        </section>
      ) : null}

      {activeStudentTab === "schedule" ? (
        <section className="student-tab-screen student-schedule-screen" aria-labelledby="student-schedule-screen-heading">
          <div className="focus-header compact-focus-header">
            <h2 id="student-schedule-screen-heading">My day</h2>
          </div>

          

          {displaySettings?.showScheduleDate !== false ? (
            <ScheduleDatePicker
              scheduleDate={scheduleDate}
              onScheduleDateChange={onScheduleDateChange}
              compact
            />
          ) : null}

          {!isFirstThenOnly ? (
          <div className="view-mini-toggle" role="group" aria-label="Schedule view">
            <button
              type="button"
              className={todayView === "schedule" ? "is-active" : ""}
              onClick={() => setTodayView("schedule")}
              aria-pressed={todayView === "schedule"}
            >
              Schedule
            </button>
            <button
              type="button"
              className={todayView === "firstThen" ? "is-active" : ""}
              onClick={() => setTodayView("firstThen")}
              aria-pressed={todayView === "firstThen"}
            >
              First / Then
            </button>
          </div>
          ) : null}

          {todayView === "firstThen" ? (
            <div className="workspace-grid first-then-workspace">
              <FirstThenView
                displaySettings={displaySettings}
                activities={activities}
                onSelectActivity={onSelectActivity}
                onToggleActivityComplete={onToggleActivityComplete}
              />

              <StudentActivityDetail
                displaySettings={displaySettings}
                activity={selectedActivity}
                onClose={onCloseDetail}
                onToggleStep={onToggleStep}
                onToggleActivityComplete={onToggleActivityComplete}
                onUpdateActivityVisual={onUpdateActivityVisual}
                onUpdateStepVisual={onUpdateStepVisual}
                onUpdateStepPrompt={onUpdateStepPrompt}
                onSupportRequest={onSupportRequest}
              />
            </div>
          ) : (
            <section className="schedule-section student-schedule-primary" aria-labelledby="schedule-heading">
              <div className="section-heading-row simplified-heading-row">
                <div>
                  <h2 id="schedule-heading">All my activities</h2>
                </div>

                {canEditSchedule && activities.length > 0 && !isSimpleMode ? (
                  <button
                    type="button"
                    className="secondary-button compact-action-button"
                    onClick={() => setIsEditingSchedule((current) => !current)}
                    aria-pressed={isEditingSchedule}
                  >
                    {isEditingSchedule ? "Done editing" : "Change"}
                  </button>
                ) : null}
              </div>

              {activities.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="schedule-list">
                  {activities.map((activity, index) => {
                    const isExpanded = activity.id === selectedActivityId;

                    return (
                      <div
                        key={activity.id}
                        data-member-activity-id={activity.id}
                        className={`student-schedule-item ${isExpanded ? "is-expanded" : ""}`}
                      >
                        <ActivityCard
                          activity={activity}
                          isSelected={isExpanded}
                          onSelect={handleScheduleCardSelect}
                          onToggleComplete={onToggleActivityComplete}
                          onUpdateVisual={onUpdateActivityVisual}
                          displaySettings={displaySettings}
                        />

                        {isExpanded ? (
                          <StudentInlineSteps
                            displaySettings={displaySettings}
                            activity={activity}
                            onToggleStep={onToggleStep}
                            onUpdateStepVisual={onUpdateStepVisual}
                            onUpdateStepPrompt={onUpdateStepPrompt}
                onSupportRequest={onSupportRequest}
                            showPromptControls={displaySettings?.showPromptControls !== false}
                            showStepNumbers={displaySettings?.showStepNumbers !== false}
                            showTimers={displaySettings?.showTimers !== false}
                          />
                        ) : null}

                        {isEditingSchedule && !isSimpleMode ? (
                          <div className="student-card-actions editing-actions" aria-label={`Change ${activity.label}`}>
                            {canReorder ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onMoveActivity(activity.id, "up")}
                                  disabled={index === 0}
                                >
                                  Up
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onMoveActivity(activity.id, "down")}
                                  disabled={index === activities.length - 1}
                                >
                                  Down
                                </button>
                              </>
                            ) : null}

                            {canRemove ? (
                              <button
                                type="button"
                                className="small-danger-button"
                                onClick={() => onRemoveActivity(activity.id)}
                              >
                                Remove
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {isEditingSchedule && canClear && !isSimpleMode ? (
                    <button type="button" className="danger-wide-button" onClick={onStudentClearSchedule}>
                      Start over
                    </button>
                  ) : null}
                </div>
              )}
            </section>
          )}

          {!hasAddTab ? <StudentScheduleChoiceLauncher
            libraryItems={studentActivityLibrary}
            independenceSettings={independenceSettings}
            displaySettings={displaySettings}
            onAddActivity={onStudentAddActivity}
            canOpenAddTab={hasAddTab}
            onOpenAddTab={() => setActiveStudentTab("choose")}
          /> : null}

          {hasActivityReadinessTools ? (
            <ToolGroup
              title="Activity support"
              illustration={shouldShowVisuals(displaySettings)?"calendar":null}
              description="Prepare, reflect, and ask to try later"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showActivityPrepPanel !== false ? (
                <StudentActivityPrepPanel
                  currentActivity={currentActivity}
                  aboutMeProfile={aboutMeProfile}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showActivityReflectionPanel !== false ? (
                <StudentActivityReflectionPanel
                  key={JSON.stringify([profile?.id,currentActivity?.id])}
                  currentActivity={currentActivity}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showTryAgainLaterPanel !== false ? (
                <StudentTryAgainLaterPanel
                  currentActivity={currentActivity}
                  supportEvents={supportEvents}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : null}

        </section>
      ) : null}

      {activeStudentTab === "choose" ? (
        <section className="student-tab-screen choose-tab-stack" aria-label="Add activities to schedule">
          {displaySettings?.showGuidedScheduleBuilder !== false && independenceSettings.studentCanBuildSchedule ? (
            <StudentGuidedScheduleBuilder
              profile={profile}
              libraryItems={studentActivityLibrary}
              displaySettings={displaySettings}
              onAddActivity={onStudentAddActivity}
            />
          ) : null}

          <StudentChoiceBank
            profile={profile}
            libraryItems={studentActivityLibrary}
            independenceSettings={independenceSettings}
            displaySettings={displaySettings}
            onAddActivity={onStudentAddActivity}
          />
        </section>
      ) : null}

      {activeStudentTab === "make" ? (
        <StudentMakeActivity
          independenceSettings={independenceSettings}
          displaySettings={displaySettings}
          onAddActivity={onStudentAddActivity}
        />
      ) : null}

      {activeStudentTab === "board" ? (
        <section className="student-tab-screen student-board-screen" aria-labelledby="student-board-heading">
          <div className="focus-header compact-focus-header">
            <p className="eyebrow">Talk</p>
            <h2 id="student-board-heading">Talk</h2>
          </div>

          <StudentChoiceBoard
            key={profile?.id}
            boardItems={choiceBoardItems}
            libraryItems={displaySettings?.showBoardActivitySection === false ? [] : studentActivityLibrary}
            displaySettings={displaySettings}
            onAddActivity={onStudentAddActivity}
            onSupportRequest={onSupportRequest}
          />

          {hasAacExpansionTools ? (
            <ToolGroup
              title="AAC words and phrases"
              illustration={shouldShowVisuals(displaySettings)?"talk":null}
              description="Core words, quick phrases, feelings, and social scripts"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showCoreWordsPanel !== false ? (
                <StudentAacCoreWordsPanel
                  aacExpansionSettings={aacExpansionSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showQuickPhrasesPanel !== false ? (
                <StudentQuickPhrasesPanel
                  aacExpansionSettings={aacExpansionSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showFeelingsIntensityPanel !== false ? (
                <StudentFeelingsIntensityPanel
                  aacExpansionSettings={aacExpansionSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showSocialScriptsPanel !== false ? (
                <StudentSocialScriptsPanel
                  key={profile?.id}
                  aacExpansionSettings={aacExpansionSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : null}

          {hasLifeSkillsTools ? (
            <ToolGroup
              title="Community and work"
              illustration={shouldShowVisuals(displaySettings)?"bus":null}
              description="Community access and vocational supports"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showCommunityAccessPanel !== false ? (
                <StudentCommunityAccessPanel
                  key={profile?.id}
                  activities={activities}
                  aboutMeProfile={aboutMeProfile}
                  lifeSkillsSettings={lifeSkillsSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showVocationalTaskPanel !== false ? (
                <StudentVocationalTaskPanel
                  lifeSkillsSettings={lifeSkillsSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : null}
        </section>
      ) : null}

      {activeStudentTab === "help" ? (
        <section className="student-tab-screen student-help-screen" aria-labelledby="student-help-heading">
          <div className="focus-header compact-focus-header">
            <p className="eyebrow">Help</p>
            <h2 id="student-help-heading">I need help</h2>
            <p>Choose what you need. It is okay to ask for help or a break.</p>
          </div>

          {displaySettings?.showSupportButtons !== false ? (
                <StudentSupportPanel
                  currentActivity={currentActivity}
                  displaySettings={displaySettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showBreakPlan !== false ? (
                <StudentBreakPlan
                  currentActivity={currentActivity}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}


          {hasHelpTools ? (
            <ToolGroup
              title="More ways to ask for help"
              illustration={shouldShowVisuals(displaySettings)?"help":null}
              description="Choices, changes, and help with tasks"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showTransitionSupports !== false ? (
                <StudentTransitionPanel
                  currentActivity={currentActivity}
                  nextActivity={nextActivity}
                  transitionSettings={transitionSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showYesNoPanel !== false ? (
                <StudentYesNoPanel
                  selfAdvocacySupportSettings={selfAdvocacySupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showHelpRequestBuilder !== false ? (
                <StudentHelpRequestBuilder
                  selfAdvocacySupportSettings={selfAdvocacySupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showDecisionSupport !== false ? (
                <StudentDecisionSupport
                  selfAdvocacySupportSettings={selfAdvocacySupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showStuckPathway !== false ? (
                <StudentStuckPathway
                  selfAdvocacySupportSettings={selfAdvocacySupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showScheduleChangeRequest !== false ? (
                <StudentScheduleChangeRequest
                  currentActivity={currentActivity}
                  selfAdvocacySupportSettings={selfAdvocacySupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : (
            <div className="games-placeholder-card">
              <strong>No help tools are turned on</strong>
              <p>Staff can enable help, break, yes/no, stuck, and schedule-change tools in Staff Mode.</p>
            </div>
          )}
        </section>
      ) : null}

      {activeStudentTab === "relax" ? (
        <section className="student-tab-screen student-relax-screen" aria-labelledby="student-relax-heading">
          <div className="focus-header compact-focus-header">
            <p className="eyebrow">Calm</p>
            <h2 id="student-relax-heading">Feel comfortable</h2>
            <p>Choose something that helps you feel comfortable.</p>
          </div>

          {displaySettings?.showCalmScreenPanel !== false ? (
            <StudentCalmScreenPanel aboutMeProfile={aboutMeProfile} onSupportRequest={onSupportRequest} displaySettings={displaySettings}/>
          ) : null}

          {hasCommunicationTools ? (
            <ToolGroup
              title="Body, sensory, and waiting"
              illustration={shouldShowVisuals(displaySettings)?"calm":null}
              description="Pain/body, sensory, feelings, and waiting support"
              defaultOpen={studentPanelLayout === "open"}
            >
              {displaySettings?.showPainBodyPanel !== false ? (
                <StudentPainBodyPanel
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showSensoryPanel !== false ? (
                <StudentSensoryPanel
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showRegulationPathway !== false ? (
                <StudentRegulationPathway
                  key={profile?.id}
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}

              {displaySettings?.showWaitingSupport !== false ? (
                <StudentWaitingSupport
                  communicationSupportSettings={communicationSupportSettings}
                  onSupportRequest={onSupportRequest}
                />
              ) : null}
            </ToolGroup>
          ) : null}

          {hasAlternativeAccessTools ? (
            <ToolGroup
              title="More ways to communicate"
              illustration={shouldShowVisuals(displaySettings)?"say":null}
              description="Repair messages and switch scanning"
              defaultOpen={studentPanelLayout === "open" || displaySettings?.reducedChoiceMode === true}
            >


              {displaySettings?.showCommunicationRepairPanel !== false ? (
                <StudentCommunicationRepairPanel onSupportRequest={onSupportRequest} />
              ) : null}

              {displaySettings?.showSwitchScannerPanel !== false ? (
                <StudentSwitchScannerPanel key={profile?.id} onSupportRequest={onSupportRequest} reduceMotion={Boolean(displaySettings?.reduceMotion)} />
              ) : null}
            </ToolGroup>
          ) : null}
        </section>
      ) : null}

      {activeStudentTab === "games" ? (
        <section className="student-tab-screen student-games-screen" aria-labelledby="student-games-heading">
          <div className="focus-header compact-focus-header">
            <p className="eyebrow">Play</p>
            <h2 id="student-games-heading">Play and practice</h2>
            <p>Choose something you enjoy. You can stop whenever you want.</p>
          </div>

          {displaySettings?.showMemberPlayLab!==false?<MemberPlayLab key={profile?.id} displaySettings={displaySettings}/>:null}
          {displaySettings?.showMemberPractice!==false?<MemberPracticePanel key={profile?.id} displaySettings={displaySettings}/>:null}
          <StudentGamesPanel key={profile?.id} displaySettings={displaySettings}/>
        </section>
      ) : null}

      {activeStudentTab!=="schedule"?navigation:null}
      <div className="af-member-header">
      <div className="af-member-shortcuts" role="group" aria-label="Optional tools">{profile?.careSelfReportEnabled?<button type="button" className="secondary-button" aria-pressed={activeStudentTab==="care"} onClick={()=>setActiveStudentTab("care")}>My reports</button>:null}<button type="button" className="secondary-button" aria-pressed={activeStudentTab==="faq"} onClick={()=>setActiveStudentTab("faq")}>How to use</button></div></div>
      {!hideStaffAccess ? (
        <StaffAccessPanel
          session={session}
          authStatus={authStatus}
          isAuthWorking={isAuthWorking}
          onSignIn={onSignIn}
          onSignUp={onSignUp}
          onGoogleSignIn={onGoogleSignIn}
          onSignOut={onSignOut}
          onOpenStaffMode={onOpenStaffMode}
        />
      ) : null}
      <PrototypeSafetyFooter mode="student" />
    </div>
  );
}

/** Stable public overnight domain API. Recording is the only operation here that appends an entry; all persistence belongs to callers. */
import {normalizeBedCheckNights,currentCheck,carriedCheck,validateEntry} from "./bedCheckValidation.js";
import {isCurrentBedCheck,earlyLoaReturnOptions} from "./bedCheckQueues.js";
export {checkStatuses,defaultNightDate,createNightPlan,nightSlots,normalizeBedCheckNights,currentCheck,carriedCheck,nightTimeLabel,precedingNightDate} from "./bedCheckValidation.js";
export {matchesBedCheckFilter,currentRound,outstandingRounds,unitOutstandingSummary,matrixNeighbor,filterNightChart,outstandingRoundFor,nextOutstandingCheck,recordingRound,earlyLoaReturnOptions,isCurrentBedCheck,initialRecordingQueue,recordingQueues} from "./bedCheckQueues.js";
export {saveUnitNight,normalizeBedCheckPreference,saveUnitRoster,previousUnitRoster,applySharedNightSchedule,reusableRosterChanges,rosterDraftSettings,previewNightRoster} from "./bedCheckRoster.js";
export {nightSummary,unitNightRows,nightRangeSummary,unitHandoff,bedCheckHistory,bedCheckNightTrend,projectBedCheckProfiles} from "./bedCheckReports.js";

/** Return profiles with one explicit observation or correction appended at now; enforce stale-entry and queue guards, preserve previous entries. Pure with respect to supplied records. */
export function appendBedCheck(profiles,memberId,date,input,now=Date.now()){
 // Match the target profile and saved chart by identity; duplicate entry IDs remain idempotent.
 const p=profiles.find(p=>p.id===memberId),nights=normalizeBedCheckNights(p?.bedCheckNights),night=nights.find(n=>n.date===date);
 if(!night)throw Error("Saved night chart unavailable");
 if(night.entries.some(e=>e.id===input.id))return profiles;
 if(input.expectUnrecorded&&currentCheck(night,input.scheduledFor))throw Error("This check has already been recorded. Review the saved entry.");
 if(Object.hasOwn(input,"expectedEntryId")&&(currentCheck(night,input.scheduledFor)?.id??null)!==input.expectedEntryId)throw Error("This entry changed. Review the latest saved check before correcting it.");
 if(input.expectCurrent&&!isCurrentBedCheck(night,input.scheduledFor,now))throw Error("This monitoring interval has ended. Open Earlier checks to document the scheduled observation.");
 if(input.expectedLoaRangeId){
  const carry=carriedCheck(night,input.scheduledFor);
  if(!["awake","asleep"].includes(input.status)||!carry?.loaRange||carry.entryId!==input.expectedLoaRangeId||!earlyLoaReturnOptions({members:[{memberId,name:p.name,night}]},now).some(m=>m.slots.includes(input.scheduledFor)))throw Error("Reported LOA coverage has changed. Review the current return options.");
 }
 const entry=validateEntry({...input,recordedAt:now},night,night.entries);
 // Copy only the target profile and night, appending to the existing correction chain.
 return profiles.map(row=>row.id===memberId?{...row,bedCheckNights:nights.map(n=>n.date===date?{...n,entries:[...n.entries,entry]}:n)}:row);
}

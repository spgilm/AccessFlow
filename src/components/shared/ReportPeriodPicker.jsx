/** Controlled reporting-period and date fields shared across residential reports. Validate calendar input before notifying the caller; invalid dates use the supplied error callback. */
import { reportPeriodsForSchedule, reportingWindow } from "../../utils/careSchedule.js";

// Same date/shift control for residential observations and quantitative logs.
export default function ReportPeriodPicker({date,period,schedule,onDate,onPeriod,onError=()=>{}}) {
  return <>
    <label>Reporting period <select value={period} onChange={e=>onPeriod(e.target.value)}>
      {reportPeriodsForSchedule(schedule).map(([id,label])=><option key={id} value={id}>{label}</option>)}
    </select></label>
    {period!=="all"?<label>Day or shift start date <input type="date" min="1900-01-01" max="9999-12-31" value={date}
      onChange={e=>{try{reportingWindow(e.target.value,"day");onDate(e.target.value);}catch(error){onError(error.message);}}}/></label>:null}
  </>;
}

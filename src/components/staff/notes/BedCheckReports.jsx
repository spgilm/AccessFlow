/** Read-only overnight handoff, trends and printable history. Keep direct observations, LOA ranges, unobserved and outstanding slots distinct. */
import {useMemo} from "react";
import {nightTimeLabel,currentCheck,checkStatuses,carriedCheck,unitHandoff,nightSlots,bedCheckHistory,bedCheckNightTrend} from "../../../utils/unitBedChecks.js";

/** Display unit totals without combining reported absence with direct observations. */
export function HandoffSummary({ chart, now }) {
  const rows = unitHandoff(chart, now);
  const totals = rows.reduce((sum, member) => ({
    scheduled: sum.scheduled + member.summary.scheduled,
    observed: sum.observed + member.summary.observed,
    loa: sum.loa + member.summary.loa,
    range: sum.range + member.range.loaRangeDue,
    unobserved: sum.unobserved + member.summary.unobserved,
    outstanding: sum.outstanding + member.range.actionableDue,
    upcoming: sum.upcoming + member.summary.upcoming,
  }), { scheduled: 0, observed: 0, loa: 0, range: 0, unobserved: 0, outstanding: 0, upcoming: 0 });

  return (
    <div className="af-unit-handoff-report">
      <p>Unit totals: {totals.scheduled} scheduled · {totals.observed} direct observations · {totals.loa} LOA entries · {totals.range} due LOA range slots · {totals.unobserved} not observed · {totals.outstanding} outstanding · {totals.upcoming} upcoming.</p>
      {rows.map(member => (
        <section className="af-unit-handoff-member" key={member.memberId}>
          <h4>{member.name}</h4>
          <p>{member.summary.observed} observed · {member.summary.loa} LOA entries · {member.range.loaRangeDue} due range slots · {member.summary.unobserved} not observed · {member.range.actionableDue} due/unrecorded · {member.summary.upcoming} upcoming (including {member.range.loaRangeUpcoming} range slots)</p>
        </section>
      ))}
    </div>
  );
}

const trendLabels = {
  awake: "Awake", asleep: "Asleep", otherObserved: "Other observed", loaEntries: "LOA entries",
  loaRangeDue: "Due LOA range", notObserved: "Not observed", outstanding: "Outstanding", upcoming: "Upcoming",
};

/** Counts are scheduled point observations, not hours of sleep. */
function TrendRows({ rows }) {
  return (
    <div className="af-night-trends">
      {rows.map(row => {
        const remaining = row.scheduled - row.awake - row.asleep;
        const segments = [["awake", row.awake], ["asleep", row.asleep], ["remaining", remaining]];
        return (
          <section key={row.date} className="af-night-trend-row">
            <h4>{row.date}</h4>
            <p>{row.members} members · {row.scheduled} scheduled</p>
            <div className="af-night-trend-bar" role="img"
              aria-label={row.awake + " awake, " + row.asleep + " asleep, " + remaining + " other scheduled slots"}>
              {segments.map(([key, count]) => (
                <span key={key} data-segment={key} style={{ flexGrow: count, display: count ? "block" : "none" }} />
              ))}
            </div>
            <p className="field-help">Awake {row.awake} · Asleep {row.asleep} · Other scheduled {remaining}</p>
            <dl>
              {Object.entries(trendLabels).map(([key, label]) => (
                <div key={key}><dt>{label}</dt><dd>{row[key]}</dd></div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}

/** Report filters are controlled by the parent; projections never write records. */
export function HistoryPanel({
  profiles, unit, date, now, period, setPeriod, onPrint, cutoffDate, setCutoffDate,
}) {
  const trend = useMemo(
    () => bedCheckNightTrend(profiles, unit, date, period, now),
    [profiles, unit, date, period, now]
  );
  const history = useMemo(
    () => bedCheckHistory(profiles, unit, date, period, now),
    [profiles, unit, date, period, now]
  );
  const labels = {
    asleep: "Asleep observations", awake: "Awake observations", toilet: "Toilet observations",
    other: "Other observations", loa: "LOA entries", unobserved: "Not observed entries",
    loaRangeDue: "Due LOA range slots", actionableDue: "Due without entry or range", upcoming: "Upcoming",
  };

  return (
    <details className="af-night-history">
      <summary>Historical sleep observations</summary>
      <label>
        Reporting period
        <select value={period} onChange={event => setPeriod(event.target.value)}>
          <option value="week">Seven nights ending selected date</option>
          <option value="month">Month to selected date</option>
        </select>
      </label>
      <label>
        Recorded through (UTC, optional)
        <input className="af-night-history-cutoff" type="date" value={cutoffDate}
          onChange={event => setCutoffDate(event.target.value)} />
      </label>
      {cutoffDate ? (
        <button type="button" className="secondary-button" onClick={() => setCutoffDate("")}>Use latest recorded checks</button>
      ) : null}
      <p>{history.start} through {history.end} · night-start dates</p>
      <button type="button" className="secondary-button" onClick={onPrint}>Print historical report</button>
      <p className="field-help">Counts are scheduled point observations, not continuous sleep duration. Suggested statuses never contribute to observed counts. LOA range coverage is separate. Historical corrections use the latest eligible recorded entry. A UTC recording cutoff excludes later-created charts and later-recorded entries; future slots are not classified as due before that cutoff.</p>
      {history.members.length ? (
        <div className="af-night-history-grid">
          {history.members.map(member => (
            <section key={member.memberId} className="af-night-history-card">
              <h4>{member.name}</h4>
              <p>{member.nights} recorded night schedules · {member.scheduled} scheduled checks</p>
              <dl>
                {Object.entries(labels).map(([key, label]) => (
                  <div key={key}><dt>{label}</dt><dd>{member[key]}</dd></div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      ) : <p>No saved charts in this period.</p>}
      {trend.length ? (
        <section className="af-night-trend-panel">
          <h3>Night-by-night observation trends</h3>
          <TrendRows rows={trend} />
        </section>
      ) : null}
    </details>
  );
}

/** Render the requested print projection from supplied chart or historical profiles; no recording side effects. */
export function NightPrint({chart,date,unit,now,profiles,period,mode,historyNow,historyProfiles,cutoffDate}){
 if(mode==="handoff")return <section className="af-night-print"><h1>AccessFlow unit morning handoff — {unit} — {date}</h1><p>Night starting date. Printed {new Date(now).toLocaleString()}. Fictional documentation. Suggestions are not observations; LOA ranges are reported absences, not completed checks.</p><HandoffSummary chart={chart} now={now}/></section>;
 if(mode==="history"){
  const history=bedCheckHistory(historyProfiles,unit,date,period,historyNow),trend=bedCheckNightTrend(historyProfiles,unit,date,period,historyNow);
  return <section className="af-night-print"><h1>AccessFlow historical bed-check report — {unit}</h1><p>{history.start} through {history.end} (night-start dates). Printed {new Date(now).toLocaleString()}.</p><p>Confirmed point observations only; LOA ranges are reports, not observations. No continuous sleep duration is inferred. Latest eligible recorded correction per slot. {cutoffDate?"Recorded through "+cutoffDate+" UTC.":"Latest recorded entries."}</p><TrendRows rows={trend}/>{history.members.map(m=><section key={m.memberId}><h2>{m.name}</h2><p>{m.nights} schedules · {m.scheduled} scheduled · Awake {m.awake} · Asleep {m.asleep} · Toilet {m.toilet} · Other {m.other} · LOA entries {m.loa} · Due LOA range {m.loaRangeDue} · Not observed {m.unobserved} · Outstanding {m.actionableDue} · Upcoming {m.upcoming}</p></section>)}</section>;
 }
 return <section className="af-night-print"><h1>AccessFlow overnight chart — {unit} — {date}</h1><p>Fictional documentation. Suggested statuses are not observations. LOA ranges are staff-reported absences. Printed {new Date(now).toLocaleString()}.</p>
 {chart.members.map(m=><section key={m.memberId}><h2>{m.name} · {m.night.interval} min · {m.night.start}–{m.night.end}</h2><table><thead><tr><th>Scheduled</th><th>Recorded status / suggestion</th><th>Recorded time / staff / notes</th></tr></thead><tbody>{nightSlots(m.night).map(t=>{const entry=currentCheck(m.night,t),carry=carriedCheck(m.night,t);return <tr key={t}><td>{nightTimeLabel(t,m.night.zone)}</td><td>{entry?checkStatuses[entry.status]+(entry.loaThroughEnd?" (range through end)":""):carry?checkStatuses[carry.status]+(carry.loaRange?" (reported range)":" (suggested only)"):t<=now?"Unrecorded":"Upcoming"}</td><td>{entry?nightTimeLabel(entry.recordedAt,m.night.zone)+" · "+entry.staff+" · "+entry.note:"—"}{entry?.supersedes?<small> · Corrected (history retained in app)</small>:null}</td></tr>})}</tbody></table></section>)}
 </section>;
}

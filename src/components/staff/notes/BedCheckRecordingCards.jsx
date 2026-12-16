/** Due-slot recording cards. Suggestions are not observations; staff must choose a status. */
import { useState } from "react";
import { createId } from "../../../utils/formatters.js";
import { nightTimeLabel, carriedCheck } from "../../../utils/unitBedChecks.js";
import { shortStatus } from "./bedCheckLabels.js";

/** Submit an explicitly observed status for the selected slot, subject to stale-entry guards. */
export function QuickCheck({ member, date, staff, onRecord, mode }) {
  const { night, slot, name, memberId } = member;
  const carry = carriedCheck(night, slot);
  const [exception, setException] = useState("");
  const [note, setNote] = useState("");
  const [range, setRange] = useState(false);
  const [error, setError] = useState("");
  const ready = Boolean(staff.trim());

  function save(status) {
    try {
      onRecord(memberId, date, {
        id: createId("bed-check"),
        scheduledFor: slot,
        status,
        staff,
        note: exception === status ? note : "",
        loaThroughEnd: status === "loa" && range,
        expectUnrecorded: true,
        expectCurrent: mode === "current",
      });
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  function changeException(value) {
    setException(value);
    setRange(false);
    setNote("");
  }

  return (
    <article className="af-quick-check" data-member-id={memberId} data-slot={slot}>
      <h4>{name}</h4>
      <p className="af-quick-scheduled">{nightTimeLabel(slot, night.zone)} · {night.interval} minute schedule</p>
      <p className="af-quick-pending">Check not recorded</p>
      {carry ? (
        <p className="af-quick-suggestion">Previous status: <strong>{shortStatus[carry.status]}</strong> · suggestion only, not confirmed</p>
      ) : null}
      <div className="af-quick-actions" aria-label={"Record check for " + name}>
        {["awake", "asleep", "toilet"].map(status => (
          <button type="button" key={status} data-status={status}
            data-suggested={carry?.status === status ? "true" : "false"}
            disabled={!ready} className="secondary-button" onClick={() => save(status)}>
            {carry?.status === status ? "Confirm " : "Record "}{shortStatus[status]}
          </button>
        ))}
      </div>
      <details className="af-quick-exception">
        <summary>LOA, other or not observed</summary>
        <form onSubmit={event => { event.preventDefault(); save(exception); }}>
          <label>
            Report status
            <select value={exception} required onChange={event => changeException(event.target.value)}>
              <option value="">Choose status</option>
              <option value="loa">LOA (leave of absence)</option>
              <option value="other">Other observation</option>
              <option value="unobserved">Not observed</option>
            </select>
          </label>
          {exception === "loa" ? (
            <label className="checkbox-row">
              <input type="checkbox" checked={range} onChange={event => setRange(event.target.checked)} /> Report LOA through end of shift
            </label>
          ) : null}
          {exception ? (
            <>
              <label>
                {exception === "loa" ? "Optional note" : "Required explanation"}
                <textarea maxLength={1000} required={exception !== "loa"} value={note}
                  onChange={event => setNote(event.target.value)} />
              </label>
              <button type="submit" className="secondary-button" disabled={!ready}>Record {shortStatus[exception]}</button>
            </>
          ) : null}
        </form>
      </details>
      {error ? <p role="alert">{error}</p> : null}
    </article>
  );
}

/** Record a return only at an eligible due slot, using the original absence range ID. */
export function LoaReturnCard({ member, date, staff, onRecord }) {
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const slot = member.slots.includes(selected) ? selected : member.slots.at(-1);

  function record(status) {
    try {
      onRecord(member.memberId, date, {
        id: createId("bed-check"),
        scheduledFor: slot,
        status,
        staff,
        expectUnrecorded: true,
        expectedLoaRangeId: member.rangeId,
        note: "Return from reported LOA; observed " + shortStatus[status],
      });
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <article className="af-loa-return-card" data-member-id={member.memberId}>
      <h4>{member.name}</h4>
      <p>Reported LOA since {nightTimeLabel(member.from, member.night.zone)}.</p>
      {slot !== undefined ? (
        <>
          <label>
            Scheduled check when return was observed
            <select value={slot} onChange={event => setSelected(Number(event.target.value))}>
              {member.slots.map(time => (
                <option key={time} value={time}>{nightTimeLabel(time, member.night.zone)}</option>
              ))}
            </select>
          </label>
          <p className="field-help">Choose the actual observed check. Earlier reported absence slots remain unchanged; later checks need confirmation.</p>
          <div className="af-quick-actions">
            {["awake", "asleep"].map(status => (
              <button key={status} type="button" data-return-status={status} disabled={!staff.trim()}
                className="secondary-button" onClick={() => record(status)}>
                Returned — observed {shortStatus[status]}
              </button>
            ))}
          </div>
        </>
      ) : <p>No unrecorded due range slot yet. Use the chart to review existing documentation; do not record a future check.</p>}
      {error ? <p role="alert">{error}</p> : null}
    </article>
  );
}

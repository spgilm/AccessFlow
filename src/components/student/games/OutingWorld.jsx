/** Picture-led outing practice with a reversible local plan and voluntary breaks. */
import { useReducer } from "react";
import { Options, Pic, Tile } from "./PlayWorldControls.jsx";
import {
  accommodations, destinations, initialOuting, outingAction, outingStages, supplies,
} from "../../../utils/outingPlay.js";

function ChoiceTiles({ items, selected, type, dispatch, visuals, reduced }) {
  return (
    <Options items={items} reduced={reduced} render={item => (
      <Tile key={item.id} id={item.art} label={item.label} visuals={visuals}
        pressed={selected.includes(item.id)} onClick={() => dispatch({ type, id: item.id })} />
    )} />
  );
}

/** Keep the current stage visible, including when imagery is disabled. */
function PlanSummary({ plan }) {
  const names = (catalog, ids) => catalog.filter(item => ids.includes(item.id)).map(item => item.label).join(", ");
  return (
    <div className="af-outing-summary">
      <p>Destination: {destinations.find(item => item.id === plan.destination)?.label ?? "Not chosen"}</p>
      <p>My bag: {names(supplies, plan.supplies) || "Nothing packed"}</p>
      <p>What helps: {names(accommodations, plan.accommodations) || "Nothing selected"}</p>
    </div>
  );
}

export default function OutingWorld({ visuals, reduced }) {
  const [state, dispatch] = useReducer(outingAction, undefined, initialOuting);
  const { plan, history } = state;
  const destination = destinations.find(item => item.id === plan.destination);
  const stage = outingStages[plan.stage];

  return (
    <div className="af-world-game af-outing">
      <div className="af-world-stage">
        <Pic id={plan.paused ? "calm" : destination?.art ?? "calendar"} visuals={visuals} />
        <h4>{plan.paused ? "Taking a break" : stage}</h4>
        <p role="status">{plan.paused ? "Resume when you want." : stage + " · " + (destination?.label ?? "Choose a place")}</p>
      </div>
      <PlanSummary plan={plan} />

      {!plan.paused && (
        <>
          {plan.stage === 0 && <ChoiceTiles key="destination" items={destinations}
            selected={plan.destination ? [plan.destination] : []} type="destination"
            dispatch={dispatch} visuals={visuals} reduced={reduced} />}
          {plan.stage === 1 && (
            <>
              <p>Pack what you want. You can leave the bag empty.</p>
              <ChoiceTiles key="supplies" items={supplies} selected={plan.supplies}
                type="supply" dispatch={dispatch} visuals={visuals} reduced={reduced} />
            </>
          )}
          {plan.stage === 2 && (
            <>
              <p>Choose anything that helps you feel comfortable.</p>
              <ChoiceTiles key="accommodations" items={accommodations} selected={plan.accommodations}
                type="accommodation" dispatch={dispatch} visuals={visuals} reduced={reduced} />
            </>
          )}
          {plan.stage === 3 && <p>You are pretending to visit {destination?.label}. {destination?.activity}, or take a break.</p>}
          <div className="af-world-actions">
            <Tile id="undo" label="Previous step" visuals={visuals} disabled={plan.stage === 0}
              onClick={() => dispatch({ type: "back" })} />
            <Tile id="yes" label="Next step" visuals={visuals}
              disabled={!plan.destination || plan.stage === outingStages.length - 1}
              onClick={() => dispatch({ type: "next" })} />
            <Tile id="calm" label="Take a break" focusTarget visuals={visuals} onClick={() => dispatch({ type: "pause" })} />
          </div>
        </>
      )}

      <div className="af-world-actions">
        {plan.paused && <Tile id="play" label="Resume" focusTarget visuals={visuals} onClick={() => dispatch({ type: "resume" })} />}
        <Tile id="undo" label="Undo last change" visuals={visuals} disabled={!history.length}
          onClick={() => dispatch({ type: "undo" })} />
        <Tile id="clear" label="Start over" visuals={visuals} onClick={() => dispatch({ type: "reset" })} />
      </div>
      <p className="field-help">Practice only. Nothing is booked or saved. Back leaves the world.</p>
    </div>
  );
}

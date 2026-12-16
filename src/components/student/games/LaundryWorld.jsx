/** Interactive laundry practice with reversible moves and an optional picture scene. */
import { useReducer, useState } from "react";
import { Tile, Options } from "./PlayWorldControls.jsx";
import { initialLaundry, laundryAction, laundryItems, laundryStages } from "../../../utils/laundryPlay.js";

const forwardLabels = ["Put in basket", "Pretend wash", "Put away", "Put away"];
const stageColors = ["#e4eaf0", "#f6dfb4", "#c9e6f4", "#cde9d7"];

/** Decorative stage illustration. The status text supplies the same information. */
function LaundryScene({ positions }) {
  return (
    <svg viewBox="0 0 320 120" width="100%" style={{ maxWidth: 320 }} aria-hidden="true" focusable="false">
      {laundryStages.map((stage, index) => (
        <g key={stage} transform={"translate(" + (index * 80) + " 0)"}>
          <rect x="3" y="6" width="74" height="108" rx="9" fill={stageColors[index]} />
          <text x="40" y="30" textAnchor="middle" fontSize="23">{["👕", "🧺", "💧", "🗄️"][index]}</text>
          {laundryItems.filter((item, itemIndex) => positions[itemIndex] === index).map((item, row) => (
            <text key={item.id} x="40" y={53 + row * 23} textAnchor="middle" fontSize="20">{item.symbol}</text>
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function LaundryWorld({ visuals, reduced }) {
  const [state, dispatch] = useReducer(laundryAction, undefined, initialLaundry);
  const [selected, setSelected] = useState("shirt");
  const index = laundryItems.findIndex(item => item.id === selected);
  const item = laundryItems[index];
  const stage = state.positions[index];

  return (
    <div className="af-world-game af-laundry">
      <div className="af-world-stage">
        {visuals ? <LaundryScene positions={state.positions} /> : null}
        <h4>Laundry room</h4>
        <p>Choose clothes. Move them when you want.</p>
        <p role="status">{item.label}: {laundryStages[stage]}</p>
      </div>
      <Options items={laundryItems} reduced={reduced} render={entry => (
        <button type="button" key={entry.id} aria-pressed={entry.id === selected} onClick={() => setSelected(entry.id)}>
          {visuals ? <span aria-hidden="true">{entry.symbol}</span> : null}
          <span>{entry.label}</span>
          <small>{laundryStages[state.positions[laundryItems.indexOf(entry)]]}</small>
        </button>
      )} />
      <div className="af-world-actions">
        <Tile id="laundry" visuals={visuals} label={forwardLabels[stage]} disabled={stage === 3}
          onClick={() => dispatch({ type: "next", id: selected })} />
        <Tile id="undo" visuals={visuals} label="Move back" disabled={stage === 0}
          onClick={() => dispatch({ type: "back", id: selected })} />
        <Tile id="undo" visuals={visuals} label="Undo last move" disabled={!state.past.length}
          onClick={() => dispatch({ type: "undo" })} />
        <Tile id="clear" visuals={visuals} label="Start over" onClick={() => dispatch({ type: "reset" })} />
      </div>
      <p className="field-help">Just pretend. You can stop at any time.</p>
    </div>
  );
}

/** Interactive lunch packing with optional pictures, reversible choices and breaks. */
import { useReducer } from "react";
import { Options, Tile } from "./PlayWorldControls.jsx";
import { initialLunch, lunchAction, lunchItems, lunchContainers } from "../../../utils/lunchPlay.js";

function LunchScene({ lunch }) {
  const packed = lunchItems.filter(item => lunch.items.includes(item.id));
  return (
    <svg viewBox="0 0 300 150" width="100%" style={{ maxWidth: 300 }} aria-hidden="true" focusable="false">
      <rect x="5" y="5" width="290" height="140" rx="12" fill="#e4eaf0" />
      <rect x="18" y="29" width="264" height="107" rx={lunch.container === "bag" ? 26 : 12}
        fill={lunch.closed ? "#94a3b8" : "#fff5db"} stroke="#64748b" strokeWidth="3" />
      {lunch.closed ? (
        <text x="150" y="92" textAnchor="middle" fontSize="44">{lunch.container === "bag" ? "🎒" : "🍱"}</text>
      ) : packed.map((item, index) => (
        <text key={item.id} x={55 + index * 63} y="94" textAnchor="middle" fontSize="36">{item.symbol}</text>
      ))}
      <path d="M125 22 Q150 2 175 22" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export default function LunchWorld({ visuals, reduced }) {
  const [{ lunch, history }, dispatch] = useReducer(lunchAction, undefined, initialLunch);
  const container = lunchContainers.find(item => item.id === lunch.container);
  const packed = lunchItems.filter(item => lunch.items.includes(item.id));
  const editable = !lunch.closed && !lunch.paused;

  return (
    <div className="af-world-game af-lunch">
      <div className="af-world-stage">
        {visuals ? <LunchScene lunch={lunch} /> : null}
        <h4>{lunch.paused ? "Taking a break" : container.label}</h4>
        <p role="status">{lunch.paused ? "Resume when you want." : lunch.closed ? "Lunch packed" : "Choose what to pack"}</p>
        <p>Inside: {packed.map(item => item.label).join(", ") || "Nothing packed"}</p>
      </div>
      {editable && (
        <>
          <p>Choose a container.</p>
          <Options items={lunchContainers} reduced={reduced} render={item => (
            <button key={item.id} type="button" aria-pressed={lunch.container === item.id}
              onClick={() => dispatch({ type: "container", id: item.id })}>
              {visuals && <span aria-hidden="true">{item.symbol}</span>}
              <span>{item.label}</span>
            </button>
          )} />
          <p>Choose food or drinks. Tap again to remove.</p>
          <Options items={lunchItems} reduced={reduced} render={item => (
            <button key={item.id} type="button" aria-pressed={lunch.items.includes(item.id)}
              onClick={() => dispatch({ type: "toggle", id: item.id })}>
              {visuals && <span aria-hidden="true">{item.symbol}</span>}
              <span>{item.label}</span>
            </button>
          )} />
        </>
      )}
      <div className="af-world-actions">
        {!lunch.paused && (
          <>
            <Tile id="yes" label={lunch.closed ? "Open lunch" : "Close lunch"} visuals={visuals}
              onClick={() => dispatch({ type: lunch.closed ? "open" : "close" })} />
            <Tile id="calm" label="Take a break" visuals={visuals} onClick={() => dispatch({ type: "pause" })} />
          </>
        )}
        {lunch.paused && <Tile id="play" label="Resume" visuals={visuals} onClick={() => dispatch({ type: "resume" })} />}
        <Tile id="undo" label="Undo last change" visuals={visuals} disabled={!history.length}
          onClick={() => dispatch({ type: "undo" })} />
        <Tile id="clear" label="Start over" visuals={visuals} onClick={() => dispatch({ type: "reset" })} />
      </div>
      <p className="field-help">Just pretend. Choose what you like, or leave it empty. Nothing is saved.</p>
    </div>
  );
}

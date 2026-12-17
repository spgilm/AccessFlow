/** Alternative-access scanning prototype. Owns local scan selection and interval lifecycle; explicit activation is distinct from moving focus. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {scannerCanAutoAdvance,stepScanIndex} from "../../../utils/voluntarySupport.js";
import {supportChoiceEvent} from "../../../utils/supportChoiceEvent.js";
import {memberAccessPreferences,scanSpeedOptions} from "../../../utils/memberAccessPreferences.js";
import {dwellDelay,dwellOptions} from "../../../utils/dwellSelection.js";
import {useDwellHighlight} from "../../../hooks/useDwellHighlight.js";

import { useEffect, useState } from "react";

const scannerItems = [
  { id: "help", label: "Help", emoji: "🙋", icon: "help" },
  { id: "break", label: "Break", emoji: "🧘", icon: "pause" },
  { id: "yes", label: "Yes", emoji: "✅", icon: "check" },
  { id: "no", label: "No", emoji: "❌", icon: "xmark" },
  { id: "wait", label: "Wait", emoji: "✋", icon: "clock" },
  { id: "board", label: "Board", emoji: "💬", icon: "comment" },
];

export default function StudentSwitchScannerPanel({ onSupportRequest, reduceMotion=false, suspended=false, displaySettings, onAccessPreferenceChange }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);
  const {switchScanSpeed:scanSpeed,switchManualOnly,easyReadCommunication}=memberAccessPreferences(displaySettings);
  const dwellMs=dwellDelay(displaySettings);
  const manualOnly=suspended||reduceMotion||switchManualOnly||dwellMs>0;
  const dwell=useDwellHighlight(dwellMs,setScanIndex);
  const items = scannerItems;

  // A reduced-motion preference change disarms automatic scanning; turning
  // the preference off later must not silently resume a previous session.
  useEffect(()=>{if(manualOnly)setIsScanning(false);},[manualOnly]);

  useEffect(() => {
    if (!scannerCanAutoAdvance(isScanning,manualOnly)) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setScanIndex((current) => stepScanIndex(current,1,items.length));
    }, scanSpeed);

    return () => window.clearInterval(timer);
  }, [isScanning, items.length, scanSpeed, manualOnly]);

  /** Emit only an explicit choice; automatic or manual highlighting never records. */
  function selectItem(item = items[scanIndex]) {
    dwell.clear();
    onSupportRequest?.(supportChoiceEvent("switch-scan-select","Switch scan selected",item));
  }

  return (
    <section className="student-communication-panel switch-scanner-panel" aria-labelledby="switch-scanner-heading">
      <div>
        <p className="eyebrow">Switch access</p>
        <h3 id="switch-scanner-heading">Scan choices</h3>
        <p className="field-help">{easyReadCommunication?"Move to a choice. Select it when ready.":"Use Start scan, Previous choice or Next choice. Choose Select highlighted when you are ready."}</p>
      </div>

      <div className="switch-scanner-controls">
        <button type="button" className="secondary-button" disabled={manualOnly} onClick={() => setIsScanning((current) => !current)}>
          {isScanning && !manualOnly ? "Pause scan" : "Start scan"}
        </button>
        <button type="button" className="secondary-button" onClick={()=>{dwell.clear();setScanIndex(current=>stepScanIndex(current,-1,items.length));}}>Previous choice</button>
        <button type="button" className="secondary-button" onClick={()=>{dwell.clear();setScanIndex(current=>stepScanIndex(current,1,items.length));}}>Next choice</button>
        <p className="field-help" aria-live="off">Highlighted: {items[scanIndex].label} ({scanIndex+1} of {items.length})</p>
        {manualOnly?<p className="field-help">Automatic scanning is off. Use Previous choice or Next choice.</p>:null}
        <button type="button" className="primary-wide-button" onClick={() => selectItem()}>
          Select highlighted
        </button>
        <label>
          Scan speed
          <select value={scanSpeed} onChange={event=>onAccessPreferenceChange?.("switchScanSpeed",Number(event.target.value))}>
            {scanSpeedOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={switchManualOnly} onChange={event=>onAccessPreferenceChange?.("switchManualOnly",event.target.checked)}/>
          <span>Manual scanning only</span>
        </label>
        <label>
          Hover to highlight (dwell)
          <select value={dwellMs} onChange={event=>{dwell.clear();onAccessPreferenceChange?.("switchDwellMs",Number(event.target.value));}}>
            {dwellOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        {dwellMs>0?<p className="field-help">Rest the pointer on a choice to highlight it. Select highlighted to send it. Automatic scanning is paused.</p>:null}
      </div>

      <div className="switch-scan-grid" role="group" aria-label="Switch scanning choices">
        {/* Preserve scanner ordering and native button semantics for every choice. */}
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={index === scanIndex ? "switch-scan-choice is-scanning" : "switch-scan-choice"}
            onPointerEnter={event=>dwell.arm(event,index)}
            onPointerLeave={dwell.clear}
            onPointerDown={dwell.clear}
            onPointerCancel={dwell.clear}
            onBlur={dwell.clear}
            onClick={() => {
              setScanIndex(index);
              selectItem(item);
            }}
            aria-current={index === scanIndex ? "true" : undefined}
            aria-label={item.label}
          >
            <IconSymbol item={item} />
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}

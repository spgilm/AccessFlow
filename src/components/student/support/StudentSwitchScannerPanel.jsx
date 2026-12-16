/** Alternative-access scanning prototype. Owns local scan selection and interval lifecycle; explicit activation is distinct from moving focus. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {scannerCanAutoAdvance,stepScanIndex} from "../../../utils/voluntarySupport.js";
import {supportChoiceEvent} from "../../../utils/supportChoiceEvent.js";

import { useEffect, useState } from "react";

const scannerItems = [
  { id: "help", label: "Help", emoji: "🙋", icon: "help" },
  { id: "break", label: "Break", emoji: "🧘", icon: "pause" },
  { id: "yes", label: "Yes", emoji: "✅", icon: "check" },
  { id: "no", label: "No", emoji: "❌", icon: "xmark" },
  { id: "wait", label: "Wait", emoji: "✋", icon: "clock" },
  { id: "board", label: "Board", emoji: "💬", icon: "comment" },
];

export default function StudentSwitchScannerPanel({ onSupportRequest, reduceMotion=false }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);
  const [scanSpeed, setScanSpeed] = useState(1500);
  const items = scannerItems;

  // A reduced-motion preference change disarms automatic scanning; turning
  // the preference off later must not silently resume a previous session.
  useEffect(()=>{if(reduceMotion)setIsScanning(false);},[reduceMotion]);

  useEffect(() => {
    if (!scannerCanAutoAdvance(isScanning,reduceMotion)) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setScanIndex((current) => stepScanIndex(current,1,items.length));
    }, scanSpeed);

    return () => window.clearInterval(timer);
  }, [isScanning, items.length, scanSpeed, reduceMotion]);

  /** Emit only an explicit choice; automatic or manual highlighting never records. */
  function selectItem(item = items[scanIndex]) {
    onSupportRequest?.(supportChoiceEvent("switch-scan-select","Switch scan selected",item));
  }

  return (
    <section className="student-communication-panel switch-scanner-panel" aria-labelledby="switch-scanner-heading">
      <div>
        <p className="eyebrow">Switch access</p>
        <h3 id="switch-scanner-heading">Scan choices</h3>
        <p className="field-help">Use Start scan, Previous choice or Next choice. Choose Select highlighted when you are ready.</p>
      </div>

      <div className="switch-scanner-controls">
        <button type="button" className="secondary-button" disabled={reduceMotion} onClick={() => setIsScanning((current) => !current)}>
          {isScanning && !reduceMotion ? "Pause scan" : "Start scan"}
        </button>
        <button type="button" className="secondary-button" onClick={()=>setScanIndex(current=>stepScanIndex(current,-1,items.length))}>Previous choice</button>
        <button type="button" className="secondary-button" onClick={()=>setScanIndex(current=>stepScanIndex(current,1,items.length))}>Next choice</button>
        <p className="field-help" aria-live="off">Highlighted: {items[scanIndex].label} ({scanIndex+1} of {items.length})</p>
        {reduceMotion?<p className="field-help">Automatic scanning is off for reduced motion. Use Previous choice or Next choice.</p>:null}
        <button type="button" className="primary-wide-button" onClick={() => selectItem()}>
          Select highlighted
        </button>
        <label>
          Scan speed
          <select value={scanSpeed} onChange={(event) => setScanSpeed(Number(event.target.value))}>
            <option value="4000">Extra slow</option>
            <option value="2200">Slow</option>
            <option value="1500">Medium</option>
            <option value="900">Fast</option>
          </select>
        </label>
      </div>

      <div className="switch-scan-grid" role="group" aria-label="Switch scanning choices">
        {/* Preserve scanner ordering and native button semantics for every choice. */}
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={index === scanIndex ? "switch-scan-choice is-scanning" : "switch-scan-choice"}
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

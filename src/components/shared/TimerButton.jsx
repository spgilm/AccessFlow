/** Optional local timer control. Owns transient timing state and interval cleanup; expiration is not task completion or a clinical record. */
import { useEffect, useMemo, useRef, useState } from "react";
import {remainingTimerSeconds} from "../../utils/activityHelpers.js";

function formatSeconds(seconds) {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function TimerButton({ minutes, label = "Timer", startSignal = 0 }) {
  const totalSeconds = useMemo(() => Number.isFinite(Number(minutes))?Math.max(0,Math.round(Number(minutes)*60)):0, [minutes]);
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const previousStartSignalRef = useRef(startSignal);
  const deadlineRef=useRef(null);

  useEffect(() => {
    deadlineRef.current=null;
    setRemainingSeconds(totalSeconds);
    setIsRunning(false);
  }, [totalSeconds]);

  useEffect(() => {
    if (previousStartSignalRef.current === startSignal) {
      return;
    }

    previousStartSignalRef.current = startSignal;

    if (!totalSeconds) {
      return;
    }

    deadlineRef.current=Date.now()+totalSeconds*1000;
    setRemainingSeconds(totalSeconds);
    setIsRunning(true);
  }, [startSignal, totalSeconds]);

  useEffect(() => {
    if (!isRunning || remainingSeconds <= 0) {
      return undefined;
    }

    function tick(){
      if(deadlineRef.current===null)return;
      const next=remainingTimerSeconds(deadlineRef.current,Date.now());
      setRemainingSeconds(next);
      if(next===0){deadlineRef.current=null;setIsRunning(false);}
    }
    const timerId=window.setInterval(tick,250);
    document.addEventListener("visibilitychange",tick);
    return ()=>{window.clearInterval(timerId);document.removeEventListener("visibilitychange",tick);};
  },[isRunning]);

  if (!totalSeconds) {
    return null;
  }

  return (
    <button
      type="button"
      className={`timer-button ${isRunning ? "is-running" : ""}`}
      onClick={() => {
        if(isRunning){setRemainingSeconds(remainingTimerSeconds(deadlineRef.current,Date.now()));deadlineRef.current=null;setIsRunning(false);return;}
        const next=remainingSeconds===0?totalSeconds:remainingSeconds;
        deadlineRef.current=Date.now()+next*1000;
        setRemainingSeconds(next);setIsRunning(true);
      }}
      aria-label={`${label} timer ${formatSeconds(remainingSeconds)}. ${isRunning ? "Pause" : "Start"}`}
    >
      <span aria-hidden="true">⏱️</span>
      <span>{formatSeconds(remainingSeconds)}</span>
    </button>
  );
}

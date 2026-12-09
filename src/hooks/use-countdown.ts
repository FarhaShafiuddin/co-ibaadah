import { useCallback, useEffect, useRef, useState } from "react";

/** Wall-clock countdown: stays accurate when the tab is in the background. */
export function useCountdown(initialSec: number, running: boolean) {
  const [remaining, setRemainingState] = useState(initialSec);
  const remainingRef = useRef(initialSec);
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      endAt.current = null;
      return;
    }
    endAt.current = Date.now() + remainingRef.current * 1000;
    const id = window.setInterval(() => {
      if (endAt.current === null) return;
      const next = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      remainingRef.current = next;
      setRemainingState(next);
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const setRemaining = useCallback((sec: number) => {
    remainingRef.current = sec;
    setRemainingState(sec);
    if (endAt.current !== null) endAt.current = Date.now() + sec * 1000;
  }, []);

  return { remaining, setRemaining };
}

/** setTimeout that is cancelled when the component unmounts. */
export function useTimeouts() {
  const ids = useRef<number[]>([]);
  useEffect(() => {
    const list = ids.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

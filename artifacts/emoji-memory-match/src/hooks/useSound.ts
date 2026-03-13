import { useState, useCallback } from "react";
import { isSoundEnabled, setSoundEnabled, resumeAudioContext } from "@/lib/sounds";

export function useSound() {
  const [enabled, setEnabled] = useState(isSoundEnabled);

  const toggle = useCallback(() => {
    resumeAudioContext();
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    setEnabled(next);
  }, []);

  return { soundEnabled: enabled, toggleSound: toggle };
}

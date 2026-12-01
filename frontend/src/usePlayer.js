import { useEffect, useState } from "react";

// Shared playback engine for the step-by-step visualizers.
// frames:  how many frames the animation has.  resetKey: change it to rewind to frame 0.

// Speed slider levels 1..8 -> delay between frames.
export const SPEED_MS = [2200, 1600, 1100, 800, 550, 350, 220, 120];
export const speedLabel = (level) => ["Very slow", "Slow", "Relaxed", "Normal", "Brisk", "Fast", "Very fast", "Turbo"][level - 1];

export function usePlayer(frameCount, level, resetKey) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seenKey, setSeenKey] = useState(resetKey);

  // New input -> rewind (adjusting state during render is the sanctioned way to reset on a prop change).
  if (seenKey !== resetKey) {
    setSeenKey(resetKey);
    setIndex(0);
    setPlaying(false);
  }

  const last = Math.max(0, frameCount - 1);
  const safe = Math.min(index, last);
  const running = playing && safe < last;
  const delay = SPEED_MS[Math.min(Math.max(level, 1), SPEED_MS.length) - 1];

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => setIndex(safe + 1), delay);
    return () => window.clearTimeout(timer);
  }, [running, safe, delay]);

  return {
    index: safe,
    last,
    playing: running,
    done: safe >= last,
    progress: Math.round((safe / Math.max(1, last)) * 100),
    play() {
      if (safe >= last) setIndex(0);
      setPlaying(true);
    },
    pause() { setPlaying(false); },
    next() { setPlaying(false); setIndex(Math.min(safe + 1, last)); },
    prev() { setPlaying(false); setIndex(Math.max(safe - 1, 0)); },
    reset() { setPlaying(false); setIndex(0); },
    jump(i) { setPlaying(false); setIndex(Math.min(Math.max(i, 0), last)); },
  };
}

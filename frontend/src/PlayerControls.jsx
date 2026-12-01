import { speedLabel } from "./usePlayer";

// Play / pause / step / back / reset + speed slider + progress bar. Used by several visualizers.
export default function PlayerControls({ player, speed, onSpeed, disabled = false, playLabel = "Play" }) {
  return (
    <div className="pc">
      <div className="pc-progress" aria-hidden="true"><div style={{ width: `${player.progress}%` }} /></div>
      <div className="pc-row">
        {player.playing ? (
          <button className="x-btn primary" onClick={player.pause}>Ⅱ Pause</button>
        ) : (
          <button className="x-btn primary" onClick={player.play} disabled={disabled}>
            {player.done && player.index > 0 ? "↻ Replay" : `▶ ${playLabel}`}
          </button>
        )}
        <button className="x-btn" onClick={player.prev} disabled={disabled || player.index === 0}>← Back</button>
        <button className="x-btn" onClick={player.next} disabled={disabled || player.done}>Step →</button>
        <button className="x-btn" onClick={player.reset} disabled={disabled || player.index === 0}>↺ Reset</button>
        <label className="pc-speed">
          <span>Speed: <b>{speedLabel(speed)}</b></span>
          <input
            type="range" min="1" max="8" step="1" value={speed}
            onChange={(e) => onSpeed(Number(e.target.value))}
            aria-label="Animation speed"
          />
        </label>
        <span className="pc-count">Step {player.index} / {player.last}</span>
      </div>
    </div>
  );
}

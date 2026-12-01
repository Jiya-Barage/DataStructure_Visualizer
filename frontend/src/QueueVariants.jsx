import { useState } from "react";
import { formatTime, measure } from "./timing";
import "./Extras.css";

// Circular queue and deque on a fixed-size ring of slots, mirroring the C++ classes.
export default function QueueVariants() {
  const [kind, setKind] = useState("Circular Queue");
  const [cap, setCap] = useState(8);
  const [slots, setSlots] = useState(() => Array(8).fill(null));
  const [front, setFront] = useState(0);
  const [count, setCount] = useState(0);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("Fill the ring, remove a few items, then add more. The rear wraps around to the start.");
  const [lastOp, setLastOp] = useState(null);
  const [hit, setHit] = useState(-1);
  const isDeque = kind === "Deque";

  const rear = count === 0 ? -1 : (front + count - 1) % cap;
  const num = Number(value);
  const valid = value.trim() !== "" && Number.isSafeInteger(num);

  function timed(name, fn) { setLastOp({ name, ns: measure(fn, 4).ns }); }

  function resetTo(nextKind, nextCap) {
    setKind(nextKind);
    setCap(nextCap);
    setSlots(Array(nextCap).fill(null));
    setFront(0);
    setCount(0);
    setHit(-1);
    setNote(`${nextKind} of capacity ${nextCap} created.`);
  }

  function addRear() {
    if (!valid) return setNote("Enter a whole number.");
    if (count === cap) return setNote(`${kind} overflow: all ${cap} slots are full.`);
    const idx = (front + count) % cap;
    const next = [...slots]; next[idx] = num;
    setSlots(next); setCount(count + 1); setHit(idx);
    timed("Insert rear", () => (front + count) % cap);
    setNote(`Placed ${num} at slot ${idx} = (front ${front} + count ${count}) mod ${cap}${idx < front + count && count > 0 && idx < front ? ". The rear wrapped around to the start!" : "."}`);
    setValue("");
  }

  function addFront() {
    if (!valid) return setNote("Enter a whole number.");
    if (count === cap) return setNote(`Deque overflow: all ${cap} slots are full.`);
    const idx = (front - 1 + cap) % cap;
    const next = [...slots]; next[idx] = num;
    setSlots(next); setFront(idx); setCount(count + 1); setHit(idx);
    timed("Insert front", () => (front - 1 + cap) % cap);
    setNote(`Moved front back to slot ${idx} = (front ${front} − 1) mod ${cap} and stored ${num}.`);
    setValue("");
  }

  function removeFront() {
    if (count === 0) return setNote(`${kind} underflow: nothing to remove.`);
    const next = [...slots]; const gone = next[front]; next[front] = null;
    setSlots(next); setHit(front); setFront((front + 1) % cap); setCount(count - 1);
    timed("Delete front", () => (front + 1) % cap);
    setNote(`Removed ${gone} from slot ${front}. Front moves to slot ${(front + 1) % cap}.`);
  }

  function removeRear() {
    if (count === 0) return setNote("Deque underflow: nothing to remove.");
    const next = [...slots]; const gone = next[rear]; next[rear] = null;
    setSlots(next); setHit(rear); setCount(count - 1);
    timed("Delete rear", () => (rear - 1 + cap) % cap);
    setNote(`Removed ${gone} from slot ${rear}. Rear moves back one slot.`);
  }

  function peek(end) {
    if (count === 0) return setNote("Empty.");
    const idx = end === "front" ? front : rear;
    setHit(idx);
    timed("Peek", () => slots[idx]);
    setNote(`${end === "front" ? "Front" : "Rear"} element is ${slots[idx]} (slot ${idx}).`);
  }

  // ring geometry
  const R = 120, C = 160;
  const angle = (i) => (2 * Math.PI * i) / cap - Math.PI / 2;
  const at = (i, r = R) => ({ x: C + r * Math.cos(angle(i)), y: C + r * Math.sin(angle(i)) });

  return (
    <div className="x-page">
      <section className="x-stats">
        <div className="x-stat"><span>Structure</span><strong>{kind}</strong></div>
        <div className="x-stat"><span>Items / capacity</span><strong>{count} / {cap}</strong></div>
        <div className="x-stat"><span>Front slot</span><strong>{count ? front : "—"}</strong></div>
        <div className="x-stat"><span>Rear slot</span><strong>{count ? rear : "—"}</strong></div>
        <div className="x-stat"><span>Last operation</span><strong>{lastOp ? lastOp.name : "—"}</strong><small>{lastOp ? `${formatTime(lastOp.ns)} measured` : ""}</small></div>
      </section>

      <section className="x-card">
        <div className="x-heading">
          <div>
            <h3>{kind}</h3>
            <p className="x-sub">
              {isDeque
                ? "A double-ended queue: insert and delete at BOTH ends in O(1). Built on a ring of slots, so no shifting is needed."
                : "A fixed-size queue whose rear wraps around to reuse freed slots at the start, so no space is wasted."}
            </p>
          </div>
          <div className="seg">
            {["Circular Queue", "Deque"].map((k) => (
              <button key={k} className={kind === k ? "on" : ""} onClick={() => resetTo(k, cap)}>{k}</button>
            ))}
          </div>
        </div>

        <div className="x-sliders">
          <label>
            <span>Capacity <b>{cap}</b></span>
            <input type="range" min="3" max="12" value={cap} onChange={(e) => resetTo(kind, Number(e.target.value))} />
          </label>
        </div>

        <div className="qv-wrap">
          <svg viewBox="0 0 320 320" className="qv-ring" role="img" aria-label="Ring of queue slots">
            <circle cx={C} cy={C} r={R} className="qv-track" />
            {slots.map((s, i) => {
              const p = at(i);
              const isFront = count > 0 && i === front;
              const isRear = count > 0 && i === rear;
              return (
                <g key={i} className={`qv-slot ${s !== null ? "full" : ""} ${hit === i ? "hit" : ""}`}>
                  <circle cx={p.x} cy={p.y} r="21" />
                  <text x={p.x} y={p.y} className="qv-val">{s !== null ? s : ""}</text>
                  <text x={at(i, R + 36).x} y={at(i, R + 36).y} className="qv-idx">{i}</text>
                  {isFront && <text x={at(i, R - 36).x} y={at(i, R - 36).y} className="qv-ptr front">F</text>}
                  {isRear && <text x={at(i, R - 36).x} y={at(i, R - 36).y + (isFront ? 14 : 0)} className="qv-ptr rear">R</text>}
                </g>
              );
            })}
            <text x={C} y={C - 6} className="qv-center">{count}/{cap}</text>
            <text x={C} y={C + 14} className="qv-center sm">{count === cap ? "FULL" : count === 0 ? "EMPTY" : "items"}</text>
          </svg>

          <div className="qv-linear">
            <p className="quiz-label">The same data as an array</p>
            <div className="qv-cells">
              {slots.map((s, i) => (
                <div key={i} className={`qv-cell ${s !== null ? "full" : ""} ${hit === i ? "hit" : ""}`}>
                  <b>{s !== null ? s : "·"}</b>
                  <span>{i}</span>
                  <em>{count > 0 && i === front ? "F" : ""}{count > 0 && i === rear ? "R" : ""}</em>
                </div>
              ))}
            </div>
            <p className="x-sub" style={{ marginTop: 10 }}>
              F = front, R = rear. Next free slot = (front + count) mod capacity{isDeque ? "; inserting at the front moves front back by one (mod capacity)" : ""}.
            </p>
          </div>
        </div>

        <div className="x-msg" role="status" aria-live="polite">{note}</div>

        <div className="x-row">
          <input type="number" placeholder="Value" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addRear()} />
          {isDeque && <button className="x-btn primary" onClick={addFront}>+ Insert front</button>}
          <button className="x-btn primary" onClick={addRear}>{isDeque ? "+ Insert rear" : "+ Enqueue"}</button>
          <button className="x-btn" onClick={removeFront}>{isDeque ? "− Delete front" : "− Dequeue"}</button>
          {isDeque && <button className="x-btn" onClick={removeRear}>− Delete rear</button>}
          <button className="x-btn" onClick={() => peek("front")}>Peek front</button>
          {isDeque && <button className="x-btn" onClick={() => peek("rear")}>Peek rear</button>}
          <button className="x-btn" onClick={() => resetTo(kind, cap)}>Reset</button>
        </div>
      </section>
    </div>
  );
}

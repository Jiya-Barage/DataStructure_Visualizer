import { useState } from "react";
import { usePlayer } from "./usePlayer";
import PlayerControls from "./PlayerControls";
import { formatTime, measure } from "./timing";
import "./Extras.css";

const START = [15, 40, 8, 23, 4, 42];

const better = (a, b, max) => (max ? a > b : a < b);

// Frames for: insert (sift up) / extract top (sift down).
function insertFrames(heap, value, max) {
  const a = [...heap, value];
  const frames = [];
  const push = (hi, swap, message) => frames.push({ arr: [...a], hi, swap, message });
  push([a.length - 1], false, `Place ${value} at the next free slot (index ${a.length - 1}), the bottom of the tree.`);
  let i = a.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (better(a[i], a[p], max)) {
      push([i, p], false, `${a[i]} should be ${max ? "above" : "above"} its parent ${a[p]} in a ${max ? "max" : "min"}-heap, so swap them.`);
      [a[i], a[p]] = [a[p], a[i]];
      push([p, i], true, `Swapped. ${a[p]} moved up to index ${p}.`);
      i = p;
    } else {
      push([i, p], false, `${a[i]} is not ${max ? "larger" : "smaller"} than its parent ${a[p]}. The heap property holds, stop.`);
      break;
    }
  }
  if (i === 0) push([0], false, `${a[0]} reached the root.`);
  push([], false, `Insert complete. Heap size is ${a.length}.`);
  return { frames, result: a };
}

function extractFrames(heap, max) {
  if (heap.length === 0) return { frames: [{ arr: [], hi: [], swap: false, message: "The heap is empty." }], result: [], removed: null };
  const a = [...heap];
  const frames = [];
  const push = (hi, swap, message) => frames.push({ arr: [...a], hi, swap, message });
  const top = a[0];
  push([0], false, `The ${max ? "maximum" : "minimum"} is always the root: ${top}. Remove it.`);
  const last = a.pop();
  if (a.length > 0) {
    a[0] = last;
    push([0], false, `Move the last element ${last} to the root to fill the gap.`);
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let best = i;
      if (l < a.length && better(a[l], a[best], max)) best = l;
      if (r < a.length && better(a[r], a[best], max)) best = r;
      if (l < a.length) push([i, l, ...(r < a.length ? [r] : [])], false, `Compare ${a[i]} with its children${r < a.length ? ` ${a[l]} and ${a[r]}` : ` ${a[l]}`}.`);
      if (best === i) {
        push([i], false, `${a[i]} is in the right place. The heap property is restored.`);
        break;
      }
      [a[i], a[best]] = [a[best], a[i]];
      push([best, i], true, `Swap ${a[i]} and ${a[best]}: the ${max ? "larger" : "smaller"} child moves up.`);
      i = best;
    }
  }
  push([], false, `Extracted ${top}. Heap size is ${a.length}.`);
  return { frames, result: a, removed: top };
}

function heapifyAll(values, max) {
  const a = [...values];
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) {
    let k = i;
    for (;;) {
      const l = 2 * k + 1, r = l + 1;
      let best = k;
      if (l < a.length && better(a[l], a[best], max)) best = l;
      if (r < a.length && better(a[r], a[best], max)) best = r;
      if (best === k) break;
      [a[k], a[best]] = [a[best], a[k]];
      k = best;
    }
  }
  return a;
}

function buildHeap(values, max) {
  let h = [];
  for (const v of values) h = insertFrames(h, v, max).result;
  return h;
}

export default function HeapVisualizer() {
  const [max, setMax] = useState(true);
  const [heap, setHeap] = useState(() => buildHeap(START, true));
  const [anim, setAnim] = useState(null); // { frames, result, label }
  const [value, setValue] = useState("");
  const [speed, setSpeed] = useState(4);
  const [bulk, setBulk] = useState(START.join(", "));
  const [note, setNote] = useState("Insert a value or extract the top to watch the heap repair itself.");
  const [lastOp, setLastOp] = useState(null);
  const [animId, setAnimId] = useState(0);

  const frames = anim ? anim.frames : [{ arr: heap, hi: [], swap: false, message: note }];
  const player = usePlayer(frames.length, speed, `${animId}`);
  const frame = frames[player.index];
  const shown = anim ? frame.arr : heap;
  const finished = !anim || player.done;

  function start(next, op, fn) {
    setHeap(next.result);          // the data changes at once; the animation only replays how
    setAnim(next);
    setAnimId((i) => i + 1);
    setLastOp({ name: op, ns: measure(fn, 5).ns });
  }

  function doInsert() {
    const v = Number(value);
    if (value.trim() === "" || !Number.isSafeInteger(v)) return setNote("Enter a whole number to insert.");
    if (heap.length >= 31) return setNote("The picture is limited to 31 nodes so it stays readable.");
    start(insertFrames(heap, v, max), "Insert", () => insertFrames(heap, v, max));
    setValue("");
  }

  function doExtract() {
    if (heap.length === 0) return setNote("The heap is empty.");
    start(extractFrames(heap, max), "Extract", () => extractFrames(heap, max));
  }

  function toggleKind(nextMax) {
    setMax(nextMax);
    setAnim(null);
    setAnimId((i) => i + 1);
    setHeap(heapifyAll(heap, nextMax));
    setNote(`Converted to a ${nextMax ? "max" : "min"}-heap with bottom-up heapify (O(n)).`);
  }

  function loadBulk() {
    const parts = bulk.split(/[,\s]+/).filter(Boolean);
    if (parts.length < 1 || parts.length > 31 || parts.some((p) => !/^-?\d+$/.test(p))) {
      return setNote("Enter 1 to 31 whole numbers separated by commas.");
    }
    const values = parts.map(Number);
    setAnim(null);
    setAnimId((i) => i + 1);
    setHeap(heapifyAll(values, max));
    setNote(`Built a ${max ? "max" : "min"}-heap from ${values.length} values with bottom-up heapify.`);
  }

  // Layout: level-order positions of a complete binary tree.
  const levels = Math.max(1, Math.ceil(Math.log2(shown.length + 1)));
  const W = Math.max(520, Math.pow(2, levels - 1) * 58);
  const H = levels * 74 + 30;
  const posOf = (i) => {
    const depth = Math.floor(Math.log2(i + 1));
    const firstInLevel = Math.pow(2, depth) - 1;
    const slots = Math.pow(2, depth);
    return { x: ((i - firstInLevel + 0.5) / slots) * W, y: depth * 74 + 34 };
  };
  const timeText = lastOp ? formatTime(lastOp.ns) : "—";

  return (
    <div className="x-page">
      <section className="x-stats">
        <div className="x-stat"><span>Type</span><strong>{max ? "Max-heap" : "Min-heap"}</strong></div>
        <div className="x-stat"><span>Size</span><strong>{shown.length}</strong></div>
        <div className="x-stat"><span>{max ? "Maximum" : "Minimum"} (root)</span><strong>{shown.length ? shown[0] : "—"}</strong></div>
        <div className="x-stat"><span>Height</span><strong>{shown.length ? levels : 0}</strong></div>
        <div className="x-stat"><span>Last operation</span><strong>{lastOp ? lastOp.name : "—"}</strong><small>{timeText} measured</small></div>
      </section>

      <section className="x-card">
        <div className="x-heading">
          <div>
            <h3>Binary Heap</h3>
            <p className="x-sub">A complete binary tree stored in an array. Every parent is {max ? "≥" : "≤"} its children, so the root is the {max ? "largest" : "smallest"} value.</p>
          </div>
          <div className="seg">
            <button className={max ? "on" : ""} onClick={() => toggleKind(true)}>Max-heap</button>
            <button className={!max ? "on" : ""} onClick={() => toggleKind(false)}>Min-heap</button>
          </div>
        </div>

        <div className="x-stage">
          {shown.length === 0 ? (
            <p>The heap is empty. Insert a value to begin.</p>
          ) : (
            <svg className="tree-svg" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 760) }}>
              {shown.map((_, i) => i > 0 && (
                <line key={`e${i}`} className="tree-edge" x1={posOf(Math.floor((i - 1) / 2)).x} y1={posOf(Math.floor((i - 1) / 2)).y} x2={posOf(i).x} y2={posOf(i).y} />
              ))}
              {shown.map((v, i) => {
                const p = posOf(i);
                const hit = frame.hi.includes(i);
                return (
                  <g key={i} className={`tree-node ${hit ? "hit" : ""} ${hit && frame.swap ? "swapped" : ""}`}>
                    <circle cx={p.x} cy={p.y} r="20" />
                    <text x={p.x} y={p.y}>{v}</text>
                    <text className="tree-idx" x={p.x} y={p.y + 33}>[{i}]</text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        <p className="quiz-label" style={{ marginTop: 16 }}>Array form (index → value)</p>
        <div className="heap-array">
          {shown.map((v, i) => (
            <div key={i} className={`heap-cell ${frame.hi.includes(i) ? "hit" : ""}`}>
              <b>{v}</b><span>{i}</span>
            </div>
          ))}
          {shown.length === 0 && <span className="x-sub">empty</span>}
        </div>
        <p className="x-sub" style={{ marginTop: 8 }}>For index i: parent = ⌊(i−1)/2⌋, left child = 2i+1, right child = 2i+2.</p>

        <div className="x-msg" role="status" aria-live="polite">{anim ? frame.message : note}</div>

        <div className="x-row">
          <input type="number" placeholder="Value" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doInsert()} />
          <button className="x-btn primary" onClick={doInsert}>Insert</button>
          <button className="x-btn" onClick={doExtract}>Extract {max ? "max" : "min"}</button>
          <button className="x-btn" onClick={() => { setAnim(null); setAnimId((i) => i + 1); setHeap([]); setNote("Heap cleared."); }}>Clear</button>
        </div>
        <div className="x-row">
          <input style={{ minWidth: 260 }} value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="Build heap from values" />
          <button className="x-btn" onClick={loadBulk}>Build heap from these</button>
        </div>

        {anim && !finished && <PlayerControls player={player} speed={speed} onSpeed={setSpeed} />}
        {anim && finished && (
          <div className="x-row"><button className="x-btn" onClick={player.play}>↻ Replay animation</button></div>
        )}
      </section>

      <section className="x-card">
        <h3>Heap facts</h3>
        <div className="lab-scroll">
          <table className="lab-table">
            <thead><tr><th>Operation</th><th>Time</th><th>Why</th></tr></thead>
            <tbody>
              <tr><td>Peek (root)</td><td>O(1)</td><td>The best value is always at index 0.</td></tr>
              <tr><td>Insert</td><td>O(log n)</td><td>Sift up at most the height of the tree.</td></tr>
              <tr><td>Extract top</td><td>O(log n)</td><td>Sift down at most the height of the tree.</td></tr>
              <tr><td>Build from n values</td><td>O(n)</td><td>Most nodes are near the leaves and barely move.</td></tr>
              <tr><td>Heap Sort</td><td>O(n log n)</td><td>n extractions, each O(log n).</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

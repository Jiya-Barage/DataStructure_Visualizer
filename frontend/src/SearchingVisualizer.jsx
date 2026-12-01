import { useMemo, useState } from "react";
import { plainSearchers } from "./algorithms";
import { usePlayer } from "./usePlayer";
import PlayerControls from "./PlayerControls";
import { formatTime, measure } from "./timing";
import "./SearchingVisualizer.css";

const START_ARRAY = [24, 9, 42, 4, 31, 13, 18];
const NEEDS_SORTED = new Set(["Binary Search", "Jump Search", "Interpolation Search"]);

const INFO = {
  "Linear Search": {
    best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", sorted: false,
    how: "Linear Search checks the elements one by one from the left until it finds the target or reaches the end. It works on any array, sorted or not.",
    note: "Simple and always correct. Fine for small or unsorted data, slow for big arrays.",
  },
  "Binary Search": {
    best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", sorted: true,
    how: "Binary Search looks at the middle element and throws away the half that cannot contain the target, so every step halves the search range.",
    note: "Needs a SORTED array. On unsorted data it can discard the half that holds the target and report a wrong answer.",
  },
  "Jump Search": {
    best: "O(1)", average: "O(√n)", worst: "O(√n)", space: "O(1)", sorted: true,
    how: "Jump Search leaps ahead in blocks of √n until it passes the target, then walks back through that one block with a linear scan.",
    note: "Needs a SORTED array. A middle ground between linear and binary search; useful when jumping backwards is expensive.",
  },
  "Interpolation Search": {
    best: "O(1)", average: "O(log log n)", worst: "O(n)", space: "O(1)", sorted: true,
    how: "Interpolation Search guesses where the target should be from its value, like opening a phone book near the end when looking for a surname starting with W.",
    note: "Needs a SORTED array. Very fast on evenly spread numbers, but degrades to O(n) when the values are very uneven.",
  },
};

const isSorted = (a) => a.every((v, i) => i === 0 || a[i - 1] <= v);

/* Build every step up front, so the player can go forward AND backward. */
function buildFrames(array, target, algo) {
  const n = array.length;
  const frames = [];
  let comparisons = 0;
  const sorted = isSorted(array);

  const add = (action, extra = {}) =>
    frames.push({
      action, index: -1, low: -1, high: -1, mid: -1, ruled: [], found: -1, jumpTo: -1, block: null,
      comparisons, ...extra,
    });
  const outside = (lo, hi) => Array.from({ length: n }, (_, i) => i).filter((i) => i < lo || i > hi);
  const warn = NEEDS_SORTED.has(algo) && !sorted
    ? " The array is not sorted, so this answer cannot be trusted."
    : "";

  add("ready", { message: `Ready to run ${algo} for ${target}. Press Play or Step.` });

  const finishNotFound = (ruled) =>
    add("notfound", { ruled, message: `${target} is not in the array. Search finished after ${comparisons} comparison${comparisons === 1 ? "" : "s"}.${warn}` });
  const finishFound = (i, ruled) =>
    add("found", { index: i, found: i, ruled, message: `Found ${target} at index ${i} after ${comparisons} comparison${comparisons === 1 ? "" : "s"}!${warn}` });

  if (algo === "Linear Search") {
    for (let i = 0; i < n; i++) {
      comparisons++;
      const ruled = Array.from({ length: i }, (_, k) => k);
      if (array[i] === target) return (finishFound(i, ruled), frames);
      add("check", { index: i, ruled, message: `Check index ${i}: ${array[i]} is not ${target}. Move on.` });
    }
    finishNotFound(Array.from({ length: n }, (_, k) => k));
  }

  if (algo === "Binary Search") {
    let lo = 0, hi = n - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      comparisons++;
      const v = array[mid];
      const ruled = outside(lo, hi);
      if (v === target) return (finishFound(mid, ruled), frames);
      add("check", {
        index: mid, low: lo, high: hi, mid, ruled,
        message: v < target
          ? `Middle is index ${mid}: ${v} < ${target}. The target must be to the RIGHT, so drop everything up to ${mid}.`
          : `Middle is index ${mid}: ${v} > ${target}. The target must be to the LEFT, so drop everything from ${mid}.`,
      });
      if (v < target) lo = mid + 1; else hi = mid - 1;
    }
    finishNotFound(Array.from({ length: n }, (_, k) => k));
  }

  if (algo === "Jump Search") {
    const step = Math.max(1, Math.floor(Math.sqrt(n)));
    let prev = 0, curr = step;
    add("info", { message: `Array size ${n}, so the jump size is √${n} ≈ ${step}.` });
    while (prev < n) {
      const probe = Math.min(curr, n) - 1;
      comparisons++;
      const ruled = Array.from({ length: prev }, (_, k) => k);
      if (array[probe] < target) {
        add("jump", {
          index: probe, ruled, jumpTo: probe, block: [prev, probe],
          message: `Jump to index ${probe}: ${array[probe]} < ${target}. The target is further right, jump again.`,
        });
        prev = curr;
        curr += step;
      } else {
        add("jump", {
          index: probe, ruled, jumpTo: probe, block: [prev, probe],
          message: `Jump to index ${probe}: ${array[probe]} ≥ ${target}. The target must be inside this block [${prev}–${probe}]. Scan it.`,
        });
        break;
      }
    }
    const end = Math.min(curr, n);
    for (let i = prev; i < end; i++) {
      comparisons++;
      const ruled = Array.from({ length: prev }, (_, k) => k).concat(Array.from({ length: i - prev }, (_, k) => prev + k));
      if (array[i] === target) return (finishFound(i, ruled), frames);
      if (array[i] > target) {
        add("check", { index: i, ruled, block: [prev, end - 1], message: `Index ${i}: ${array[i]} > ${target}. We went past it, so ${target} is not here.` });
        return (finishNotFound(Array.from({ length: n }, (_, k) => k)), frames);
      }
      add("check", { index: i, ruled, block: [prev, end - 1], message: `Scan index ${i}: ${array[i]} is not ${target}.` });
    }
    finishNotFound(Array.from({ length: n }, (_, k) => k));
  }

  if (algo === "Interpolation Search") {
    let lo = 0, hi = n - 1;
    while (lo <= hi && target >= array[lo] && target <= array[hi]) {
      let pos = lo;
      let how;
      if (array[hi] === array[lo]) {
        how = `All values in [${lo}–${hi}] are equal, so probe index ${lo}.`;
      } else {
        pos = lo + Math.floor(((target - array[lo]) * (hi - lo)) / (array[hi] - array[lo]));
        how = `Estimate: ${lo} + (${target} − ${array[lo]}) × (${hi} − ${lo}) ÷ (${array[hi]} − ${array[lo]}) = index ${pos}.`;
      }
      comparisons++;
      const ruled = outside(lo, hi);
      if (array[pos] === target) return (finishFound(pos, ruled), frames);
      add("check", {
        index: pos, low: lo, high: hi, mid: pos, ruled,
        message: `${how} ${array[pos]} is ${array[pos] < target ? "smaller" : "larger"} than ${target}, so search the ${array[pos] < target ? "right" : "left"} part.`,
      });
      if (array[pos] === array[lo] && array[hi] === array[lo]) break;
      if (array[pos] < target) lo = pos + 1; else hi = pos - 1;
    }
    finishNotFound(Array.from({ length: n }, (_, k) => k));
  }

  return frames;
}

function parseArray(text) {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length < 2 || parts.length > 24) return { error: "Enter 2 to 24 integers separated by commas." };
  if (parts.some((p) => !/^-?\d+$/.test(p))) return { error: "Only whole numbers are allowed, for example: 12, 5, 40, 7." };
  const values = parts.map(Number);
  if (!values.every(Number.isSafeInteger)) return { error: "One of those numbers is too large." };
  return { values };
}

const randomArray = (size, sortedToo) => {
  const values = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
  return sortedToo ? values.sort((a, b) => a - b) : values;
};

export default function SearchingVisualizer() {
  const [algo, setAlgo] = useState("Linear Search");
  const [array, setArray] = useState(START_ARRAY);
  const [arrayText, setArrayText] = useState(START_ARRAY.join(", "));
  const [size, setSize] = useState(10);
  const [targetText, setTargetText] = useState("31");
  const [speed, setSpeed] = useState(4);
  const [error, setError] = useState("");

  const info = INFO[algo];
  const sorted = isSorted(array);
  const target = Number(targetText);
  const targetOk = targetText.trim() !== "" && Number.isSafeInteger(target);
  const blocked = info.sorted && !sorted;

  const frames = useMemo(
    () => (targetOk
      ? buildFrames(array, target, algo)
      : [{ action: "ready", index: -1, low: -1, high: -1, mid: -1, ruled: [], found: -1, jumpTo: -1, block: null, comparisons: 0, message: "Enter a whole number as the target." }]),
    [array, target, targetOk, algo]
  );
  const player = usePlayer(frames.length, speed, `${algo}|${array.join(",")}|${targetText}`);
  const frame = frames[player.index];

  const runtime = useMemo(
    () => (targetOk ? measure(() => plainSearchers[algo](array, target), 6) : null),
    [array, target, targetOk, algo]
  );

  const status = {
    ready: "READY", check: "CHECKING", info: "PLANNING", jump: "JUMPING", found: "FOUND", notfound: "NOT FOUND",
  }[frame.action];

  function setNewArray(values) {
    setArray(values);
    setArrayText(values.join(", "));
    setError("");
  }

  function loadArray(event) {
    event.preventDefault();
    const parsed = parseArray(arrayText);
    if (parsed.error) return setError(parsed.error);
    setNewArray(parsed.values);
  }

  const sortIt = () => setNewArray([...array].sort((a, b) => a - b));
  const randomIn = () => setTargetText(String(array[Math.floor(Math.random() * array.length)]));
  const randomOut = () => {
    let v;
    do { v = Math.floor(Math.random() * 140) + 1; } while (array.includes(v));
    setTargetText(String(v));
  };

  const cellState = (i) => {
    if (frame.found === i) return "found";
    if (frame.index === i && frame.action !== "ready") return "current";
    if (frame.ruled.includes(i)) return "ruled";
    if (frame.block && i >= frame.block[0] && i <= frame.block[1]) return "block";
    return "";
  };

  const tags = (i) => {
    const t = [];
    if (frame.low === i && frame.low >= 0) t.push("low");
    if (frame.high === i && frame.high >= 0) t.push("high");
    if (frame.mid === i && frame.mid >= 0) t.push(algo === "Interpolation Search" ? "probe" : "mid");
    if (frame.jumpTo === i) t.push("jump");
    return t;
  };

  return (
    <div className="search-page">
      <section className="search-hero">
        <p className="search-eyebrow">ALGORITHM PLAYGROUND</p>
        <h2>Searching Studio</h2>
        <p>Build your own array, pick an algorithm, then watch every comparison. Go forward, step back, or change the speed any time.</p>
      </section>

      <section className="search-panel">
        <div className="search-panel-heading" style={{ marginBottom: 16 }}>
          <div>
            <p className="search-eyebrow">SET UP</p>
            <h3>Algorithm, array and target</h3>
          </div>
          <span className="search-complexity">{info.worst} worst case</span>
        </div>

        <div className="ss-grid">
          <label className="ss-field">
            <span>Algorithm</span>
            <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
              {Object.keys(INFO).map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label className="ss-field">
            <span>Target (value to find)</span>
            <div className="ss-inline">
              <input type="number" value={targetText} onChange={(e) => setTargetText(e.target.value)} placeholder="e.g. 31" />
              <button className="search-secondary" type="button" onClick={randomIn} title="Pick a value that is in the array">In array</button>
              <button className="search-secondary" type="button" onClick={randomOut} title="Pick a value that is not in the array">Not in array</button>
            </div>
          </label>
        </div>

        <form className="ss-field ss-array-form" onSubmit={loadArray}>
          <span>Create your own array</span>
          <div className="ss-inline">
            <input value={arrayText} onChange={(e) => setArrayText(e.target.value)} placeholder="24, 9, 42, 4, 31" aria-label="Array values" />
            <button className="search-primary" type="submit">Load array</button>
          </div>
          {error && <p className="ss-error" role="alert">{error}</p>}
        </form>

        <div className="ss-tools">
          <label className="ss-size">
            <span>Random array size <b>{size}</b></span>
            <input type="range" min="4" max="24" value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>
          <button className="search-secondary" onClick={() => setNewArray(randomArray(size, false))}>🎲 Random array</button>
          <button className="search-secondary" onClick={() => setNewArray(randomArray(size, true))}>🎲 Random sorted array</button>
          <button className="search-secondary" onClick={sortIt} disabled={sorted}>↑ Sort the array</button>
          <button className="search-secondary" onClick={() => setNewArray([...array].reverse())}>⇄ Reverse</button>
        </div>

        <div className={`ss-sortflag ${sorted ? "ok" : "warn"}`}>
          <span>{sorted ? "✓ The array is sorted" : "⚠ The array is NOT sorted"}</span>
        </div>

        {blocked && (
          <div className="ss-warning" role="alert">
            <strong>{algo} needs a sorted array.</strong>
            <p>
              It decides which part of the array to throw away by assuming the values go up from left to right.
              On this array it may skip the target and give a wrong answer. You can sort the array first, or run it anyway to see it fail.
            </p>
            <div className="ss-warning-actions">
              <button className="search-primary" onClick={sortIt}>Sort the array for me</button>
              <button className="search-secondary" onClick={() => setAlgo("Linear Search")}>Use Linear Search instead</button>
            </div>
          </div>
        )}
      </section>

      <section className="search-stats">
        <div className="search-stat"><span>ALGORITHM</span><strong>{algo}</strong></div>
        <div className="search-stat"><span>ARRAY SIZE</span><strong>{array.length}</strong></div>
        <div className="search-stat"><span>COMPARISONS</span><strong>{frame.comparisons}</strong></div>
        <div className="search-stat">
          <span>ACTUAL TIME</span>
          <strong>{runtime ? formatTime(runtime.ns) : "—"}</strong>
          {runtime && <small>avg of {runtime.runs.toLocaleString()} runs</small>}
        </div>
        <div className="search-stat"><span>STATUS</span><strong>{status}</strong></div>
        <div className="search-stat"><span>RESULT</span><strong>{frame.action === "found" ? `Index ${frame.found}` : frame.action === "notfound" ? "Not found" : "…"}</strong></div>
      </section>

      <section className="search-panel">
        <div className="search-panel-heading">
          <div>
            <p className="search-eyebrow">LIVE VIEW</p>
            <h3>Array Visualization</h3>
          </div>
          <span className={`ss-status ss-${frame.action}`}>{status}</span>
        </div>

        <div className="search-array ss-array">
          {array.map((value, index) => {
            const state = cellState(index);
            const t = tags(index);
            return (
              <div className="search-cell-wrap" key={index}>
                <span className="ss-tags">{t.map((x) => <em key={x} className={`ss-tag ss-tag-${x}`}>{x}</em>)}</span>
                <div className={`search-cell ss-cell ${state}`}>{value}</div>
                <span className="search-index">[{index}]</span>
              </div>
            );
          })}
        </div>

        <div className="ss-legend">
          <span><i className="lg-current" /> Checking now</span>
          <span><i className="lg-found" /> Found</span>
          <span><i className="lg-ruled" /> Ruled out</span>
          {(algo === "Binary Search" || algo === "Interpolation Search") && <span><i className="lg-range" /> low / high / {algo === "Binary Search" ? "mid" : "probe"}</span>}
          {algo === "Jump Search" && <span><i className="lg-block" /> Current block</span>}
        </div>

        <div className={`search-message ss-msg ss-msg-${frame.action}`} role="status" aria-live="polite">
          <span className="search-message-dot" />
          {frame.message}
        </div>

        <PlayerControls player={player} speed={speed} onSpeed={setSpeed} disabled={!targetOk} playLabel="Search" />
      </section>

      <section className="search-explanation">
        <p className="search-eyebrow">UNDERSTAND THE ALGORITHM</p>
        <h3>How {algo} works</h3>
        <p>{info.how}</p>
        <div className="ss-complex">
          <span><b>Best:</b> {info.best}</span>
          <span><b>Average:</b> {info.average}</span>
          <span><b>Worst:</b> {info.worst}</span>
          <span><b>Space:</b> {info.space}</span>
          <span><b>Needs sorted array:</b> {info.sorted ? "Yes" : "No"}</span>
        </div>
        <p className="ss-note">{info.note}</p>
      </section>

      <SearchBenchmark />
    </div>
  );
}

function SearchBenchmark() {
  const [size, setSize] = useState(100000);
  const [out, setOut] = useState(null);

  function run() {
    const arr = Array.from({ length: size }, (_, i) => i * 2);
    const worst = arr[arr.length - 1]; // linear search must scan everything
    const rows = Object.entries(plainSearchers).map(([name, fn]) => ({ name, ns: measure(() => fn(arr, worst), 15).ns }));
    setOut({ size, rows });
  }

  const slowest = out ? Math.max(...out.rows.map((r) => r.ns)) : 1;

  return (
    <section className="search-explanation">
      <h3>Benchmark on a large array</h3>
      <p>
        The small array above finishes in nanoseconds for every algorithm. Pick a bigger sorted array to see the real
        gap on your own machine. Each algorithm searches for the last element.
      </p>
      <div className="search-controls" style={{ marginTop: 12 }}>
        <label htmlFor="bench-size">Array size</label>
        <select id="bench-size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {[1000, 100000, 1000000, 5000000].map((n) => (
            <option key={n} value={n}>{n.toLocaleString()} items</option>
          ))}
        </select>
        <button className="search-primary" onClick={run}>Run benchmark</button>
      </div>
      {out && (
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="lab-table">
            <thead><tr><th>Algorithm</th><th>Time</th><th>Relative</th></tr></thead>
            <tbody>
              {out.rows.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{formatTime(r.ns)}</td>
                  <td><div className="lab-bar" style={{ width: `${Math.max(2, (r.ns / slowest) * 100)}%` }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

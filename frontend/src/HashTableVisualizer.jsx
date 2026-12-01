import { useMemo, useState } from "react";
import { formatTime, measure } from "./timing";
import "./Extras.css";

const mod = (key, m) => ((key % m) + m) % m;

// Chained hash table state: { buckets: number, table: [[{key,value}]] }
function emptyTable(buckets) {
  return { buckets, table: Array.from({ length: buckets }, () => []) };
}

function putKey(t, key, value) {
  const table = t.table.map((c) => c.map((e) => ({ ...e })));
  const idx = mod(key, t.buckets);
  const hit = table[idx].find((e) => e.key === key);
  if (hit) hit.value = value;
  else table[idx].unshift({ key, value });
  return { buckets: t.buckets, table, idx, updated: Boolean(hit) };
}

function rehashTable(t) {
  const buckets = t.buckets * 2 + 1;
  const table = Array.from({ length: buckets }, () => []);
  for (const chain of t.table) for (const e of chain) table[mod(e.key, buckets)].unshift({ ...e });
  return { buckets, table };
}

const count = (t) => t.table.reduce((s, c) => s + c.length, 0);

function build(pairs, buckets, autoRehash) {
  let t = emptyTable(buckets);
  for (const [k, v] of pairs) {
    t = putKey(t, k, v);
    if (autoRehash && count(t) / t.buckets > 0.75) t = rehashTable(t);
  }
  return t;
}

const START = [[5, 1], [16, 2], [27, 3], [8, 4], [19, 5]];

export default function HashTableVisualizer() {
  const [autoRehash, setAutoRehash] = useState(true);
  const [t, setT] = useState(() => build(START, 7, true));
  const [keyText, setKeyText] = useState("");
  const [valueText, setValueText] = useState("");
  const [lit, setLit] = useState({ bucket: -1, key: null, mode: "" });
  const [note, setNote] = useState("Keys 5, 16 and 27 all land in bucket 5 when there are 11 buckets. Try inserting keys that collide.");
  const [lastOp, setLastOp] = useState(null);

  const size = count(t);
  const load = size / t.buckets;
  const longest = Math.max(0, ...t.table.map((c) => c.length));
  const nonEmpty = t.table.filter((c) => c.length > 0).length;

  const k = Number(keyText);
  const keyOk = keyText.trim() !== "" && Number.isSafeInteger(k);
  const v = valueText.trim() === "" ? k : Number(valueText);

  function put() {
    if (!keyOk) return setNote("Enter a whole number as the key.");
    if (!Number.isSafeInteger(v)) return setNote("The value must be a whole number (or leave it empty to reuse the key).");
    if (size >= 60) return setNote("The picture is limited to 60 entries.");
    let next = putKey(t, k, v);
    const idx = next.idx;
    const collided = !next.updated && next.table[idx].length > 1;
    let msg = `hash(${k}) = ${k} mod ${t.buckets} = ${idx}. ${next.updated ? `Key ${k} already existed, so its value was updated.` : collided ? `Bucket ${idx} was occupied: a COLLISION. The new entry joins the chain.` : `Bucket ${idx} was empty. Stored.`}`;
    if (autoRehash && count(next) / next.buckets > 0.75) {
      const before = next.buckets;
      next = rehashTable(next);
      msg += ` Load factor passed 0.75, so the table grew from ${before} to ${next.buckets} buckets and every key was rehashed.`;
    }
    setT({ buckets: next.buckets, table: next.table });
    setLit({ bucket: idx, key: k, mode: collided ? "collide" : "ok" });
    setLastOp({ name: "Put", ns: measure(() => putKey(t, k, v), 5).ns });
    setNote(msg);
    setKeyText(""); setValueText("");
  }

  function get() {
    if (!keyOk) return setNote("Enter the key to look up.");
    const idx = mod(k, t.buckets);
    const chain = t.table[idx];
    const pos = chain.findIndex((e) => e.key === k);
    setLit({ bucket: idx, key: pos >= 0 ? k : null, mode: pos >= 0 ? "ok" : "miss" });
    setLastOp({ name: "Get", ns: measure(() => t.table[idx].find((e) => e.key === k), 5).ns });
    setNote(pos >= 0
      ? `hash(${k}) = ${idx}. Walked ${pos + 1} node${pos ? "s" : ""} in the chain and found value ${chain[pos].value}.`
      : `hash(${k}) = ${idx}. Searched all ${chain.length} node${chain.length === 1 ? "" : "s"} in that chain: key ${k} is not in the table.`);
  }

  function del() {
    if (!keyOk) return setNote("Enter the key to delete.");
    const idx = mod(k, t.buckets);
    if (!t.table[idx].some((e) => e.key === k)) {
      setLit({ bucket: idx, key: null, mode: "miss" });
      return setNote(`Key ${k} is not in bucket ${idx}.`);
    }
    const table = t.table.map((c, i) => (i === idx ? c.filter((e) => e.key !== k) : c));
    setT({ buckets: t.buckets, table });
    setLit({ bucket: idx, key: null, mode: "ok" });
    setLastOp({ name: "Delete", ns: measure(() => t.table[idx].filter((e) => e.key !== k), 5).ns });
    setNote(`Removed key ${k} from bucket ${idx}.`);
    setKeyText("");
  }

  function fill(n) {
    const pairs = Array.from({ length: n }, (_, i) => [Math.floor(Math.random() * 200) + 1, i + 1]);
    const seen = new Set();
    const unique = pairs.filter(([key]) => (seen.has(key) ? false : (seen.add(key), true)));
    setT(build(unique, 5, autoRehash));
    setLit({ bucket: -1, key: null, mode: "" });
    setNote(`Inserted ${unique.length} random keys into a fresh 5-bucket table (auto-rehash ${autoRehash ? "ON" : "OFF"}).`);
  }

  const bars = useMemo(() => t.table.map((c) => c.length), [t]);

  return (
    <div className="x-page">
      <section className="x-stats">
        <div className="x-stat"><span>Entries</span><strong>{size}</strong></div>
        <div className="x-stat"><span>Buckets</span><strong>{t.buckets}</strong></div>
        <div className="x-stat"><span>Load factor</span><strong>{load.toFixed(2)}</strong><small>entries ÷ buckets</small></div>
        <div className="x-stat"><span>Longest chain</span><strong>{longest}</strong><small>{nonEmpty} bucket{nonEmpty === 1 ? "" : "s"} in use</small></div>
        <div className="x-stat"><span>Last operation</span><strong>{lastOp ? lastOp.name : "—"}</strong><small>{lastOp ? `${formatTime(lastOp.ns)} measured` : ""}</small></div>
      </section>

      <section className="x-card">
        <div className="x-heading">
          <div>
            <h3>Hash Table (separate chaining)</h3>
            <p className="x-sub">hash(key) = key mod (number of buckets). Keys that land in the same bucket are linked together in a chain.</p>
          </div>
          <div className="seg">
            <button className={autoRehash ? "on" : ""} onClick={() => setAutoRehash(true)}>Auto-rehash ON</button>
            <button className={!autoRehash ? "on" : ""} onClick={() => setAutoRehash(false)}>OFF</button>
          </div>
        </div>

        <div className="x-stage ht-stage">
          {t.table.map((chain, i) => (
            <div key={i} className={`ht-row ${lit.bucket === i ? `lit-${lit.mode}` : ""}`}>
              <div className="ht-index">{i}</div>
              <div className="ht-chain">
                {chain.length === 0 && <span className="ht-null">NULL</span>}
                {chain.map((e, j) => (
                  <span key={e.key} className="ht-link">
                    <span className={`ht-node ${lit.key === e.key ? "hit" : ""}`}>
                      <b>{e.key}</b><i>{e.value}</i>
                    </span>
                    {j < chain.length - 1 ? <span className="ht-arrow">→</span> : <span className="ht-arrow dim">→ NULL</span>}
                  </span>
                ))}
              </div>
              <div className="ht-bar" style={{ width: `${Math.min(100, bars[i] * 14)}px` }} />
            </div>
          ))}
        </div>
        <p className="x-sub" style={{ marginTop: 8 }}>Each node shows <b>key</b> and its <i>value</i>. Long chains slow searching down, which is why the table grows when the load factor passes 0.75.</p>

        <div className="x-msg" role="status" aria-live="polite">{note}</div>

        <div className="x-row">
          <input type="number" placeholder="Key" value={keyText} onChange={(e) => setKeyText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && put()} />
          <input type="number" placeholder="Value (optional)" value={valueText} onChange={(e) => setValueText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && put()} />
          <button className="x-btn primary" onClick={put}>Put</button>
          <button className="x-btn" onClick={get}>Get</button>
          <button className="x-btn" onClick={del}>Delete</button>
        </div>
        <div className="x-row">
          <span className="x-chip-label">Quick fill:</span>
          <button className="x-btn" onClick={() => fill(12)}>12 random keys</button>
          <button className="x-btn" onClick={() => fill(30)}>30 random keys</button>
          <button className="x-btn" onClick={() => { setT(build(START, 7, autoRehash)); setNote("Reset."); setLit({ bucket: -1, key: null, mode: "" }); }}>Reset</button>
          <button className="x-btn" onClick={() => { setT(emptyTable(7)); setNote("Table cleared."); setLit({ bucket: -1, key: null, mode: "" }); }}>Clear</button>
        </div>
      </section>

      <section className="x-card">
        <h3>Hash table facts</h3>
        <div className="lab-scroll">
          <table className="lab-table">
            <thead><tr><th>Operation</th><th>Average</th><th>Worst</th></tr></thead>
            <tbody>
              <tr><td>Put</td><td>O(1)</td><td>O(n) if every key collides</td></tr>
              <tr><td>Get</td><td>O(1 + load factor)</td><td>O(n)</td></tr>
              <tr><td>Delete</td><td>O(1 + load factor)</td><td>O(n)</td></tr>
              <tr><td>Rehash (grow)</td><td>O(n), but rare</td><td>O(n)</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

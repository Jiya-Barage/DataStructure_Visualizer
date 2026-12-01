import { useMemo, useState } from "react";
import { GRAPH_ALGOS, buildAdj, kruskalPlain, primPlain } from "./graphAlgos";
import { usePlayer } from "./usePlayer";
import PlayerControls from "./PlayerControls";
import { formatTime, measure } from "./timing";
import "./Extras.css";

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A connected graph: random spanning tree plus a few extra edges.
function randomEdges(n, seed) {
  const rand = rng(seed);
  const edges = [];
  const key = new Set();
  const add = (a, b) => {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a === b || key.has(k)) return;
    key.add(k);
    edges.push({ a, b, w: 1 + Math.floor(rand() * 9) });
  };
  for (let i = 1; i < n; i++) add(i, Math.floor(rand() * i));
  const extra = Math.max(2, Math.floor(n * 0.7));
  for (let i = 0; i < extra * 4 && edges.length < n - 1 + extra; i++) {
    add(Math.floor(rand() * n), Math.floor(rand() * n));
  }
  return edges;
}

const COMP_COLORS = ["#e8590c", "#2f9e44", "#1c7ed6", "#ae3ec9", "#f08c00", "#0c8599", "#d6336c", "#5c940d", "#7048e8", "#e64980", "#099268", "#c92a2a", "#3b5bdb", "#868e96"];
const ALGOS = Object.keys(GRAPH_ALGOS);

export default function GraphVisualizer() {
  const [n, setN] = useState(7);
  const [seed, setSeed] = useState(7);
  const [zoom, setZoom] = useState(100);
  const [edges, setEdges] = useState(() => randomEdges(7, 7));
  const [algo, setAlgo] = useState("Prim (MST)");
  const [start, setStart] = useState(0);
  const [speed, setSpeed] = useState(4);
  const [notice, setNotice] = useState("");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const [weight, setWeight] = useState(3);

  const spec = GRAPH_ALGOS[algo];
  const startVertex = Math.min(start, n - 1);
  const frames = useMemo(() => spec.build(n, edges, startVertex), [spec, n, edges, startVertex]);
  const resetKey = `${algo}|${n}|${startVertex}|${JSON.stringify(edges)}`;
  const player = usePlayer(frames.length, speed, resetKey);
  const frame = frames[player.index];
  const finished = player.done;
  const isMST = algo.includes("MST");

  const timing = useMemo(() => {
    const adj = buildAdj(n, edges);
    if (algo === "Prim (MST)") return measure(() => primPlain(n, adj, startVertex), 8);
    if (algo === "Kruskal (MST)") return measure(() => kruskalPlain(n, edges), 8);
    return null;
  }, [algo, n, edges, startVertex]);

  const compare = useMemo(() => {
    if (!isMST) return null;
    const adj = buildAdj(n, edges);
    return {
      prim: { w: primPlain(n, adj, 0), t: measure(() => primPlain(n, adj, 0), 6).ns },
      kruskal: { w: kruskalPlain(n, edges), t: measure(() => kruskalPlain(n, edges), 6).ns },
    };
  }, [isMST, n, edges]);

  function regenerate(nextN = n, nextSeed = seed + 1) {
    setSeed(nextSeed);
    setEdges(randomEdges(nextN, nextSeed));
    setStart(0);
    setFrom(0);
    setTo(Math.min(1, nextN - 1));
    setNotice("New graph generated.");
  }

  function changeSize(value) {
    setN(value);
    regenerate(value, seed);
  }

  function addEdge() {
    const a = Number(from), b = Number(to), w = Number(weight);
    if (a === b) return setNotice("Choose two different vertices.");
    if (edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) {
      return setNotice("That edge already exists.");
    }
    if (!Number.isInteger(w) || w < 1) return setNotice("Weight must be a positive whole number.");
    setEdges([...edges, { a, b, w }]);
    setNotice(`Added edge ${a} — ${b} (weight ${w}).`);
  }

  function setEdgeWeight(id, value) {
    const w = Math.max(1, Math.floor(Number(value) || 1));
    setEdges(edges.map((e, i) => (i === id ? { ...e, w } : e)));
  }

  const R = 230;
  const cx = 300, cy = 270;
  const pos = (i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  };
  const nodeR = Math.max(16, 26 - n);
  const vertexOptions = Array.from({ length: n }, (_, i) => i);
  const V = n, E = edges.length;

  const edgeClass = (id) => {
    if (frame.considering === id) return "considering";
    if (frame.tree.includes(id)) return isMST ? "mst" : "path";
    if (frame.rejected.includes(id)) return "rejected";
    return "";
  };

  const nodeClass = (i) => {
    const parts = [];
    if (i === frame.current) parts.push("now");
    else if (frame.visited.includes(i)) parts.push("seen");
    if (algo !== "Kruskal (MST)" && i === startVertex && frame.visited.length === 0) parts.push("start");
    return parts.join(" ");
  };

  const treeWeight = frame.total ?? 0;
  const treeEdges = frame.tree.map((id) => edges[id]);

  return (
    <div className="x-page">
      <section className="x-stats">
        <div className="x-stat"><span>Vertices</span><strong>{V}</strong></div>
        <div className="x-stat"><span>Edges</span><strong>{E}</strong></div>
        <div className="x-stat"><span>{isMST ? "Tree edges" : "Visited"}</span><strong>{isMST ? frame.tree.length : frame.visited.length}</strong>{isMST && <small>needs {V - 1} for a spanning tree</small>}</div>
        {isMST ? (
          <div className="x-stat"><span>Tree weight</span><strong>{treeWeight}</strong></div>
        ) : (
          <div className="x-stat"><span>Tree edges</span><strong>{frame.tree.length}</strong></div>
        )}
        <div className="x-stat">
          <span>Actual run time</span>
          <strong>{timing ? formatTime(timing.ns) : "—"}</strong>
          {timing && <small>avg of {timing.runs.toLocaleString()} runs</small>}
        </div>
      </section>

      <section className="x-card">
        <div className="x-heading">
          <div>
            <h3>Graph Explorer</h3>
            <p className="x-sub">{spec.blurb}</p>
          </div>
          <span className="x-pill">{spec.complexity}</span>
        </div>

        <div className="gv-pick">
          <label>
            <span className="quiz-label">Algorithm</span>
            <select className="quiz-select" value={algo} onChange={(e) => setAlgo(e.target.value)} aria-label="Algorithm">
              {ALGOS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          {spec.needsStart && (
            <label>
              <span className="quiz-label">Start vertex</span>
              <select className="quiz-select" value={startVertex} onChange={(e) => setStart(Number(e.target.value))} aria-label="Start vertex">
                {vertexOptions.map((i) => <option key={i} value={i}>Vertex {i}</option>)}
              </select>
            </label>
          )}
          <div className="x-row" style={{ margin: 0 }}>
            <button className="x-btn" onClick={() => regenerate()}>New random graph</button>
          </div>
        </div>

        <div className="x-sliders">
          <label>
            <span>Number of vertices <b>{n}</b></span>
            <input type="range" min="3" max="14" value={n} onChange={(e) => changeSize(Number(e.target.value))} />
          </label>
          <label>
            <span>Graph size (zoom) <b>{zoom}%</b></span>
            <input type="range" min="60" max="160" step="10" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          </label>
        </div>

        <div className="x-stage graph-stage">
          <svg viewBox="0 0 600 540" style={{ width: `${zoom * 6.4}px`, maxWidth: "none", margin: "0 auto", display: "block" }}>
            {edges.map((e, i) => {
              const p = pos(e.a), q = pos(e.b);
              return (
                <g key={i}>
                  <line className={`graph-edge ${edgeClass(i)}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
                  <g transform={`translate(${(p.x + q.x) / 2}, ${(p.y + q.y) / 2})`}>
                    <rect className="graph-wbox" x="-11" y="-9" width="22" height="18" rx="5" />
                    <text className="graph-weight" textAnchor="middle" dominantBaseline="central">{e.w}</text>
                  </g>
                </g>
              );
            })}
            {vertexOptions.map((i) => {
              const p = pos(i);
              const compColor = frame.comp ? COMP_COLORS[frame.comp[i] % COMP_COLORS.length] : null;
              return (
                <g key={i} className={`graph-node ${nodeClass(i)}`}>
                  <circle cx={p.x} cy={p.y} r={nodeR} style={compColor ? { fill: compColor, stroke: compColor } : undefined} />
                  <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" style={compColor ? { fill: "#fff" } : undefined}>{i}</text>
                  {frame.dist && (
                    <text className="graph-dist" x={p.x} y={p.y - nodeR - 7} textAnchor="middle">
                      {Number.isFinite(frame.dist[i]) ? `d=${frame.dist[i]}` : "∞"}
                    </text>
                  )}
                  {frame.keys && !frame.keys[i].done && (
                    <text className="graph-dist" x={p.x} y={p.y - nodeR - 7} textAnchor="middle">
                      {Number.isFinite(frame.keys[i].key) ? `key=${frame.keys[i].key}` : "key=∞"}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="gv-legend">
          {isMST ? (
            <>
              <span><i className="lg-mst" /> In the spanning tree</span>
              <span><i className="lg-consider" /> Being examined</span>
              {algo === "Kruskal (MST)" && <span><i className="lg-reject" /> Rejected (would form a cycle)</span>}
              {algo === "Kruskal (MST)" && <span><i className="lg-comp" /> Node colour = connected component</span>}
            </>
          ) : (
            <>
              <span><i className="lg-mst" /> Tree edge</span>
              <span><i className="lg-consider" /> Being examined</span>
              <span><i className="lg-now" /> Current vertex</span>
            </>
          )}
        </div>

        <div className="x-msg" role="status" aria-live="polite">
          {frame.message || "Press Play to watch the algorithm, or Step to move one action at a time."}
        </div>

        <PlayerControls player={player} speed={speed} onSpeed={setSpeed} />

        {frame.frontier && (
          <div className="x-chips">
            <span className="x-chip-label">{frame.frontierLabel}</span>
            {frame.frontier.length === 0 && <span className="x-chip">empty</span>}
            {frame.frontier.map((v, i) => <span key={`${v}-${i}`} className="x-chip on">{v}</span>)}
          </div>
        )}
        {frame.visited.length > 0 && !isMST && (
          <div className="x-chips">
            <span className="x-chip-label">Visit order</span>
            {frame.visited.map((v, i) => <span key={i} className="x-chip on">{v}</span>)}
          </div>
        )}

        <div className="x-row">
          <select value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Edge from">
            {vertexOptions.map((i) => <option key={i} value={i}>From {i}</option>)}
          </select>
          <select value={to} onChange={(e) => setTo(e.target.value)} aria-label="Edge to">
            {vertexOptions.map((i) => <option key={i} value={i}>To {i}</option>)}
          </select>
          <input type="number" min="1" value={weight} onChange={(e) => setWeight(e.target.value)} aria-label="Weight" style={{ minWidth: 80, width: 90 }} />
          <button className="x-btn" onClick={addEdge}>Add edge</button>
          {notice && <span className="x-sub" style={{ margin: 0 }}>{notice}</span>}
        </div>
      </section>

      {algo === "Kruskal (MST)" && (
        <section className="x-card">
          <h3>Edges sorted by weight</h3>
          <p className="x-sub">Kruskal walks this list from left to right. Green edges are accepted, red ones would have closed a cycle.</p>
          <div className="kr-list">
            {frame.order.map((id, i) => {
              const e = edges[id];
              const state = frame.tree.includes(id) ? "ok" : frame.rejected.includes(id) ? "no" : i === frame.cursor ? "now" : "";
              return (
                <div key={id} className={`kr-edge ${state}`}>
                  <b>{e.a}–{e.b}</b>
                  <span>w = {e.w}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {algo === "Prim (MST)" && frame.keys && (
        <section className="x-card">
          <h3>Key table</h3>
          <p className="x-sub">key[v] is the cheapest edge connecting v to the growing tree. Prim always takes the smallest key outside the tree.</p>
          <div className="lab-scroll">
            <table className="lab-table">
              <thead><tr><th>Vertex</th><th>Key</th><th>In tree?</th></tr></thead>
              <tbody>
                {frame.keys.map((k, i) => (
                  <tr key={i} className={k.done ? "best" : ""}><td>{i}</td><td>{Number.isFinite(k.key) ? k.key : "∞"}</td><td>{k.done ? "yes" : "no"}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isMST && finished && (
        <section className="x-card">
          <h3>Result</h3>
          <p className="x-sub">
            Spanning tree edges: {treeEdges.map((e) => `${e.a}–${e.b} (${e.w})`).join(", ") || "none"}. Total weight <b>{treeWeight}</b>.
          </p>
          {compare && (
            <>
              <h3 style={{ marginTop: 14 }}>Prim vs Kruskal on this graph</h3>
              <div className="lab-scroll">
                <table className="lab-table">
                  <thead><tr><th>Algorithm</th><th>MST weight</th><th>Measured time</th><th>Good when…</th></tr></thead>
                  <tbody>
                    <tr><td>Prim</td><td>{compare.prim.w}</td><td>{formatTime(compare.prim.t)}</td><td>the graph is dense (many edges)</td></tr>
                    <tr><td>Kruskal</td><td>{compare.kruskal.w}</td><td>{formatTime(compare.kruskal.t)}</td><td>the graph is sparse (few edges)</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="x-sub" style={{ marginTop: 10 }}>
                Different edges can be chosen when weights tie, but the total weight of a minimum spanning tree is always the same.
              </p>
            </>
          )}
        </section>
      )}

      {algo === "Dijkstra" && finished && frame.dist && (
        <section className="x-card">
          <h3>Shortest distances from {startVertex}</h3>
          <div className="lab-scroll">
            <table className="lab-table">
              <thead><tr><th>Vertex</th><th>Distance</th></tr></thead>
              <tbody>
                {frame.dist.map((d, i) => (
                  <tr key={i}><td>{i}</td><td>{Number.isFinite(d) ? d : "unreachable"}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="x-card">
        <h3>Edge weights</h3>
        <p className="x-sub">Change any weight and the algorithm re-plans instantly. Try making one edge very cheap and watch how the spanning tree reacts.</p>
        <div className="we-grid">
          {edges.map((e, i) => (
            <label key={i} className="we-item">
              <span>{e.a} – {e.b}</span>
              <input type="number" min="1" value={e.w} onChange={(ev) => setEdgeWeight(i, ev.target.value)} aria-label={`Weight of edge ${e.a} to ${e.b}`} />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from "react";
import { usePlayer } from "./usePlayer";
import PlayerControls from "./PlayerControls";
import { formatTime, measure } from "./timing";
import "./Extras.css";

const node = (key) => ({ key, left: null, right: null });
const clone = (n) => (n ? { key: n.key, left: clone(n.left), right: clone(n.right) } : null);
const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
const balance = (n) => (n ? height(n.left) - height(n.right) : 0);
const countNodes = (n) => (n ? 1 + countNodes(n.left) + countNodes(n.right) : 0);
const has = (n, key) => { while (n) { if (key === n.key) return true; n = key < n.key ? n.left : n.right; } return false; };
const inorder = (n, out = []) => (n && (inorder(n.left, out), out.push(n.key), inorder(n.right, out)), out);

function rotateRight(z) { const y = z.left; z.left = y.right; y.right = z; return y; }
function rotateLeft(z) { const y = z.right; z.right = y.left; y.left = z; return y; }

// Walk from the root to `key`, returning the nodes on the way (used to find a node's parent).
function pathTo(root, key) {
  const path = [];
  let n = root;
  while (n) { path.push(n); if (key === n.key) break; n = key < n.key ? n.left : n.right; }
  return path;
}

/* Insert or delete with an animation frame for every interesting moment. */
function runOp(rootIn, op, key, balanced) {
  const holder = { root: clone(rootIn) };
  const frames = [];
  const snap = (hi, bad, message) => frames.push({ root: clone(holder.root), hi, bad, message });

  const swapChild = (parent, oldNode, newNode) => {
    if (!parent) holder.root = newNode;
    else if (parent.left === oldNode) parent.left = newNode;
    else parent.right = newNode;
  };

  // Fix node z (already known to be unbalanced) and record every rotation.
  function fix(z, parent) {
    const b = balance(z);
    snap([], [z.key], `Node ${z.key} has balance factor ${b > 0 ? "+" : ""}${b}. The height difference between its two sides is ${Math.abs(b)}, which breaks the AVL rule (−1, 0 or +1).`);
    if (b > 1) {
      if (balance(z.left) >= 0) {
        const y = z.left;
        swapChild(parent, z, rotateRight(z));
        snap([y.key], [], `Left-Left case: the left side is too heavy. Rotate RIGHT around ${z.key}; ${y.key} becomes the subtree root.`);
      } else {
        const child = z.left;
        z.left = rotateLeft(child);
        snap([z.left.key], [z.key], `Left-Right case: the heavy part is the left child's RIGHT side. First rotate LEFT around ${child.key}.`);
        const y = z.left;
        swapChild(parent, z, rotateRight(z));
        snap([y.key], [], `Then rotate RIGHT around ${z.key}. ${y.key} becomes the subtree root.`);
      }
    } else {
      if (balance(z.right) <= 0) {
        const y = z.right;
        swapChild(parent, z, rotateLeft(z));
        snap([y.key], [], `Right-Right case: the right side is too heavy. Rotate LEFT around ${z.key}; ${y.key} becomes the subtree root.`);
      } else {
        const child = z.right;
        z.right = rotateRight(child);
        snap([z.right.key], [z.key], `Right-Left case: the heavy part is the right child's LEFT side. First rotate RIGHT around ${child.key}.`);
        const y = z.right;
        swapChild(parent, z, rotateLeft(z));
        snap([y.key], [], `Then rotate LEFT around ${z.key}. ${y.key} becomes the subtree root.`);
      }
    }
  }

  // Check each node from the bottom of `keys` up to the root.
  function rebalanceUp(keys) {
    let fixed = 0;
    for (let i = keys.length - 1; i >= 0; i--) {
      const path = pathTo(holder.root, keys[i]);
      const z = path[path.length - 1];
      if (!z || z.key !== keys[i]) continue;
      if (Math.abs(balance(z)) > 1) {
        if (balanced) { fix(z, path[path.length - 2] || null); fixed++; }
      }
    }
    return fixed;
  }

  if (op === "insert") {
    if (!holder.root) {
      holder.root = node(key);
      snap([key], [], `The tree was empty, so ${key} becomes the root.`);
    } else {
      const keys = [];
      let cur = holder.root;
      for (;;) {
        keys.push(cur.key);
        if (key < cur.key) { if (!cur.left) { cur.left = node(key); break; } cur = cur.left; }
        else { if (!cur.right) { cur.right = node(key); break; } cur = cur.right; }
      }
      snap([key], [], `Inserted ${key} as a leaf, exactly like in a normal BST (path: ${keys.join(" → ")}).`);
      if (balanced) {
        const fixed = rebalanceUp(keys);
        if (fixed === 0) snap([], [], "Every node on the path still has balance factor −1, 0 or +1. No rotation needed.");
      } else {
        snap([], [], "Auto-balance is OFF, so this is a plain BST and nothing is rotated.");
      }
    }
  } else {
    // delete
    const keys = [];
    let cur = holder.root;
    let parent = null;
    while (cur && cur.key !== key) { keys.push(cur.key); parent = cur; cur = key < cur.key ? cur.left : cur.right; }
    if (!cur) { snap([], [], `${key} is not in the tree.`); return { frames, result: holder.root }; }
    if (!cur.left || !cur.right) {
      const child = cur.left || cur.right;
      swapChild(parent, cur, child);
      snap([], [], `Removed ${key} (${child ? "it had one child, which takes its place" : "a leaf"}).`);
    } else {
      const slot = keys.length;
      keys.push(null);                       // placeholder: this node's key is replaced below
      let sp = cur, s = cur.right;
      while (s.left) { keys.push(s.key); sp = s; s = s.left; }
      const succ = s.key;
      keys[slot] = succ;
      cur.key = succ;
      if (sp === cur) sp.right = s.right; else sp.left = s.right;
      snap([succ], [], `${key} has two children. Replace it with its inorder successor ${succ}, then remove the successor's old node.`);
    }
    if (balanced) {
      const fixed = rebalanceUp(keys);
      if (fixed === 0) snap([], [], "All balance factors are still within −1..+1. No rotation needed.");
    }
  }

  snap([], [], `Done. The tree has ${countNodes(holder.root)} node${countNodes(holder.root) === 1 ? "" : "s"} and height ${height(holder.root)}.`);
  return { frames, result: holder.root };
}

function layout(root) {
  const nodes = [];
  const edges = [];
  let counter = 0;
  (function walk(n, depth) {
    if (!n) return null;
    const l = walk(n.left, depth + 1);
    const me = { key: n.key, x: counter++, y: depth, bf: balance(n) };
    const r = walk(n.right, depth + 1);
    nodes.push(me);
    if (l) edges.push([me, l]);
    if (r) edges.push([me, r]);
    return me;
  })(root, 0);
  return { nodes, edges, width: counter };
}

const SAMPLE = [30, 20, 40];
const build = (keys, balanced = true) => keys.reduce((r, k) => runOp(r, "insert", k, balanced).result, null);

export default function AVLVisualizer() {
  const [balanced, setBalanced] = useState(true);
  const [root, setRoot] = useState(() => build(SAMPLE));
  const [anim, setAnim] = useState(null);
  const [animId, setAnimId] = useState(0);
  const [speed, setSpeed] = useState(3);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("Insert 10, 5 and 2 in a row and watch a rotation fix the lopsided tree.");
  const [lastOp, setLastOp] = useState(null);

  const frames = useMemo(() => (anim ? anim.frames : [{ root, hi: [], bad: [], message: note }]), [anim, root, note]);
  const player = usePlayer(frames.length, speed, `${animId}`);
  const frame = frames[player.index];
  const shownRoot = anim ? frame.root : root;
  const { nodes, edges, width } = layout(shownRoot);
  const h = height(shownRoot);

  const GAP = 56, LEVEL = 72;
  const W = Math.max(width, 1) * GAP + 40;
  const H = Math.max(h, 1) * LEVEL + 30;
  const px = (n) => n.x * GAP + 40;
  const py = (n) => n.y * LEVEL + 36;

  function begin(op, key) {
    const result = runOp(root, op, key, balanced);
    setRoot(result.result);
    setAnim(result);
    setAnimId((i) => i + 1);
    setLastOp({ name: op === "insert" ? "Insert" : "Delete", ns: measure(() => runOp(root, op, key, balanced), 5).ns });
  }

  const num = Number(value);
  const valid = value.trim() !== "" && Number.isSafeInteger(num);

  function doInsert() {
    if (!valid) return setNote("Enter a whole number.");
    if (has(root, num)) return setNote(`${num} is already in the tree (keys are unique).`);
    if (countNodes(root) >= 40) return setNote("The picture is limited to 40 nodes.");
    begin("insert", num);
    setValue("");
  }
  function doDelete() {
    if (!valid) return setNote("Enter a whole number.");
    if (!has(root, num)) return setNote(`${num} is not in the tree.`);
    begin("delete", num);
    setValue("");
  }
  function replaceTree(tree, message) {
    setAnim(null);
    setAnimId((i) => i + 1);
    setRoot(tree);
    setNote(message);
  }
  function loadSorted(count) {
    const keys = Array.from({ length: count }, (_, i) => i + 1);
    replaceTree(build(keys, balanced), `Inserted ${keys.join(", ")} in sorted order with auto-balance ${balanced ? "ON" : "OFF"}. Height: ${height(build(keys, balanced))}.`);
  }

  const badKeys = anim ? frame.bad : [];
  const hiKeys = anim ? frame.hi : [];
  const allBalanced = nodes.every((n) => Math.abs(n.bf) <= 1);

  return (
    <div className="x-page">
      <section className="x-stats">
        <div className="x-stat"><span>Mode</span><strong>{balanced ? "AVL" : "Plain BST"}</strong></div>
        <div className="x-stat"><span>Nodes</span><strong>{nodes.length}</strong></div>
        <div className="x-stat"><span>Height</span><strong>{h}</strong><small>perfect tree would be {nodes.length ? Math.ceil(Math.log2(nodes.length + 1)) : 0}</small></div>
        <div className="x-stat"><span>Balanced?</span><strong>{allBalanced ? "Yes" : "No"}</strong></div>
        <div className="x-stat"><span>Last operation</span><strong>{lastOp ? lastOp.name : "—"}</strong><small>{lastOp ? `${formatTime(lastOp.ns)} measured` : ""}</small></div>
      </section>

      <section className="x-card">
        <div className="x-heading">
          <div>
            <h3>AVL Tree</h3>
            <p className="x-sub">A BST that rotates itself so the two sides of every node differ in height by at most 1. Each node shows its balance factor (left height − right height).</p>
          </div>
          <div className="seg">
            <button className={balanced ? "on" : ""} onClick={() => { setBalanced(true); replaceTree(build(inorder(root), true), "Rebuilt the same keys as an AVL tree."); }}>AVL (self-balancing)</button>
            <button className={!balanced ? "on" : ""} onClick={() => { setBalanced(false); replaceTree(build(inorder(root), false), "Rebuilt the same keys as a plain BST. No rotations."); }}>Plain BST</button>
          </div>
        </div>

        <div className="x-stage">
          {nodes.length === 0 ? (
            <p>The tree is empty.</p>
          ) : (
            <svg className="tree-svg" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 900) }}>
              {edges.map(([a, b]) => (
                <line key={`${a.key}-${b.key}`} className="tree-edge" x1={px(a)} y1={py(a)} x2={px(b)} y2={py(b)} />
              ))}
              {nodes.map((n) => {
                const bad = badKeys.includes(n.key) || Math.abs(n.bf) > 1;
                return (
                  <g key={n.key} className={`tree-node ${hiKeys.includes(n.key) ? "hit" : ""} ${bad ? "bad" : ""}`}>
                    <circle cx={px(n)} cy={py(n)} r="20" />
                    <text x={px(n)} y={py(n)}>{n.key}</text>
                    <text className="tree-idx" x={px(n)} y={py(n) + 34}>bf {n.bf > 0 ? "+" : ""}{n.bf}</text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        <div className="x-msg" role="status" aria-live="polite">{anim ? frame.message : note}</div>

        <div className="x-row">
          <input type="number" placeholder="Value" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doInsert()} />
          <button className="x-btn primary" onClick={doInsert}>Insert</button>
          <button className="x-btn" onClick={doDelete}>Delete</button>
          <button className="x-btn" onClick={() => replaceTree(build(SAMPLE, balanced), "Tree reset.")}>Reset</button>
          <button className="x-btn" onClick={() => replaceTree(null, "Tree cleared.")}>Clear</button>
        </div>
        <div className="x-row">
          <span className="x-chip-label">Try the worst case:</span>
          <button className="x-btn" onClick={() => loadSorted(7)}>Insert 1…7 in order</button>
          <button className="x-btn" onClick={() => loadSorted(15)}>Insert 1…15 in order</button>
        </div>

        {anim && <PlayerControls player={player} speed={speed} onSpeed={setSpeed} />}
      </section>

      <section className="x-card">
        <h3>The four rotation cases</h3>
        <div className="lab-scroll">
          <table className="lab-table">
            <thead><tr><th>Case</th><th>Cause</th><th>Fix</th></tr></thead>
            <tbody>
              <tr><td>Left-Left</td><td>Inserted into the left child's left side</td><td>One right rotation</td></tr>
              <tr><td>Right-Right</td><td>Inserted into the right child's right side</td><td>One left rotation</td></tr>
              <tr><td>Left-Right</td><td>Inserted into the left child's right side</td><td>Left rotation on the child, then right rotation</td></tr>
              <tr><td>Right-Left</td><td>Inserted into the right child's left side</td><td>Right rotation on the child, then left rotation</td></tr>
            </tbody>
          </table>
        </div>
        <p className="x-sub" style={{ marginTop: 10 }}>
          Search, insert and delete are all O(log n) in an AVL tree. In a plain BST, sorted input turns the tree into a chain and every operation becomes O(n).
        </p>
      </section>
    </div>
  );
}

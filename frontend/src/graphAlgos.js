// Step-by-step builders for the graph visualizer, plus plain versions for honest timing.
// Graph shape: n vertices, edges = [{ a, b, w }], undirected.

export function buildAdj(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  edges.forEach(({ a, b, w }, id) => {
    adj[a].push({ to: b, w, id });
    adj[b].push({ to: a, w, id });
  });
  adj.forEach((list) => list.sort((x, y) => x.to - y.to || x.id - y.id));
  return adj;
}

function emptyFrame(extra = {}) {
  return {
    visited: [],
    current: null,
    tree: [],
    rejected: [],
    considering: null,
    comp: null,
    dist: null,
    keys: null,
    frontier: null,
    frontierLabel: "",
    total: null,
    cursor: null,
    message: "",
    ...extra,
  };
}

/* ---------------- BFS / DFS ---------------- */

export function bfsFrames(n, edges, start) {
  const adj = buildAdj(n, edges);
  const frames = [];
  const seen = new Set([start]);
  const visited = [];
  const tree = [];
  let queue = [start];
  const push = (current, considering, message) =>
    frames.push(emptyFrame({
      visited: [...visited], current, tree: [...tree], considering,
      frontier: [...queue], frontierLabel: "Queue", message,
    }));

  push(start, null, `Start at ${start}. Put it in the queue and mark it as seen.`);
  while (queue.length) {
    const u = queue.shift();
    visited.push(u);
    push(u, null, `Dequeue ${u} and visit it.`);
    for (const { to, id } of adj[u]) {
      if (seen.has(to)) {
        push(u, id, `Edge ${u}–${to}: ${to} was already seen, skip it.`);
      } else {
        seen.add(to);
        queue.push(to);
        tree.push(id);
        push(u, id, `Edge ${u}–${to}: ${to} is new. Enqueue it.`);
      }
    }
  }
  push(null, null, `BFS finished. It visited ${visited.length} of ${n} vertices, level by level.`);
  return frames;
}

export function dfsFrames(n, edges, start) {
  const adj = buildAdj(n, edges);
  const frames = [];
  const seen = new Set();
  const visited = [];
  const tree = [];
  const stack = [];
  const push = (current, considering, message) =>
    frames.push(emptyFrame({
      visited: [...visited], current, tree: [...tree], considering,
      frontier: [...stack], frontierLabel: "Call stack", message,
    }));

  function visit(u, via) {
    seen.add(u);
    visited.push(u);
    stack.push(u);
    if (via !== null) tree.push(via);
    push(u, null, `Visit ${u}. Go as deep as possible before backtracking.`);
    for (const { to, id } of adj[u]) {
      if (seen.has(to)) {
        push(u, id, `Edge ${u}–${to}: ${to} was already visited, skip it.`);
      } else {
        push(u, id, `Edge ${u}–${to}: ${to} is new. Go deeper.`);
        visit(to, id);
        push(u, null, `Back at ${u}. Try its next neighbour.`);
      }
    }
    stack.pop();
  }

  visit(start, null);
  push(null, null, `DFS finished. It visited ${visited.length} of ${n} vertices.`);
  return frames;
}

/* ---------------- Dijkstra ---------------- */

export function dijkstraFrames(n, edges, source) {
  const adj = buildAdj(n, edges);
  const frames = [];
  const dist = Array(n).fill(Infinity);
  const via = Array(n).fill(-1); // edge id that gave the best distance
  const done = Array(n).fill(false);
  const visited = [];
  dist[source] = 0;
  const treeNow = () => via.filter((e) => e !== -1);
  const push = (current, considering, message) =>
    frames.push(emptyFrame({
      visited: [...visited], current, tree: treeNow(), considering, dist: [...dist], message,
    }));

  push(source, null, `Distance to ${source} is 0. Every other vertex starts at ∞.`);
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    done[u] = true;
    visited.push(u);
    push(u, null, `Pick the closest unfinished vertex: ${u} (distance ${dist[u]}). Its distance is now final.`);
    for (const { to, w, id } of adj[u]) {
      if (done[to]) continue;
      const candidate = dist[u] + w;
      if (candidate < dist[to]) {
        const old = dist[to];
        dist[to] = candidate;
        via[to] = id;
        push(u, id, `Relax ${u}–${to}: ${dist[u]} + ${w} = ${candidate} beats ${old === Infinity ? "∞" : old}. Update.`);
      } else {
        push(u, id, `Relax ${u}–${to}: ${dist[u]} + ${w} = ${candidate} is not better than ${dist[to]}. Keep it.`);
      }
    }
  }
  push(null, null, `Dijkstra finished. The highlighted edges form the shortest-path tree from ${source}.`);
  return frames;
}

/* ---------------- Prim ---------------- */

export function primFrames(n, edges, start) {
  const adj = buildAdj(n, edges);
  const frames = [];
  const key = Array(n).fill(Infinity);
  const viaEdge = Array(n).fill(-1);
  const inTree = Array(n).fill(false);
  const visited = [];
  const tree = [];
  let total = 0;
  const push = (current, considering, message) =>
    frames.push(emptyFrame({
      visited: [...visited], current, tree: [...tree], considering,
      keys: key.map((k, i) => ({ key: k, done: inTree[i] })), total, message,
    }));

  key[start] = 0;
  push(start, null, `Prim grows ONE tree. Start from ${start}: its key is 0, every other key is ∞ (cheapest edge into the tree).`);

  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!inTree[i] && key[i] !== Infinity && (u === -1 || key[i] < key[u])) u = i;
    if (u === -1) break;
    inTree[u] = true;
    visited.push(u);
    if (viaEdge[u] !== -1) {
      tree.push(viaEdge[u]);
      total += key[u];
      push(u, viaEdge[u], `Add vertex ${u} through its cheapest edge (weight ${key[u]}). Tree weight so far: ${total}.`);
    } else {
      push(u, null, `Add the start vertex ${u} to the tree.`);
    }
    for (const { to, w, id } of adj[u]) {
      if (inTree[to]) continue;
      if (w < key[to]) {
        key[to] = w;
        viaEdge[to] = id;
        push(u, id, `Edge ${u}–${to} (w=${w}) is cheaper than ${to}'s old key. Update key[${to}] = ${w}.`);
      } else {
        push(u, id, `Edge ${u}–${to} (w=${w}) is not cheaper than key[${to}] = ${key[to]}. Ignore.`);
      }
    }
  }
  const spanning = tree.length === n - 1;
  push(null, null, spanning
    ? `Prim finished. Minimum spanning tree: ${tree.length} edges, total weight ${total}.`
    : `Prim finished. The graph is disconnected, so only the component of ${start} was spanned (weight ${total}).`);
  return frames;
}

/* ---------------- Kruskal ---------------- */

export function kruskalFrames(n, edges) {
  const frames = [];
  const order = edges.map((_, i) => i).sort((x, y) => edges[x].w - edges[y].w || x - y);
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  const tree = [];
  const rejected = [];
  let total = 0;
  const compIds = () => {
    const ids = new Map();
    return parent.map((_, i) => {
      const r = find(i);
      if (!ids.has(r)) ids.set(r, ids.size);
      return ids.get(r);
    });
  };
  const push = (cursor, considering, message) =>
    frames.push(emptyFrame({
      tree: [...tree], rejected: [...rejected], considering, comp: compIds(),
      total, order, cursor, message,
    }));

  push(-1, null, `Kruskal sorts ALL edges by weight, then adds the cheapest ones that don't close a cycle. Every vertex starts in its own component.`);
  for (let i = 0; i < order.length; i++) {
    const id = order[i];
    const { a, b, w } = edges[id];
    push(i, id, `Look at the next cheapest edge ${a}–${b} (w=${w}). Are ${a} and ${b} already connected?`);
    const ra = find(a), rb = find(b);
    if (ra === rb) {
      rejected.push(id);
      push(i, null, `Yes, they are in the same component. Adding ${a}–${b} would make a cycle, so reject it.`);
    } else {
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra]++; }
      tree.push(id);
      total += w;
      push(i, null, `No. Accept ${a}–${b} and merge the two components. Tree weight so far: ${total}.`);
    }
    if (tree.length === n - 1) {
      push(i, null, `Kruskal finished early: ${n - 1} edges connect all ${n} vertices. Total weight ${total}.`);
      return frames;
    }
  }
  push(order.length - 1, null, tree.length === n - 1
    ? `Kruskal finished. Total weight ${total}.`
    : `Kruskal finished. The graph is disconnected, so this is a spanning forest (weight ${total}).`);
  return frames;
}

/* ---------------- Plain versions (timing only) ---------------- */

export function primPlain(n, adj, start = 0) {
  const key = Array(n).fill(Infinity);
  const inTree = Array(n).fill(false);
  key[start] = 0;
  let total = 0;
  for (let s = 0; s < n; s++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!inTree[i] && key[i] !== Infinity && (u === -1 || key[i] < key[u])) u = i;
    if (u === -1) break;
    inTree[u] = true;
    total += key[u];
    for (const { to, w } of adj[u]) if (!inTree[to] && w < key[to]) key[to] = w;
  }
  return total;
}

export function kruskalPlain(n, edges) {
  const sorted = edges.slice().sort((x, y) => x.w - y.w);
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  let total = 0;
  for (const { a, b, w } of sorted) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) { parent[ra] = rb; total += w; }
  }
  return total;
}

export const GRAPH_ALGOS = {
  BFS: { build: (n, e, s) => bfsFrames(n, e, s), complexity: "O(V + E)", needsStart: true, blurb: "Explores the graph level by level using a queue." },
  DFS: { build: (n, e, s) => dfsFrames(n, e, s), complexity: "O(V + E)", needsStart: true, blurb: "Goes as deep as possible, then backtracks (a stack / recursion)." },
  Dijkstra: { build: (n, e, s) => dijkstraFrames(n, e, s), complexity: "O(V²) here, O(E log V) with a heap", needsStart: true, blurb: "Shortest paths from one source. Needs non-negative weights." },
  "Prim (MST)": { build: (n, e, s) => primFrames(n, e, s), complexity: "O(V²) here, O(E log V) with a heap", needsStart: true, blurb: "Minimum spanning tree: grow a single tree by always taking the cheapest edge leaving it." },
  "Kruskal (MST)": { build: (n, e) => kruskalFrames(n, e), complexity: "O(E log E)", needsStart: false, blurb: "Minimum spanning tree: sort the edges, add each one unless it closes a cycle (union-find)." },
};

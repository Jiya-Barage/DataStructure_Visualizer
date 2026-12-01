// Procedural questions: every call makes a NEW question with freshly generated data,
// and the correct answer is computed by running the algorithm, so they can never go stale.

const rand = (n) => Math.floor(Math.random() * n);
const between = (a, b) => a + rand(b - a + 1);
const pick = (list) => list[rand(list.length)];
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const uniqueInts = (count, lo, hi) => {
  const set = new Set();
  while (set.size < count) set.add(between(lo, hi));
  return [...set];
};
const fmt = (a) => `[${a.join(", ")}]`;

// Build the question with the right answer first and three DISTINCT wrong answers.
function make(level, topic, q, right, wrongPool, explain) {
  const wrong = [];
  for (const w of wrongPool) if (w !== right && !wrong.includes(w)) wrong.push(w);
  let pad = 1;
  while (wrong.length < 3) {            // numeric answers: pad with neighbours
    const n = Number(right);
    const cand = Number.isFinite(n) ? String(n + (pad % 2 ? pad : -pad)) : `${right} (${pad})`;
    if (cand !== right && !wrong.includes(cand)) wrong.push(cand);
    pad++;
  }
  return { level, topic, q, options: [right, ...wrong.slice(0, 3)], answer: 0, explain, generated: true };
}

/* ---------- helpers that actually run the algorithms ---------- */
function bstInsert(root, key) {
  if (!root) return { key, left: null, right: null };
  if (key < root.key) root.left = bstInsert(root.left, key);
  else root.right = bstInsert(root.right, key);
  return root;
}
const buildBST = (keys) => keys.reduce(bstInsert, null);
const inorder = (n, o = []) => (n && (inorder(n.left, o), o.push(n.key), inorder(n.right, o)), o);
const preorder = (n, o = []) => (n && (o.push(n.key), preorder(n.left, o), preorder(n.right, o)), o);
const postorder = (n, o = []) => (n && (postorder(n.left, o), postorder(n.right, o), o.push(n.key)), o);
const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);

function kruskalWeight(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let total = 0;
  for (const [a, b, w] of [...edges].sort((x, y) => x[2] - y[2])) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) { parent[ra] = rb; total += w; }
  }
  return total;
}

function randomGraph(n, extra) {
  const edges = [];
  const seen = new Set();
  const add = (a, b) => {
    const k = a < b ? `${a}${b}` : `${b}${a}`;
    if (a === b || seen.has(k)) return;
    seen.add(k);
    edges.push([a, b, between(1, 9)]);
  };
  for (let i = 1; i < n; i++) add(i, rand(i));
  for (let i = 0; i < extra * 6 && edges.length < n - 1 + extra; i++) add(rand(n), rand(n));
  return edges;
}
const edgeText = (edges, names = (i) => String.fromCharCode(65 + i)) =>
  edges.map(([a, b, w]) => `${names(a)}–${names(b)} (${w})`).join(", ");

/* =============================== generators =============================== */
export const GENERATORS = [
  /* ---- Arrays ---- */
  { topic: "Arrays", level: "Easy", make() {
    const n = between(5, 12), k = between(0, n);
    const right = String(n - k);
    return make("Easy", "Arrays", `An array holds ${n} items. You insert a new item at index ${k}. How many existing items must shift one place to the right?`,
      right, [String(k), String(n), String(n + 1), String(Math.max(0, n - k - 1))],
      `Every item from index ${k} to ${n - 1} moves: that is ${n} − ${k} = ${n - k} items.`);
  } },
  { topic: "Arrays", level: "Medium", make() {
    const start = pick([1, 2, 4]), pushes = between(5, 40);
    let cap = start, size = 0;
    for (let i = 0; i < pushes; i++) { if (size === cap) cap *= 2; size++; }
    return make("Medium", "Arrays", `A dynamic array starts with capacity ${start} and doubles whenever it is full. After ${pushes} pushes, what is its capacity?`,
      String(cap), [String(cap * 2), String(cap / 2 >= 1 ? cap / 2 : cap + 1), String(pushes), String(pushes + start)],
      `The capacity doubles from ${start} until it can hold ${pushes} items, ending at ${cap}.`);
  } },

  /* ---- Complexity ---- */
  { topic: "Complexity", level: "Medium", make() {
    const n = pick([16, 32, 64, 100, 128, 200]);
    const step = pick(["i = i * 2", "i = i + 2", "i = i + 1"]);
    let count = 0;
    for (let i = 1; i < n; i = step === "i = i * 2" ? i * 2 : step === "i = i + 2" ? i + 2 : i + 1) count++;
    return make("Medium", "Complexity", `How many times does the body of this loop run?   for (int i = 1; i < ${n}; ${step})`,
      String(count), [String(n), String(Math.ceil(n / 2)), String(Math.ceil(Math.log2(n)) + 2), String(n - 1)],
      `Count the values i takes: ${count} iteration${count === 1 ? "" : "s"}.`);
  } },
  { topic: "Complexity", level: "Hard", make() {
    const cases = [
      ["for (i = 1; i < n; i *= 2) for (j = 0; j < n; j++) { … }", "O(n log n)", "log n outer rounds × n inner steps."],
      ["for (i = 0; i < n; i++) for (j = 1; j < n; j *= 2) { … }", "O(n log n)", "n outer rounds × log n inner steps."],
      ["for (i = 0; i < n; i++) for (j = 0; j < n; j++) for (k = 0; k < 10; k++) { … }", "O(n²)", "10 is a constant, so n × n × 10 = O(n²)."],
      ["for (i = 1; i < n; i *= 2) { … }", "O(log n)", "i doubles each time."],
      ["for (i = 0; i < n; i++) for (j = 0; j < i; j++) { … }", "O(n²)", "0 + 1 + … + (n−1) = n(n−1)/2."],
      ["for (i = 0; i * i < n; i++) { … }", "O(√n)", "The loop stops when i reaches √n."],
      ["for (i = n; i > 0; i /= 2) for (j = 0; j < i; j++) { … }", "O(n)", "n + n/2 + n/4 + … < 2n."],
    ];
    const [code, right, why] = pick(cases);
    return make("Hard", "Complexity", `What is the time complexity of this code?\n${code}`, right,
      ["O(n)", "O(log n)", "O(n²)", "O(n log n)", "O(√n)", "O(n³)"], why);
  } },

  /* ---- Stack & Queue ---- */
  { topic: "Stack & Queue", level: "Easy", make() {
    const stack = [];
    const log = [];
    const ops = between(5, 8);
    for (let i = 0; i < ops; i++) {
      if (stack.length >= 2 && rand(3) === 0) { const v = stack.pop(); log.push(`pop (${v})`); }
      else { const v = between(1, 9); stack.push(v); log.push(`push ${v}`); }
    }
    const top = stack.length ? String(stack[stack.length - 1]) : "empty";
    return make("Easy", "Stack & Queue", `Starting with an empty stack you run: ${log.join(", ")}. What is on top of the stack now?`,
      top, [String(stack[0] ?? "empty"), String(between(1, 9)), "empty", String(stack.length)],
      `After these operations the stack (bottom → top) is ${fmt(stack)}.`);
  } },
  { topic: "Stack & Queue", level: "Easy", make() {
    const q = [];
    const log = [];
    for (let i = 0; i < between(5, 8); i++) {
      if (q.length >= 2 && rand(3) === 0) { const v = q.shift(); log.push(`dequeue (${v})`); }
      else { const v = between(1, 9); q.push(v); log.push(`enqueue ${v}`); }
    }
    return make("Easy", "Stack & Queue", `Starting with an empty queue you run: ${log.join(", ")}. Which element is at the FRONT now?`,
      String(q[0]), [String(q[q.length - 1]), String(between(1, 9)), String(q.length), String(q[Math.floor(q.length / 2)])],
      `The queue (front → rear) is ${fmt(q)}.`);
  } },
  { topic: "Stack & Queue", level: "Medium", make() {
    const cap = between(5, 9), front = between(0, cap - 1), count = between(1, cap - 1);
    return make("Medium", "Stack & Queue", `A circular queue has capacity ${cap}, front = ${front} and holds ${count} item${count > 1 ? "s" : ""}. At which index will the next enqueued item be stored?`,
      String((front + count) % cap), [String(front), String((front + count + 1) % cap), String(count), String((front + count - 1 + cap) % cap)],
      `(front + count) mod capacity = (${front} + ${count}) mod ${cap} = ${(front + count) % cap}.`);
  } },
  { topic: "Stack & Queue", level: "Medium", make() {
    const expr = pick([["3", "4", "+", "2", "*"], ["8", "2", "/", "3", "+"], ["5", "1", "2", "+", "4", "*", "+"], ["9", "3", "-", "2", "*"], ["2", "3", "4", "*", "+"], ["6", "2", "3", "+", "-"]]);
    const st = [];
    for (const t of expr) {
      if (/\d/.test(t)) st.push(Number(t));
      else { const b = st.pop(), a = st.pop(); st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : a / b); }
    }
    const r = st[0];
    return make("Medium", "Stack & Queue", `Evaluate the postfix expression:  ${expr.join(" ")}`, String(r), [String(r + 1), String(r - 1), String(r * 2), String(r + 3)],
      "Push numbers; at an operator pop two values (second popped is the left operand), apply it and push the result.");
  } },

  /* ---- Linked List ---- */
  { topic: "Linked List", level: "Easy", make() {
    const list = [];
    const log = [];
    for (let i = 0; i < between(4, 6); i++) {
      const v = between(1, 9), head = rand(2) === 0;
      if (head) list.unshift(v); else list.push(v);
      log.push(`insert ${v} at ${head ? "head" : "tail"}`);
    }
    const right = list.join(" → ");
    return make("Easy", "Linked List", `Starting from an empty linked list you run: ${log.join("; ")}. What does the list look like from head to tail?`,
      right, [[...list].reverse().join(" → "), [...list].sort((a, b) => a - b).join(" → "), shuffle(list).join(" → "), list.slice(1).concat(list[0]).join(" → ")],
      "Head insertions go to the front, tail insertions go to the back.");
  } },

  /* ---- Searching ---- */
  { topic: "Searching", level: "Easy", make() {
    const n = between(7, 15);
    const arr = uniqueInts(n, 1, 90).sort((a, b) => a - b);
    const mid = arr[Math.floor((n - 1) / 2)];
    return make("Easy", "Searching", `Binary search runs on the sorted array ${fmt(arr)}. Which value does it compare with FIRST?`,
      String(mid), [String(arr[0]), String(arr[n - 1]), String(arr[Math.floor(n / 2) + 1] ?? arr[n - 1]), String(arr[Math.floor(n / 4)])],
      `mid = ⌊(0 + ${n - 1}) / 2⌋ = ${Math.floor((n - 1) / 2)}, and arr[${Math.floor((n - 1) / 2)}] = ${mid}.`);
  } },
  { topic: "Searching", level: "Medium", make() {
    const n = between(7, 15);
    const arr = uniqueInts(n, 1, 90).sort((a, b) => a - b);
    const target = pick(arr);
    let lo = 0, hi = n - 1, steps = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; steps++; if (arr[m] === target) break; if (arr[m] < target) lo = m + 1; else hi = m - 1; }
    return make("Medium", "Searching", `How many comparisons does binary search make to find ${target} in ${fmt(arr)}?`,
      String(steps), [String(steps + 1), String(Math.max(1, steps - 1)), String(arr.indexOf(target) + 1), String(n)],
      `Following low/high/mid, the target is found on comparison number ${steps}.`);
  } },
  { topic: "Searching", level: "Medium", make() {
    const n = between(6, 12);
    const arr = uniqueInts(n, 1, 90);
    const idx = rand(n);
    return make("Medium", "Searching", `How many comparisons does LINEAR search make to find ${arr[idx]} in ${fmt(arr)}?`,
      String(idx + 1), [String(idx), String(n), String(idx + 2), String(Math.ceil(Math.log2(n)))],
      `The target sits at index ${idx}, so ${idx + 1} elements are checked.`);
  } },

  /* ---- Sorting ---- */
  { topic: "Sorting", level: "Medium", make() {
    const arr = uniqueInts(between(5, 7), 1, 60);
    const a = [...arr];
    for (let j = 0; j < a.length - 1; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    const wrong = [fmt([...arr].sort((x, y) => x - y)), fmt(arr), fmt([...arr].reverse()), fmt([Math.min(...arr), ...arr.filter((v) => v !== Math.min(...arr))])];
    return make("Medium", "Sorting", `What does the array ${fmt(arr)} look like after ONE full pass of bubble sort (ascending)?`, fmt(a), wrong,
      "Adjacent out-of-order pairs are swapped left to right, so the largest value ends at the last position.");
  } },
  { topic: "Sorting", level: "Medium", make() {
    const arr = uniqueInts(between(5, 7), 1, 60);
    const a = [...arr];
    let m = 0;
    for (let j = 1; j < a.length; j++) if (a[j] < a[m]) m = j;
    [a[0], a[m]] = [a[m], a[0]];
    const wrong = [fmt([...arr].sort((x, y) => x - y)), fmt(arr), fmt([Math.max(...arr), ...arr.filter((v) => v !== Math.max(...arr))]), fmt([...arr].reverse())];
    return make("Medium", "Sorting", `What does ${fmt(arr)} look like after the FIRST pass of selection sort (ascending)?`, fmt(a), wrong,
      `The minimum ${Math.min(...arr)} is swapped into index 0.`);
  } },
  { topic: "Sorting", level: "Medium", make() {
    const arr = uniqueInts(between(5, 7), 1, 60);
    const k = between(2, arr.length - 2);
    const a = [...arr];
    for (let i = 1; i <= k; i++) { const key = a[i]; let j = i - 1; while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; } a[j + 1] = key; }
    const wrong = [fmt([...arr].sort((x, y) => x - y)), fmt(arr), fmt([...a.slice(0, k), ...arr.slice(k)].reverse()), fmt([...[...arr.slice(0, k + 1)].sort((x, y) => y - x), ...arr.slice(k + 1)])];
    return make("Medium", "Sorting", `Insertion sort runs on ${fmt(arr)} (ascending). What does the array look like after inserting the element at index ${k}, i.e. after ${k} passes?`, fmt(a), wrong,
      `The first ${k + 1} elements are now sorted among themselves; the rest are untouched.`);
  } },
  { topic: "Sorting", level: "Hard", make() {
    const arr = uniqueInts(between(5, 8), 1, 50);
    let inv = 0;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) inv++;
    return make("Hard", "Sorting", `How many swaps does bubble sort make in total to sort ${fmt(arr)} in ascending order?`, String(inv),
      [String(inv + 1), String(Math.max(0, inv - 1)), String(arr.length - 1), String((arr.length * (arr.length - 1)) / 2)],
      `Each swap fixes exactly one inversion (a pair that is out of order). This array has ${inv} inversions.`);
  } },
  { topic: "Sorting", level: "Hard", make() {
    const arr = uniqueInts(between(6, 8), 1, 60);
    const a = [...arr];
    const pivot = a[a.length - 1];
    let i = 0;
    for (let j = 0; j < a.length - 1; j++) if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
    [a[i], a[a.length - 1]] = [a[a.length - 1], a[i]];
    const wrong = [fmt([...arr].sort((x, y) => x - y)), fmt(arr), fmt([pivot, ...arr.slice(0, -1)]), fmt([...arr.filter((v) => v < pivot), ...arr.filter((v) => v > pivot), pivot])];
    return make("Hard", "Sorting", `Quick sort partitions ${fmt(arr)} using the LAST element as pivot (Lomuto scheme: swap smaller elements to the front, then place the pivot). What is the array after this single partition?`, fmt(a), wrong,
      `Pivot ${pivot}. Elements smaller than it are swapped to the front in scan order, then the pivot is swapped into index ${i}.`);
  } },

  /* ---- Trees ---- */
  { topic: "Trees", level: "Medium", make() {
    const keys = uniqueInts(between(6, 7), 10, 99);
    const root = buildBST(keys);
    const kind = pick(["Preorder", "Postorder", "Inorder"]);
    const out = { Preorder: preorder(root), Postorder: postorder(root), Inorder: inorder(root) };
    const wrong = Object.entries(out).filter(([k]) => k !== kind).map(([, v]) => fmt(v));
    wrong.push(fmt(shuffle(keys)));
    return make("Medium", "Trees", `Keys ${keys.join(", ")} are inserted into an empty BST in that order. What is the ${kind.toLowerCase()} traversal?`, fmt(out[kind]), wrong,
      kind === "Inorder" ? "Inorder of a BST is always sorted." : kind === "Preorder" ? "Preorder: node, left, right." : "Postorder: left, right, node.");
  } },
  { topic: "Trees", level: "Medium", make() {
    const keys = uniqueInts(between(6, 8), 10, 99);
    const h = height(buildBST(keys));
    return make("Medium", "Trees", `Keys ${keys.join(", ")} are inserted in that order into an empty BST. What is the height of the tree (number of nodes on the longest root-to-leaf path)?`, String(h),
      [String(h + 1), String(Math.max(1, h - 1)), String(keys.length), String(Math.ceil(Math.log2(keys.length + 1)))],
      `Following each insertion path, the deepest node is on level ${h}.`);
  } },
  { topic: "Trees", level: "Medium", make() {
    const h = between(3, 6);
    const kind = pick(["max", "min"]);
    if (kind === "max") {
      return make("Medium", "Trees", `What is the maximum number of nodes in a binary tree of height ${h} (height = number of levels)?`, String(2 ** h - 1),
        [String(2 ** h), String(2 * h), String(h * h), String(2 ** (h - 1))], `A full tree has 1 + 2 + … + 2^${h - 1} = 2^${h} − 1 nodes.`);
    }
    const n = between(10, 60);
    const minH = Math.ceil(Math.log2(n + 1));
    return make("Medium", "Trees", `What is the smallest possible height (in levels) of a binary tree that holds ${n} nodes?`, String(minH),
      [String(minH + 1), String(Math.max(1, minH - 1)), String(Math.ceil(n / 2)), String(n)], `Need 2^h − 1 ≥ ${n}, so h = ⌈log₂(${n} + 1)⌉ = ${minH}.`);
  } },
  { topic: "Trees", level: "Hard", make() {
    const cases = [
      { keys: (a, b, c) => [c, b, a], name: "Left-Left (single right rotation)" },
      { keys: (a, b, c) => [a, b, c], name: "Right-Right (single left rotation)" },
      { keys: (a, b, c) => [c, a, b], name: "Left-Right (left rotation, then right rotation)" },
      { keys: (a, b, c) => [a, c, b], name: "Right-Left (right rotation, then left rotation)" },
    ];
    const [a, b, c] = uniqueInts(3, 10, 90).sort((x, y) => x - y);
    const c0 = pick(cases);
    return make("Hard", "Trees", `Keys ${c0.keys(a, b, c).join(", ")} are inserted into an empty AVL tree in this order. Which case causes the rebalancing?`, c0.name,
      cases.map((x) => x.name), "Look at where the third key lands relative to the first two: the tree is unbalanced at the first key.");
  } },

  /* ---- Heap ---- */
  { topic: "Heap", level: "Easy", make() {
    const i = between(1, 12);
    const what = pick(["left", "right", "parent"]);
    const right = what === "left" ? 2 * i + 1 : what === "right" ? 2 * i + 2 : Math.floor((i - 1) / 2);
    return make("Easy", "Heap", `In a binary heap stored in an array (root at index 0), what is the index of the ${what === "parent" ? "parent" : `${what} child`} of the node at index ${i}?`, String(right),
      [String(2 * i), String(2 * i + (what === "left" ? 2 : 1)), String(Math.floor(i / 2)), String(i + 1)],
      what === "parent" ? "parent = ⌊(i − 1) / 2⌋" : what === "left" ? "left = 2i + 1" : "right = 2i + 2");
  } },
  { topic: "Heap", level: "Hard", make() {
    const keys = uniqueInts(between(5, 6), 1, 40);
    const isMax = rand(2) === 0;
    const better = (a, b) => (isMax ? a > b : a < b);
    const h = [];
    for (const k of keys) {
      h.push(k);
      let i = h.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (better(h[i], h[p])) { [h[i], h[p]] = [h[p], h[i]]; i = p; } else break; }
    }
    const sorted = [...keys].sort((x, y) => (isMax ? y - x : x - y));
    return make("Hard", "Heap", `The values ${keys.join(", ")} are inserted one at a time into an empty ${isMax ? "max" : "min"}-heap (sift up after each insert). What is the final array?`, fmt(h),
      [fmt(keys), fmt(sorted), fmt([...h].reverse()), fmt([...keys].reverse())], "Each new value is placed at the end and swapped upward while it beats its parent.");
  } },
  { topic: "Heap", level: "Medium", make() {
    const keys = uniqueInts(between(5, 6), 1, 40);
    const h = [...keys];
    for (let s = (h.length >> 1) - 1; s >= 0; s--) {
      let i = s;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let b = i;
        if (l < h.length && h[l] > h[b]) b = l;
        if (r < h.length && h[r] > h[b]) b = r;
        if (b === i) break;
        [h[i], h[b]] = [h[b], h[i]];
        i = b;
      }
    }
    return make("Medium", "Heap", `Bottom-up heapify turns the array ${fmt(keys)} into a MAX-heap. Which value ends up at index 0 (the root)?`, String(Math.max(...keys)),
      keys.filter((v) => v !== Math.max(...keys)).map(String), `The maximum always reaches the root. The full heap is ${fmt(h)}.`);
  } },

  /* ---- Hashing ---- */
  { topic: "Hashing", level: "Easy", make() {
    const m = pick([7, 10, 11, 13]), key = between(10, 99);
    return make("Easy", "Hashing", `A hash table has ${m} buckets and uses hash(key) = key mod ${m}. Which bucket does key ${key} go to?`, String(key % m),
      [String((key + 1) % m), String(Math.floor(key / m)), String(key), String((key + 2) % m)], `${key} mod ${m} = ${key % m}.`);
  } },
  { topic: "Hashing", level: "Medium", make() {
    const m = pick([5, 7, 10]);
    const keys = uniqueInts(between(6, 8), 10, 99);
    const target = pick(keys.map((k) => k % m));
    const right = keys.filter((k) => k % m === target).length;
    return make("Medium", "Hashing", `Keys ${keys.join(", ")} are inserted into a chained hash table with ${m} buckets (key mod ${m}). How many keys end up in bucket ${target}?`, String(right),
      [String(right + 1), String(right + 2), String(Math.max(0, right - 1)), String(keys.length)], `Keys with key mod ${m} = ${target}: ${keys.filter((k) => k % m === target).join(", ") || "none"}.`);
  } },
  { topic: "Hashing", level: "Hard", make() {
    const m = pick([5, 7, 11]);
    const keys = uniqueInts(between(7, 10), 10, 99);
    const counts = Array(m).fill(0);
    keys.forEach((k) => counts[k % m]++);
    const longest = Math.max(...counts);
    return make("Hard", "Hashing", `${keys.length} keys (${keys.join(", ")}) go into a chained hash table with ${m} buckets (key mod ${m}). How long is the LONGEST chain?`, String(longest),
      [String(longest + 1), String(Math.max(1, longest - 1)), String(Math.ceil(keys.length / m)), String(keys.length)], `Bucket sizes: ${counts.map((c, i) => `${i}:${c}`).join("  ")}.`);
  } },

  /* ---- Graphs ---- */
  { topic: "Graphs", level: "Medium", make() {
    const v = between(5, 12);
    return make("Medium", "Graphs", `How many edges does a COMPLETE undirected graph with ${v} vertices have?`, String((v * (v - 1)) / 2),
      [String(v * (v - 1)), String(v * v), String(v - 1), String((v * (v + 1)) / 2)], `V(V−1)/2 = ${v} × ${v - 1} / 2.`);
  } },
  { topic: "Graphs", level: "Hard", make() {
    const n = between(5, 6);
    const edges = randomGraph(n, between(2, 4));
    const w = kruskalWeight(n, edges);
    return make("Hard", "Graphs", `Find the total weight of the minimum spanning tree of this undirected graph.\nEdges: ${edgeText(edges)}`, String(w),
      [String(w + 1), String(w + 2), String(Math.max(1, w - 1)), String(edges.reduce((s, e) => s + e[2], 0))],
      `Kruskal / Prim both give ${w}. Sort edges, add each unless it forms a cycle, stop after ${n - 1} edges.`);
  } },
  { topic: "Graphs", level: "Medium", make() {
    const n = between(5, 6);
    const edges = randomGraph(n, between(1, 3));
    const adj = Array.from({ length: n }, () => []);
    edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    adj.forEach((l) => l.sort((x, y) => x - y));
    const seen = new Set([0]), order = [], q = [0];
    while (q.length) { const u = q.shift(); order.push(u); for (const x of adj[u]) if (!seen.has(x)) { seen.add(x); q.push(x); } }
    const L = (i) => String.fromCharCode(65 + i);
    const dseen = new Set(), dord = [];
    (function dfs(u) { dseen.add(u); dord.push(u); for (const x of adj[u]) if (!dseen.has(x)) dfs(x); })(0);
    const right = order.map(L).join(" ");
    return make("Medium", "Graphs", `BFS starts at A and always visits neighbours in alphabetical order.\nEdges: ${edges.map(([a, b]) => `${L(a)}–${L(b)}`).join(", ")}\nWhat is the BFS visit order?`, right,
      [dord.map(L).join(" "), [...order].reverse().map(L).join(" "), shuffle(order).map(L).join(" "), order.map(L).sort().join(" ")],
      "BFS visits A, then all neighbours of A, then their neighbours, using a queue.");
  } },
  { topic: "Graphs", level: "Hard", make() {
    const n = between(5, 6);
    const edges = randomGraph(n, between(2, 3));
    const adj = Array.from({ length: n }, () => []);
    edges.forEach(([a, b, w]) => { adj[a].push([b, w]); adj[b].push([a, w]); });
    const dist = Array(n).fill(Infinity); dist[0] = 0;
    const done = Array(n).fill(false);
    for (let s = 0; s < n; s++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] === Infinity) break;
      done[u] = true;
      for (const [x, w] of adj[u]) if (dist[u] + w < dist[x]) dist[x] = dist[u] + w;
    }
    const target = between(1, n - 1);
    const L = (i) => String.fromCharCode(65 + i);
    return make("Hard", "Graphs", `What is the length of the shortest path from A to ${L(target)} (Dijkstra)?\nEdges: ${edgeText(edges)}`, String(dist[target]),
      [String(dist[target] + 1), String(dist[target] + 2), String(Math.max(1, dist[target] - 1)), String(edges.find(([a, b]) => (a === 0 && b === target) || (b === 0 && a === target))?.[2] ?? dist[target] + 3)],
      `The distances from A are ${dist.map((d, i) => `${L(i)}=${d}`).join(", ")}.`);
  } },
];

export function generateQuestions(level, topic, count) {
  const gens = GENERATORS.filter((g) => (level === "Mixed" || g.level === level) && (topic === "All topics" || g.topic === topic));
  if (gens.length === 0) return [];
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < count * 10) {
    const q = pick(gens).make();
    if (!seen.has(q.q) && new Set(q.options).size === 4) { seen.add(q.q); out.push(q); }
  }
  return out;
}

export const hasGenerators = (level, topic) =>
  GENERATORS.some((g) => (level === "Mixed" || g.level === level) && (topic === "All topics" || g.topic === topic));

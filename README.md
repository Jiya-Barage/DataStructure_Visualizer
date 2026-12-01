# DSA Toolkit & Visualizer

A from-scratch **C++ toolkit** for data structures and algorithms, paired with an interactive **React visualizer** where you can watch every step, go backwards, change the speed and test yourself.

**Live demo:** https://jiya-barage.github.io/DataStructure_Visualizer/

Course project for Data Structure-II · **Group 15**: Shivani Bankar, Jiya Barage, Sadhana Belhekar, Bhakti Patil.

---

## What is inside

### C++ toolkit (`include/`, `src/`)

| Area | Implemented from scratch |
|---|---|
| Linear structures | Dynamic Array, Singly Linked List, Stack, Queue (growable circular buffer), Circular Queue, Deque |
| Trees | Binary Tree (level-order insert), Binary Search Tree (insert, delete, search), AVL Tree (insert, delete, all four rotations) |
| Other structures | Binary Heap (min / max), Hash Table (separate chaining, automatic rehashing) |
| Searching | Linear Search, Binary Search |
| Sorting | Bubble, Selection, Insertion, Merge, Quick, Heap Sort |
| Graphs | Adjacency list, BFS, DFS, Dijkstra, cycle detection, **Prim's MST**, **Kruskal's MST** (with union-find) |
| Analysis | Metrics engine (comparisons, swaps, assignments, accesses, recursion, time), experiment lab, complexity table, prediction / learning mode |

Design notes:

* Everything that owns memory has a destructor, and copying is disabled where a shallow copy would cause a double free (rule of three).
* Stack, Queue, Array, Heap, Hash Table and Graph grow automatically. Circular Queue and Deque are fixed-capacity by definition, but the capacity is chosen at construction.
* The suite is run under AddressSanitizer and UBSan, so leaks and out-of-range accesses fail the build.

### Web visualizer (`frontend/`)

| Page | Highlights |
|---|---|
| Sorting | Bubble, Selection, Insertion, Merge (with recursion map), Quick (pivot) and Heap Sort; custom or random arrays; play / pause / step; real measured run time |
| Searching | Linear, Binary, Jump and Interpolation search; **custom / random / sorted-random array**; warning and one-click fix when the array is not sorted; low / high / mid pointers; play, pause, **step back**, **speed slider**; large-array benchmark |
| Graphs & MST | BFS, DFS, Dijkstra, **Prim** and **Kruskal**; resizable graph; editable edge weights; key table (Prim), sorted edge list and component colours (Kruskal); Prim vs Kruskal comparison |
| Stack, Queue | Push / pop / enqueue / dequeue with measured time |
| Circular Queue & Deque | Ring view with front and rear pointers and wrap-around |
| Linked List | Insert, delete, search, reverse |
| BST, AVL | Traversal animations; AVL shows balance factors and every rotation, with a plain-BST switch to compare |
| Heap | Max / min heap with animated sift-up and sift-down, array and tree view, bottom-up build |
| Hash Table | Buckets, collisions, chains, load factor, auto-rehash |
| Experiment Lab | Compare six sorts on five kinds of input data |
| Quiz & Test | 228 written questions + about 30 generators that create fresh questions every time (so the pool never runs out); filter by difficulty and topic; practice or timed test; retry only the ones you missed |

---

## Build and run

### C++ (needs `g++` with C++17 and `make`)

```bash
make          # build the CLI into build/dsa
make run      # build and run it
make test     # unit + property tests (about 4,500 checks)
make check    # the same tests under AddressSanitizer + UBSan
make clean
```

Without `make`:

```bash
g++ -std=c++17 -Iinclude src/main.cpp $(find src -name '*.cpp' ! -name main.cpp) -o dsa
g++ -std=c++17 -Iinclude tests/test_all.cpp $(find src -name '*.cpp' ! -name main.cpp) -o tests_bin && ./tests_bin
```

### Web app (needs Node 20+)

```bash
cd frontend
npm install
npm run dev       # development server
npm run build     # production build in frontend/dist
npm run lint
```

Pushing to `main` deploys the site to GitHub Pages through `.github/workflows/deploy.yml`.

---

## Project structure

```text
.
├── include/            C++ headers, grouped by area
│   ├── structures/
│   ├── algorithms/
│   ├── metrics/  experiments/  analysis/  learning/
├── src/                C++ implementations (same layout) + main.cpp
├── tests/test_all.cpp  unit and property tests
├── Makefile
├── frontend/
│   └── src/
│       ├── *Visualizer.jsx     one file per page
│       ├── graphAlgos.js       step-by-step BFS / DFS / Dijkstra / Prim / Kruskal
│       ├── algorithms.js       plain algorithms used for honest timing
│       ├── usePlayer.js        shared play / pause / step / back engine
│       ├── quizData.js         written questions
│       ├── quizGen.js          question generators
│       └── Studio.css          theme, background and newer page styles
└── .github/workflows/deploy.yml
```

---

## How the tests work

`tests/test_all.cpp` checks every structure against a reference (`std::vector`, `std::sort`):

* sorted input makes a BST a chain but keeps an AVL tree balanced (checked after **every** insert and delete),
* random insert / delete sequences must always match a reference set,
* all six sorts are compared with `std::sort` on random arrays with duplicates and negatives,
* Prim and Kruskal must agree on 200 random graphs, including disconnected ones, and match a known textbook answer,
* growth paths (stack, queue wrap-around, heap and hash-table rehash) are pushed far beyond their starting capacity.

---

## Complexity cheat sheet

| Algorithm | Best | Average | Worst | Space |
|---|---|---|---|---|
| Linear search | O(1) | O(n) | O(n) | O(1) |
| Binary search | O(1) | O(log n) | O(log n) | O(1) |
| Bubble / Selection / Insertion | O(n) / O(n²) / O(n) | O(n²) | O(n²) | O(1) |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick sort | O(n log n) | O(n log n) | O(n²) | O(log n) |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) |
| Prim (array version) | | | O(V²) | O(V) |
| Kruskal | | | O(E log E) | O(E) |

---

## Licence

MIT. See `LICENSE`.

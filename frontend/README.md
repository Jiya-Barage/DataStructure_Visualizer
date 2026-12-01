# DSA Studio — web visualizer

React 19 + Vite front end for the DS course project (Group 15). Live site: https://jiya-barage.github.io/DataStructure_Visualizer/

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run lint     # ESLint
npm test         # node:test suites in tests/
```

## What is inside

| Page | Highlights |
|---|---|
| Sorting | Bubble, Selection, Insertion, Merge, Quick, Heap; own array, step back/forward, 8-level speed slider |
| Searching | Linear, Binary, Jump, Interpolation; own array, unsorted-array warning with one-click fix, benchmark |
| Graphs & MST | BFS, DFS, Dijkstra, Prim, Kruskal; editable weights, Prim-vs-Kruskal comparison |
| Trees / AVL / Heap / Hash Table / Circular Queue & Deque / Linked List / Stack & Queue | Operation-by-operation animations |
| Quiz Lab | 230+ written questions plus 31 generators that compute answers by running the algorithms |

## Source map

- `src/usePlayer.js`, `src/PlayerControls.jsx` — shared play / pause / step / back / speed logic
- `src/graphAlgos.js`, `src/algorithms.js` — frame builders and plain algorithms for honest timing
- `src/quizData.js`, `src/quizGen.js` — question bank and procedural generators
- `src/Studio.css` — theme and background; must be imported last in `App.jsx`
- `tests/` — sorter/searcher correctness, Prim = Kruskal, quiz-bank sanity checks

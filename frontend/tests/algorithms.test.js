import test from "node:test";
import assert from "node:assert/strict";
import { plainSorters, plainSearchers } from "../src/algorithms.js";
import { buildAdj, primPlain, kruskalPlain, primFrames, kruskalFrames } from "../src/graphAlgos.js";

function rng(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

test("every sorter agrees with Array.sort on random input", () => {
  const r = rng(1);
  for (const [name, fn] of Object.entries(plainSorters)) {
    for (let t = 0; t < 200; t++) {
      const a = Array.from({ length: Math.floor(r() * 30) }, () => Math.floor(r() * 50) - 25);
      assert.deepEqual(fn(a.slice()), a.slice().sort((x, y) => x - y), name);
    }
  }
});

test("searchers find present values and report -1 for absent ones (sorted input)", () => {
  const r = rng(2);
  for (const [name, fn] of Object.entries(plainSearchers)) {
    for (let t = 0; t < 200; t++) {
      const a = Array.from(new Set(Array.from({ length: 1 + Math.floor(r() * 25) }, () => Math.floor(r() * 100)))).sort((x, y) => x - y);
      const hit = a[Math.floor(r() * a.length)];
      assert.equal(a[fn(a, hit)], hit, `${name} present`);
      assert.equal(fn(a, 1000), -1, `${name} absent`);
    }
  }
});

function randomConnectedGraph(r, n) {
  const edges = [];
  for (let v = 1; v < n; v++) edges.push({ a: Math.floor(r() * v), b: v, w: 1 + Math.floor(r() * 20) });
  for (let k = 0; k < n; k++) {
    const a = Math.floor(r() * n), b = Math.floor(r() * n);
    if (a !== b) edges.push({ a, b, w: 1 + Math.floor(r() * 20) });
  }
  return edges;
}

test("Prim and Kruskal produce the same MST weight", () => {
  const r = rng(3);
  for (let t = 0; t < 200; t++) {
    const n = 2 + Math.floor(r() * 9);
    const edges = randomConnectedGraph(r, n);
    const adj = buildAdj(n, edges);
    const p = primPlain(n, adj, 0);
    assert.equal(p, kruskalPlain(n, edges));
    const pf = primFrames(n, adj.length ? edges : edges, 0);
    const kf = kruskalFrames(n, edges);
    assert.equal(pf.at(-1).total, p);
    assert.equal(kf.at(-1).total, p);
  }
});

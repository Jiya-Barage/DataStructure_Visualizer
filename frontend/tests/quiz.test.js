import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, LEVELS, TOPICS } from "../src/quizData.js";
import { generateQuestions, hasGenerators } from "../src/quizGen.js";

test("written questions are well-formed", () => {
  const seen = new Set();
  for (const q of QUESTIONS) {
    assert.ok(LEVELS.includes(q.level), q.q);
    assert.equal(q.options.length, 4, q.q);
    assert.equal(new Set(q.options).size, 4, `duplicate options: ${q.q}`);
    assert.ok(q.explain && q.explain.length > 5, q.q);
    assert.ok(!seen.has(q.q), `duplicate question: ${q.q}`);
    seen.add(q.q);
  }
});

test("every level x topic has written questions", () => {
  for (const level of LEVELS)
    for (const topic of TOPICS.slice(1))
      assert.ok(QUESTIONS.some((q) => q.level === level && q.topic === topic), `${level}/${topic}`);
});

test("generated questions are valid and their answer is among the options", () => {
  for (const level of LEVELS)
    for (const topic of TOPICS.slice(1)) {
      if (!hasGenerators(level, topic)) continue;
      for (let i = 0; i < 20; i++) {
        for (const q of generateQuestions(level, topic, 10)) {
          assert.equal(q.options.length, 4);
          assert.equal(new Set(q.options).size, 4, q.q);
          assert.ok(q.options[q.answer] !== undefined, q.q);
          assert.ok(!q.options.some((o) => /NaN|undefined|Infinity/.test(String(o))), q.q);
        }
      }
    }
});

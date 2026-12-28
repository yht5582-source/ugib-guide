import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGBS, childPugh, tipsAdvice, transfusionAdvice, forrestGuidance, emptyGBS, emptyChildPugh } from '../src/clinical.js';
import { cases, quiz, mindmap } from '../src/teach-content.js';

test('6 cases with unique ids', () => {
  assert.equal(cases.length, 6);
  assert.equal(new Set(cases.map(c => c.id)).size, 6);
});

for (const c of cases) {
  test(`${c.id} GBS matches expect`, () => {
    assert.deepEqual(Object.keys(c.tools.gbs).sort(), Object.keys(emptyGBS).sort());
    assert.equal(calculateGBS(c.tools.gbs).total, c.expect.gbs);
  });
  test(`${c.id} transfusion input is valid`, () => {
    const advice = transfusionAdvice(c.tools.tx.hb, c.tools.tx.context);
    assert.ok(advice);
    if (c.expect.tx) assert.equal(advice.title, c.expect.tx);
  });
  test(`${c.id} tools carry a known Forrest key`, () => {
    if (c.tools.forrest) assert.ok(forrestGuidance[c.tools.forrest.forrest]);
  });
  test(`${c.id} Child-Pugh and TIPS match expect`, () => {
    if (!c.tools.tips) return assert.equal(c.expect.cp, undefined);
    const { child, active, hvpg, cp, source } = c.tools.tips;
    assert.deepEqual(Object.keys(cp).sort(), Object.keys(emptyChildPugh).sort());
    const r = childPugh(cp);
    assert.equal(r.total, c.expect.cp);
    assert.equal(r.cls, c.expect.cls);
    assert.equal(String(r.total), child);
    assert.equal(tipsAdvice(child, active, hvpg, source).kind, c.expect.tips);
  });
  test(`${c.id} has steps, pitfall and source`, () => {
    assert.ok(c.steps.length >= 4);
    assert.ok(c.steps.every(s => s.q && s.a));
    assert.ok(c.pitfall && c.src);
  });
  test(`${c.id} stem states the numbers loaded into tools`, () => {
    const g = c.tools.gbs;
    assert.ok(c.stem.includes(`Hb ${g.hb} g/dL`), 'Hb in stem');
    assert.ok(c.stem.includes(`BUN ${g.bun} mg/dL`), 'BUN in stem');
    assert.ok(c.stem.includes(`${g.sbp}/`), 'SBP in stem');
    assert.ok(c.stem.includes(`${g.hr}/分`), 'HR in stem');
    if (c.tools.tips) for (const k of ['bili', 'alb', 'inr']) assert.ok(c.stem.includes(c.tools.tips.cp[k]), `${k} in stem`);
  });
}

test('20 questions, 10 basic and 10 advanced', () => {
  assert.equal(quiz.length, 20);
  assert.equal(quiz.filter(q => q.level === 'basic').length, 10);
  assert.equal(quiz.filter(q => q.level === 'adv').length, 10);
});

test('answers are spread A-D five each', () => {
  for (const n of [0, 1, 2, 3]) assert.equal(quiz.filter(q => q.a === n).length, 5, `option ${n}`);
});

test('correct option is not usually the longest', () => {
  const longest = quiz.filter(q => q.o.filter(o => o.length >= q.o[q.a].length).length === 1).length;
  assert.ok(longest <= 5, `correct option is the only longest in ${longest}/20`);
});

quiz.forEach((q, i) => test(`question ${i + 1} is well formed`, () => {
  assert.equal(q.o.length, 4);
  assert.equal(new Set(q.o).size, 4);
  assert.ok(q.q && q.x && q.s);
}));

test('GBS calc question matches engine', () => {
  const q = quiz.find(x => x.calc?.gbs);
  assert.equal(`${calculateGBS(q.calc.gbs).total} 分`, q.o[q.a]);
});

test('TIPS calc question matches engine', () => {
  const q = quiz.find(x => x.calc?.cp);
  const r = childPugh(q.calc.cp);
  assert.equal(r.total, 8);
  assert.equal(tipsAdvice(String(r.total), q.calc.active, '', 'ov-gov1').kind, q.calc.tips);
});

test('mind map trunks point at real tabs', () => {
  assert.deepEqual(mindmap.map(t => t.tab), ['gbs', 'nonvariceal', 'variceal']);
  for (const t of mindmap) assert.ok(t.branches.every(b => b.l.length));
});

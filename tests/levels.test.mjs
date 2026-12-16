// Validates every level against docs/levels.md: shape, ids, and the balance rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../js/levels/index.js';
import { DIFFICULTIES, makeProfile, evaluate, enumerate } from '../js/sim.js';
import { runSearchSync } from '../js/aco.js';

const ROOMS = ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom', 'directorOffice'];
// Emoji and pictograph ranges; DESIGN.md forbids them everywhere.
const PICTO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}]/u;

test('there are ten levels, numbered in order', () => {
  assert.equal(LEVELS.length, 10);
  LEVELS.forEach((level, i) => {
    assert.equal(level.number, i + 1);
    assert.equal(level.id, `level${String(i + 1).padStart(2, '0')}`);
  });
});

for (const level of LEVELS) {
  test(`${level.id}: shape`, () => {
    assert.ok(level.title && level.summary);
    assert.ok(Number.isInteger(level.budgets.time) && Number.isInteger(level.budgets.energy));
    for (const d of Object.keys(DIFFICULTIES)) assert.ok(level.workTarget[d] > 0, `workTarget.${d}`);
    assert.ok(level.rooms.includes('lobby') && level.rooms.includes('openOffice'));
    for (const r of level.rooms) assert.ok(ROOMS.includes(r), `room ${r}`);

    const ids = level.cast.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, 'cast ids unique');
    assert.ok(level.cast.some((p) => p.kind === 'boss') && level.cast.some((p) => p.kind === 'colleague'));
    for (const p of level.cast) {
      assert.match(p.id, /^[a-z]+$/);
      assert.ok(['boss', 'colleague'].includes(p.kind));
      assert.ok(p.name && p.title && p.style);
      assert.ok(p.startTrust >= 0 && p.startTrust <= 100);
      assert.ok(level.rooms.includes(p.home), `${p.id} home ${p.home}`);
    }

    assert.equal(level.days.length, 3);
    const perDay = level.days[0].slots.length;
    const seen = new Set();
    level.days.forEach((day, d) => {
      assert.equal(day.slots.length, perDay, 'same number of slots every day');
      assert.equal(day.slots[0].type, 'clockIn');
      day.slots.forEach((slot, s) => {
        assert.equal(slot.id, `d${d + 1}s${s + 1}`);
        assert.ok(!seen.has(slot.id)); seen.add(slot.id);
        assert.ok(['clockIn', 'meeting', 'task'].includes(slot.type));
        assert.ok(level.rooms.includes(slot.room), `${slot.id} room ${slot.room}`);
        for (const w of slot.with || []) assert.ok(ids.includes(w), `${slot.id} with ${w}`);
        assert.ok(slot.title && slot.situation);
        assert.equal(slot.choices.length, 3);
        slot.choices.forEach((c, k) => {
          assert.equal(c.id, slot.id + 'abc'[k]);
          for (const f of ['time', 'energy', 'work']) assert.ok(Number.isInteger(c[f]) && c[f] >= 0, `${c.id}.${f}`);
          assert.ok(c.label && c.outcome, `${c.id} text`);
          for (const t of Object.keys(c.trust || {})) assert.ok(ids.includes(t), `${c.id} trust ${t}`);
          if (c.rule) {
            assert.ok(ids.includes(c.rule.ifTrust) && c.rule.note && Number.isFinite(c.rule.below));
            for (const t of Object.keys(c.rule.then)) assert.ok(ids.includes(t));
          }
        });
        assert.equal(slot.choices[2].time, 0, `${slot.id}c must be free`);
        assert.equal(slot.choices[2].energy, 0, `${slot.id}c must be free`);
      });
    });
    assert.ok(!PICTO.test(JSON.stringify(level)), 'no emoji or pictographs');
  });

  test(`${level.id}: balance`, () => {
    // Taking option a everywhere must not fit in a day.
    level.days.forEach((day, d) => {
      const t = day.slots.reduce((n, s) => n + s.choices[0].time, 0);
      const e = day.slots.reduce((n, s) => n + s.choices[0].energy, 0);
      assert.ok(t > level.budgets.time || e > level.budgets.energy, `day ${d + 1}: all-a must exceed a budget`);
    });
    const report = [];
    for (const d of Object.keys(DIFFICULTIES)) {
      const p = makeProfile(level, d);
      const lazy = evaluate(p, p.slots.map(() => 2)).trials[0];
      assert.equal(lazy.verdict, 'Fired', `${d}: all-c must be Fired (got ${lazy.score.toFixed(1)})`);
      const best = p.slots.length <= 9 ? enumerate(p).best : runSearchSync({ profile: p, seed: 11, method: 'aco' }).best;
      const routine = evaluate(p, best.plan).trials[0];
      assert.ok(routine.score >= 70, `${d}: a Retained plan must exist (best found ${routine.score.toFixed(1)})`);
      assert.ok(routine.score <= 97, `${d}: the best plan should not be a near-perfect walkover (${routine.score.toFixed(1)})`);
      report.push(`${d} lazy ${lazy.score.toFixed(1)} best ${routine.score.toFixed(1)}`);
    }
    console.log(`${level.id}: ${report.join(' | ')}`);
  });
}

// Dialogue: every decision opens with a short scene and every choice has a reply (docs/levels.md).
for (const level of LEVELS) {
  test(`${level.id}: dialogue`, () => {
    const speakers = new Set([...level.cast.map((p) => p.id), 'you', 'narrator']);
    const check = (lines, min, max, where) => {
      assert.ok(Array.isArray(lines) && lines.length >= min && lines.length <= max, `${where}: ${min} to ${max} lines`);
      for (const l of lines) {
        assert.ok(speakers.has(l.who), `${where}: unknown speaker ${l.who}`);
        assert.ok(typeof l.text === 'string' && l.text.trim().length > 0 && l.text.length <= 110, `${where}: 1 to 110 characters, got ${l.text?.length}`);
      }
    };
    for (const day of level.days) for (const slot of day.slots) {
      check(slot.scene, 2, 4, `${slot.id} scene`);
      for (const c of slot.choices) check(c.reply, 1, 2, `${c.id} reply`);
    }
  });
}

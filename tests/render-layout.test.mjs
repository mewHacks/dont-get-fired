import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import level05 from '../js/levels/level05.js';
import { buildLayout } from '../js/render/layout.js';
import { findPath } from '../js/render/path.js';

function fixture(id, bosses, colleagues, extra) {
  return {
    id, rooms: ['lobby', 'openOffice', ...extra],
    cast: [
      ...bosses.map((home, i) => ({ id: 'boss' + i, kind: 'boss', home })),
      ...Array.from({ length: colleagues }, (_, i) =>
        ({ id: 'colleague' + i, kind: 'colleague', home: 'openOffice' }))
    ]
  };
}

const levels = [
  level05,
  fixture('small', ['openOffice'], 1, []),
  fixture('large', ['managerOffice', 'directorOffice', 'openOffice'], 6,
    ['managerOffice', 'directorOffice', 'meetingRoom', 'boardRoom', 'breakRoom']),
  fixture('shared office', Array(3).fill('openOffice'), 6, ['meetingRoom'])
];
for (const file of readdirSync(new URL('../js/levels/', import.meta.url))) {
  if (/^level\d\d\.js$/.test(file) && file !== 'level05.js') {
    levels.push((await import('../js/levels/' + file)).default);
  }
}

for (const level of levels) test(level.id + ' floor and routes', () => {
  const { rooms, grid, desks, width, height } = buildLayout(level);
  assert.deepEqual(new Set(rooms.keys()), new Set(level.rooms));
  const occupied = new Set(), standing = new Set();
  const start = rooms.get('lobby').spots[0];
  for (const { id, x, z, w, h, spots } of rooms.values()) {
    for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) {
      assert.ok(!occupied.has(grid[j][i]), id + ' overlaps');
      occupied.add(grid[j][i]);
    }
    assert.ok(spots.length >= level.cast.length + 1, id + ' capacity');
    for (const spot of spots) {
      assert.equal(spot.room, id);
      assert.ok(spot.walkable && !standing.has(spot));
      standing.add(spot);
      const path = findPath(start, spot);
      assert.ok(path, id + ' unreachable');
      let prev = start;
      for (const cell of path) {
        assert.ok(cell.walkable);
        assert.equal(Math.abs(prev.x - cell.x) + Math.abs(prev.z - cell.z), 1);
        if (cell.room !== prev.room) assert.ok(cell.door || prev.door);
        prev = cell;
      }
      assert.ok(prev === spot);
    }
  }
  assert.equal(occupied.size, width * height);
  assert.equal(desks.size, level.cast.length + 1);
  for (const person of [...level.cast, { id: 'player', home: 'openOffice' }]) {
    assert.equal(desks.get(person.id).room, person.home);
    assert.ok(standing.has(desks.get(person.id)));
  }
});

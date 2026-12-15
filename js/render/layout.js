// One cell is half a world unit. Rectangles use exclusive far edges.
// Walls live between cells so the mesh and navigation share the same door gaps.
export function buildLayout(level) {
  const present = id => level.rooms.includes(id);
  const back = ['managerOffice', 'directorOffice'].filter(present);
  const right = ['meetingRoom', 'boardRoom'].filter(present);
  const staff = [...level.cast, { id: 'player', home: 'openOffice' }];
  const residents = id => staff.filter(person => person.home === id);
  const count = residents('openOffice').length;
  const cols = Math.min(4, Math.ceil(Math.sqrt(count)));
  const main = Math.max(cols * 5 + 2, 14, back.reduce((sum, id) =>
    sum + Math.max(11, residents(id).length * 5 + 2), 0));
  const rear = back.length ? 10 : 0;
  const front = Math.max(rear + 2 + 5 * Math.ceil(count / cols), 10 * right.length);
  const width = Math.max(main + (right.length ? 12 : 0), present('breakRoom') ? 22 : 0);
  const height = front + 10;
  const rooms = new Map();
  const desks = new Map();
  const grid = Array.from({ length: height }, (_, z) => Array.from({ length: width }, (_, x) =>
    ({ x, z, walkable: true, neighbors: [] })));

  function room(id, x, z, w, h) {
    const walls = [];
    const props = [];
    const spots = [];
    rooms.set(id, { id, x, z, w, h, walls, props, spots });
    for (let j = z; j < z + h; j++) {
      for (let i = x; i < x + w; i++) grid[j][i].room = id;
    }
    for (const alongX of [true, false]) {
      const length = alongX ? w : h;
      const outer = (alongX ? z : x) === 0;
      const end = outer ? length : length - 3;
      walls.push({ alongX, length: end, outer });
      if (!outer) {
        for (let i = end; i < length; i++) {
          grid[z + (alongX ? 0 : i)][x + (alongX ? i : 0)].door = true;
        }
      }
    }

    function prop(type, left, top, dx, dz) {
      const px = x + left, pz = z + top;
      props.push({ type, x: px + dx / 2, z: pz + dz / 2 });
      for (let j = pz; j < pz + dz; j++) {
        for (let i = px; i < px + dx; i++) grid[j][i].walkable = false;
      }
    }
    prop('plant', 0, 0, 1, 1);
    const workers = residents(id);
    const columns = id === 'openOffice' ? cols : Math.max(1, workers.length);
    const rows = Math.ceil(workers.length / columns);
    workers.forEach(({ id: owner }, i) => {
      const left = Math.floor((i % columns + .5) * w / columns) - 1;
      const top = Math.floor((Math.floor(i / columns) + .5) * h / rows) - 2;
      prop('desk', left, top, 3, 2);
      prop('chair', left, top + 2, 1, 1);
      const spot = grid[z + top + 2][x + left + 1];
      spot.owner = owner;
      desks.set(owner, spot);
      spots.push(spot);
    });
    const cx = Math.floor(w / 2), cz = Math.floor(h / 2);
    if (id === 'lobby') {
      prop('reception', cx - 2, 3, 5, 2);
      prop('plant', cx + 3, 3, 1, 1);
      if (w >= 19) {
        prop('sofa', 1, 2, 5, 2);
        prop('coffee', 2, 5, 3, 2);
        prop('shelf', w - 6, 0, 4, 1);
      }
    } else if (right.includes(id)) {
      prop('table', cx - 2, cz - 1, 5, 2);
      prop('board', 2, 0, 4, 1);
      for (const i of [-2, 0, 2]) {
        prop('chair', cx + i, cz - 2, 1, 1);
        prop('chair', cx + i, cz + 1, 1, 1);
      }
    } else if (id === 'breakRoom') {
      prop('cooler', 2, 0, 2, 2);
      prop('coffee', cx - 1, cz, 3, 2);
    }

    const free = [];
    for (let j = z + 1; j < z + h - 1; j++) {
      for (let i = x + 1; i < x + w - 1; i++) {
        const cell = grid[j][i];
        if (cell.walkable && !cell.owner) free.push(cell);
      }
    }
    const distance = p => Math.hypot(p.x - x - cx, p.z - z - cz - 1);
    free.sort((a, b) => distance(a) - distance(b));
    for (const cell of free) {
      if (spots.every(p => Math.hypot(cell.x - p.x, cell.z - p.z) >= 2)) spots.push(cell);
    }
  }

  const middle = width - (right.length ? 12 : 0);
  let offset = 0;
  back.forEach((id, i) => {
    const span = i === back.length - 1 ? middle - offset : Math.max(11, residents(id).length * 5 + 2);
    room(id, offset, 0, span, rear);
    offset += span;
  });
  room('openOffice', 0, rear, middle, front - rear);
  right.forEach((id, i) => {
    const boundary = right.length === 2 ? Math.floor(front / 2) : 0;
    room(id, middle, i ? 0 : boundary, 12, i ? boundary : front - boundary);
  });
  const split = present('breakRoom') ? 11 : 0;
  if (split) room('breakRoom', 0, front, split, 10);
  room('lobby', split, front, width - split, 10);

  for (const row of grid) for (const cell of row) {
    if (!cell.walkable) continue;
    const { x, z } = cell;
    for (const prev of [row[x - 1], grid[z - 1]?.[x]]) {
      if (prev?.walkable && (prev.room === cell.room || cell.door)) {
        prev.neighbors.push(cell);
        cell.neighbors.push(prev);
      }
    }
  }
  return { width, height, rooms, grid, desks };
}

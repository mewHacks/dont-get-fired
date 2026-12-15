// A* on the layout's four-connected grid. The route excludes the starting cell.
export function findPath(start, goal) {
  const estimate = p => Math.abs(p.x - goal.x) + Math.abs(p.z - goal.z);
  const open = new Set([start]);
  const costs = new Map([[start, 0]]);
  const previous = new Map();
  while (open.size) {
    let current, best = Infinity;
    for (const p of open) {
      const score = costs.get(p) + estimate(p);
      if (score <= best) {
        current = p;
        best = score;
      }
    }
    if (current === goal) {
      const steps = [];
      while (current !== start) {
        steps.push(current);
        current = previous.get(current);
      }
      return steps.reverse();
    }
    open.delete(current);
    const cost = costs.get(current) + 1;
    for (const next of current.neighbors) {
      if (cost >= (costs.get(next) ?? Infinity)) continue;
      previous.set(next, current);
      costs.set(next, cost);
      open.add(next);
    }
  }
  return null;
}

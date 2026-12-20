/**
 * How much room the robot left around each obstacle: the robot doesn't say, so it is measured on its path. The path
 * is where the robot's centre went; the nearest point of it to an obstacle, less the robot's radius, is how close
 * its edge came. Only obstacles it passed near (within NEAR of its centre) get one.
 */

export const ROBOT_RADIUS = 175;   // mm
export const NEAR = 1500;          // mm: farther than this, it didn't go around it

/**
 * @param {{x: number, y: number}[]} obstacles in map mm
 * @param {{points: number[][]}[]} path strokes of [x, y] points, map mm
 * @returns {Map<object, number>} each obstacle passed near → the gap (mm, ≥ 0) between it and the robot's edge
 */
export function margins(obstacles = [], path = []) {
  const out = new Map();
  for (const o of obstacles) {
    let best = Infinity;
    for (const stroke of path) {
      const pts = stroke.points ?? [];
      for (let i = 0; i < pts.length; i++) {
        // The nearest point of each segment, not only its ends: the path is sparse where the robot goes straight.
        const a = pts[i], b = pts[i + 1] ?? a;
        best = Math.min(best, segmentDistance(o.x, o.y, a[0], a[1], b[0], b[1]));
      }
    }
    if (best <= NEAR) out.set(o, Math.max(0, best - ROBOT_RADIUS));
  }
  return out;
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

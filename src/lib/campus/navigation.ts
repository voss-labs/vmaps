import { FLOOR_HEIGHT, HALL } from "./layout"
import type { Floor, Obstacle, Vec2 } from "./types"

type Rect = { x: Vec2; z: Vec2 }

// Stairs rise less than this between two movement steps; a bigger change is a wall or a drop.
const STEP = 0.45

function floorY(f: Floor, x: number, z: number) {
  if (typeof f.y === "number") return f.y
  const t =
    f.axis === "x"
      ? (x - f.x[0]) / (f.x[1] - f.x[0])
      : (z - f.z[0]) / (f.z[1] - f.z[0])
  return f.y[0] + (f.y[1] - f.y[0]) * t
}

/** Height of the walkable floor at (x, z) that can be reached from `current`; later floors win where they overlap. */
export function surfaceHeight(
  x: number,
  z: number,
  current: number,
  floors: Floor[]
): number | null {
  let found: number | null = null
  for (const f of floors) {
    if (x < f.x[0] || x > f.x[1] || z < f.z[0] || z > f.z[1]) continue
    const y = floorY(f, x, z)
    if (Math.abs(y - current) < STEP) found = y
  }
  return found
}

/** The parts of `a` outside `b`, as up to four rectangles. */
export function subtract<T extends Rect>(a: T, b: Rect): T[] {
  const x0 = Math.max(a.x[0], b.x[0]),
    x1 = Math.min(a.x[1], b.x[1])
  const z0 = Math.max(a.z[0], b.z[0]),
    z1 = Math.min(a.z[1], b.z[1])
  if (x0 >= x1 || z0 >= z1) return [a]
  const parts: T[] = []
  if (a.x[0] < x0) parts.push({ ...a, x: [a.x[0], x0] })
  if (x1 < a.x[1]) parts.push({ ...a, x: [x1, a.x[1]] })
  if (a.z[0] < z0) parts.push({ ...a, x: [x0, x1], z: [a.z[0], z0] })
  if (z1 < a.z[1]) parts.push({ ...a, x: [x0, x1], z: [z1, a.z[1]] })
  return parts
}

/** Flat floors with the holes cut out; a stair floor is kept whole so its slope stays right. */
export function cutFloors(floors: Floor[], holes: Rect[]) {
  return floors.flatMap((f) => {
    if (typeof f.y !== "number") return [f]
    let parts = [f]
    for (const h of holes) parts = parts.flatMap((p) => subtract(p, h))
    return parts
  })
}

export function isBlocked(
  x: number,
  z: number,
  y: number,
  obstacles: Obstacle[]
) {
  return obstacles.some(
    (o) =>
      y + 0.15 < o.top &&
      y + 1.55 > o.bottom &&
      Math.abs(x - o.x) < o.w / 2 + 0.26 &&
      Math.abs(z - o.z) < o.d / 2 + 0.26
  )
}

export function levelName(y: number, z = 0) {
  if (z > HALL.length / 2) return "M block ground floor"
  if (y < -FLOOR_HEIGHT / 2) return "Ground floor"
  const level = Math.min(4, Math.floor(y / FLOOR_HEIGHT + 0.5) + 1)
  return `Level ${level}`
}

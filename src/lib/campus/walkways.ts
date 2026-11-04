import type { Floor, Vec2 } from "./types"

// Flat ends added past each flight so it overlaps the landing or floor it meets.
const LIP = 0.2

/** Walkable floors collected while the campus is built, raised by the builder's current base. */
export function createWalkways(base: () => number) {
  const floors: Floor[] = []
  const lift = (v: number) => v + base()

  function add(x: Vec2, z: Vec2, y: number | Vec2, axis?: "x" | "z") {
    floors.push({
      x,
      z,
      y: typeof y === "number" ? lift(y) : [lift(y[0]), lift(y[1])],
      axis,
    })
  }

  function flight(a: Vec2, b: Vec2, y0: number, y1: number, width: number) {
    const axis = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? "x" : "z"
    const i = axis === "x" ? 0 : 1
    const side: Vec2 = [a[1 - i] - width / 2, a[1 - i] + width / 2]
    const [lo, hi, ylo, yhi] =
      a[i] < b[i] ? [a[i], b[i], y0, y1] : [b[i], a[i], y1, y0]
    const span = (from: number, to: number): [Vec2, Vec2] =>
      axis === "x" ? [[from, to], side] : [side, [from, to]]
    add(...span(lo, hi), [ylo, yhi], axis)
    add(...span(lo - LIP, lo), ylo)
    add(...span(hi, hi + LIP), yhi)
  }

  return { floors, flat: add, flight }
}

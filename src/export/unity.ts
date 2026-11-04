import * as THREE from "three"
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js"
import { buildCampus, PLACES, subtract, type Obstacle } from "@/lib/campus"
import type { Floor, Vec2 } from "@/lib/campus/types"

declare global {
  interface Window {
    vmapsExport: () => Promise<string>
  }
}

const SLAB = 0.2
const MIN_SIZE = 0.01
const NO_SHADOW = "NoShadow"
const CLEARANCE = 1.95
const LEVEL = 0.05

type Rect = { x: Vec2; z: Vec2 }

function group(name: string, children: THREE.Object3D[]) {
  const g = new THREE.Group()
  g.name = name
  if (children.length) g.add(...children)
  return g
}

function rampHeight(f: Floor & { y: Vec2 }, t: number) {
  const range = f.axis === "x" ? f.x : f.z
  return f.y[0] + ((f.y[1] - f.y[0]) * (t - range[0])) / (range[1] - range[0])
}

function floorNode(f: Floor, r: Rect) {
  const node = new THREE.Object3D()
  const w = r.x[1] - r.x[0],
    d = r.z[1] - r.z[0]
  const cx = (r.x[0] + r.x[1]) / 2,
    cz = (r.z[0] + r.z[1]) / 2
  if (typeof f.y === "number") {
    node.position.set(cx, f.y, cz)
    node.scale.set(w, SLAB, d)
    return node
  }
  const ramp = f as Floor & { y: Vec2 }
  const span = f.axis === "x" ? r.x : r.z
  const y0 = rampHeight(ramp, span[0]),
    y1 = rampHeight(ramp, span[1])
  const run = span[1] - span[0],
    rise = y1 - y0
  const length = Math.hypot(run, rise),
    angle = Math.atan2(rise, run)
  node.position.set(cx, (y0 + y1) / 2, cz)
  if (f.axis === "x") {
    node.rotation.z = angle
    node.scale.set(length, SLAB, d)
  } else {
    node.rotation.x = -angle
    node.scale.set(w, SLAB, length)
  }
  return node
}

const heights = (f: Floor): Vec2 =>
  typeof f.y === "number" ? [f.y, f.y] : [Math.min(...f.y), Math.max(...f.y)]

// In Unity every floor is a slab, so a later floor too close above or below a flat one cuts it, as later floors win in surfaceHeight.
function clashes(f: Floor, later: Floor) {
  if (typeof f.y !== "number") return false
  const [lo, hi] = heights(later)
  const level = Math.abs(lo - f.y) < LEVEL && Math.abs(hi - f.y) < LEVEL
  return !level && lo < f.y + CLEARANCE && hi > f.y - CLEARANCE
}

function floorNodes(floors: Floor[]) {
  return floors.flatMap((f, i) => {
    let parts = [f]
    for (const later of floors.slice(i + 1))
      if (clashes(f, later)) parts = parts.flatMap((p) => subtract(p, later))
    return parts.map((r) => floorNode(f, r))
  })
}

function solidNode(o: Obstacle) {
  const node = new THREE.Object3D()
  node.position.set(o.x, (o.bottom + o.top) / 2, o.z)
  node.scale.set(
    Math.max(o.w, MIN_SIZE),
    Math.max(o.top - o.bottom, MIN_SIZE),
    Math.max(o.d, MIN_SIZE)
  )
  return node
}

function placeNodes() {
  return PLACES.map((p) => {
    const node = new THREE.Object3D()
    node.name = p.short
    node.position.set(...p.pos)
    const look = new THREE.Object3D()
    look.name = "Look"
    look.position.set(...p.target).sub(new THREE.Vector3(...p.pos))
    node.add(look)
    return node
  })
}

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let text = ""
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(text)
}

async function exportCampus() {
  const campus = buildCampus(new THREE.Scene())
  campus.main.name = "Main"
  campus.roof.name = "Roof"
  for (const g of [campus.main, campus.roof])
    g.traverse((o) => {
      if (o instanceof THREE.Mesh && !o.castShadow) o.name = NO_SHADOW
    })
  const root = group("Campus", [
    group("Visual", [campus.main, campus.roof]),
    group("Solids", campus.obstacles.map(solidNode)),
    group("Floors", floorNodes(campus.floors)),
    group("Places", placeNodes()),
  ])
  const glb = await new GLTFExporter().parseAsync(root, {
    binary: true,
    trs: true,
  })
  return toBase64(glb as ArrayBuffer)
}

window.vmapsExport = exportCampus

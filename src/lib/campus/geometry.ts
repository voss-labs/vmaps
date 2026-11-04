import * as THREE from "three"
import type { Vec2 } from "./types"

// Box UVs are scaled to metres so tiled textures keep their real size on any box.
export function metreBox(w: number, h: number, d: number) {
  const geo = new THREE.BoxGeometry(w, h, d)
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute
  const faces: Vec2[] = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ]
  for (let i = 0; i < 24; i++) {
    const [su, sv] = faces[Math.floor(i / 4)]
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv)
  }
  return geo
}

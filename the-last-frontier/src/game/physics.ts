import * as THREE from 'three'
import { G } from './g'
export interface Col { x: number; z: number; y0: number; y1: number; hx: number; hz: number; c: number; s: number; r: number; mat: string; walk?: boolean; off?: boolean; obj?: any; soft?: boolean; id?: number }
const CS = 14
export interface Hit { d: number; p: THREE.Vector3; n: THREE.Vector3; mat: string; col?: Col }
export class Phys {
  map = new Map<number, Col[]>(); q = 0
  key(i: number, j: number) { return (i + 512) * 2048 + (j + 512) }
  add(x: number, z: number, y0: number, y1: number, w: number, d: number, ry: number, mat: string, o: Partial<Col> = {}): Col {
    const c: Col = { x, z, y0, y1, hx: w / 2, hz: d / 2, c: Math.cos(ry), s: Math.sin(ry), r: Math.hypot(w, d) / 2, mat, ...o }
    const a = Math.floor((x - c.r) / CS), b = Math.floor((x + c.r) / CS), e = Math.floor((z - c.r) / CS), f = Math.floor((z + c.r) / CS)
    for (let i = a; i <= b; i++) for (let j = e; j <= f; j++) { const k = this.key(i, j); let l = this.map.get(k); if (!l) this.map.set(k, l = []); l.push(c) }
    return c
  }
  near(x: number, z: number, r: number, fn: (c: Col) => void | boolean) {
    const a = Math.floor((x - r) / CS), b = Math.floor((x + r) / CS), e = Math.floor((z - r) / CS), f = Math.floor((z + r) / CS); const q = ++this.q
    for (let i = a; i <= b; i++) for (let j = e; j <= f; j++) { const l = this.map.get(this.key(i, j)); if (l) for (const c of l) { if (c.off || c.id === q) continue; c.id = q; if (fn(c)) return } }
  }
  /** Highest standable surface at or below y+step. */
  ground(x: number, z: number, y: number, step = .55) {
    let g = G.terrain.height(x, z)
    this.near(x, z, .1, c => { if (!c.walk || c.y1 > y + step || c.y1 <= g) return; const dx = x - c.x, dz = z - c.z, lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c; if (Math.abs(lx) <= c.hx && Math.abs(lz) <= c.hz) g = c.y1 })
    return g
  }
  /** Push a vertical capsule out of nearby boxes and tree trunks. Returns true when it touched something. */
  resolve(p: THREE.Vector3, r: number, h: number, step = .5, out?: THREE.Vector3): boolean {
    let hit = false
    for (let it = 0; it < 2; it++) this.near(p.x, p.z, r + 1, c => {
      if (c.y1 <= p.y + step || c.y0 >= p.y + h) return
      const dx = p.x - c.x, dz = p.z - c.z, lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c
      const qx = Math.max(-c.hx, Math.min(c.hx, lx)), qz = Math.max(-c.hz, Math.min(c.hz, lz)); let nx = lx - qx, nz = lz - qz, d = Math.hypot(nx, nz)
      if (d >= r) return
      if (d > 1e-5) { nx /= d; nz /= d; d = r - d } else { const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz); if (px < pz) { nx = Math.sign(lx) || 1; nz = 0; d = px + r } else { nx = 0; nz = Math.sign(lz) || 1; d = pz + r } }
      const wx = nx * c.c + nz * c.s, wz = -nx * c.s + nz * c.c; p.x += wx * d; p.z += wz * d; hit = true; if (out) out.set(wx, 0, wz)
    })
    G.veg?.trunks(p.x, p.z, r + 1, (tx: number, tz: number, tr: number) => { const dx = p.x - tx, dz = p.z - tz, d = Math.hypot(dx, dz), m = tr + r; if (d < m && d > 1e-4) { p.x += dx / d * (m - d); p.z += dz / d * (m - d); hit = true; if (out) out.set(dx / d, 0, dz / d) } })
    return hit
  }
  ray(o: THREE.Vector3, d: THREE.Vector3, max: number, trees = true, soft = false): Hit | null {
    let best = max, n = new THREE.Vector3(0, 1, 0), mat = '', col: Col | undefined
    // terrain march
    let t = 0, prev = 0
    for (let i = 0; i < 160 && t < max; i++) { const y = o.y + d.y * t - G.terrain.height(o.x + d.x * t, o.z + d.z * t); if (y < 0) { let a = prev, b = t; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (o.y + d.y * m < G.terrain.height(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m } best = b; mat = 'soil'; G.terrain.normal(o.x + d.x * b, o.z + d.z * b, n); break } prev = t; t += Math.max(.6, y * .55) }
    const q = ++this.q, steps = Math.ceil(Math.min(best, max) / (CS * .5)); let lk = -1
    for (let i = 0; i <= steps; i++) { const tt = Math.min(best, i * CS * .5), ci = Math.floor((o.x + d.x * tt) / CS), cj = Math.floor((o.z + d.z * tt) / CS), k = this.key(ci, cj); if (k === lk) continue; lk = k
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (a && b) continue; const l = this.map.get(this.key(ci + a, cj + b)); if (!l) continue
        for (const c of l) { if (c.off || c.id === q || (c.soft && !soft)) continue; c.id = q
          const ox = o.x - c.x, oz = o.z - c.z, lx = ox * c.c - oz * c.s, lz = ox * c.s + oz * c.c, dx = d.x * c.c - d.z * c.s, dz = d.x * c.s + d.z * c.c
          let t0 = 0, t1 = best, ax = 0, sg = 1
          const sl = (p: number, v: number, lo: number, hi: number, axis: number) => { if (Math.abs(v) < 1e-8) return p >= lo && p <= hi; let a = (lo - p) / v, b = (hi - p) / v, s = -1; if (a > b) { const m = a; a = b; b = m; s = 1 } if (a > t0) { t0 = a; ax = axis; sg = s } if (b < t1) t1 = b; return t0 <= t1 }
          if (sl(lx, dx, -c.hx, c.hx, 1) && sl(o.y, d.y, c.y0, c.y1, 2) && sl(lz, dz, -c.hz, c.hz, 3) && t0 > 0 && t0 < best && ax) { best = t0; mat = c.mat; col = c; if (ax === 2) n.set(0, sg, 0); else { const nx = ax === 1 ? sg : 0, nz = ax === 3 ? sg : 0; n.set(nx * c.c + nz * c.s, 0, -nx * c.s + nz * c.c) } }
        } } }
    if (trees && G.veg) G.veg.rayTrunks(o, d, Math.min(best, 120), (tt: number, tx: number, tz: number) => { if (tt < best) { best = tt; mat = 'wood'; col = undefined; n.set(o.x + d.x * tt - tx, 0, o.z + d.z * tt - tz).normalize() } })
    if (!mat) return null
    return { d: best, p: new THREE.Vector3(o.x + d.x * best, o.y + d.y * best, o.z + d.z * best), n, mat, col }
  }
  clear(a: THREE.Vector3, b: THREE.Vector3, trees = false) { const d = b.clone().sub(a), l = d.length(); d.divideScalar(l || 1); const h = this.ray(a, d, l - .15, trees); return !h }
}

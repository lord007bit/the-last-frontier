import * as THREE from 'three'
import { G, V, clamp, rnd } from './g'
import { WEAPONS, type WeaponDef } from './items'
export interface Actor { pos: THREE.Vector3; h: number; team: 'p' | 'e' | 'n'; dead: boolean; down?: boolean; crouched?: boolean; hit(d: number, head: boolean, by: any, dir: THREE.Vector3): void; vel?: THREE.Vector3 }
const t1 = V(), t2 = V()
/** Ray against a standing capsule approximated by a head sphere and a body cylinder. */
export function rayActor(o: THREE.Vector3, d: THREE.Vector3, a: Actor, max: number): { t: number; head: boolean } | null {
  const h = a.h * (a.crouched ? .7 : 1), hx = a.pos.x - o.x, hz = a.pos.z - o.z; const tm = hx * d.x + hz * d.z; const hl = d.x * d.x + d.z * d.z; if (hl < 1e-4) return null; const t = tm / hl; if (t < 0 || t > max) return null
  const px = o.x + d.x * t - a.pos.x, pz = o.z + d.z * t - a.pos.z, r = Math.hypot(px, pz), y = o.y + d.y * t - a.pos.y; if (y > h - .26 && y < h + .05 && r < .17) return { t, head: true }; if (r < .3 && y > 0 && y < h - .2) return { t: t - .2, head: false }; return null
}
export class Combat {
  spread(d: THREE.Vector3, s: number) { return d.clone().add(t1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(s)).normalize() }
  fire(by: any, o: THREE.Vector3, dir: THREE.Vector3, w: WeaponDef, k: { dmg?: number; spread?: number; muzzle?: THREE.Vector3; supp?: boolean } = {}) {
    const mz = k.muzzle ?? o; G.audio.play(k.supp ? 'supp' : w.sfx, { p: by === G.player ? undefined : mz, v: by === G.player ? .55 : .9, ref: k.supp ? 5 : 22, bus: 'sfx' }); G.fx.muzzle(mz, dir, k.supp ? .35 : w.pellets ? 1.5 : 1); if (rnd() < .5) G.audio.play('casing', { p: mz, v: .15, delay: .35 })
    let hitA: any = null, head = false, killed = false; const n = w.pellets ?? 1, acc = new Map<any, { d: number; h: boolean; p: THREE.Vector3 }>()
    for (let i = 0; i < n; i++) { const d = this.spread(dir, k.spread ?? w.spread), H = G.phys.ray(o, d, w.range * 1.4); let mt = H ? H.d : w.range * 1.4, A: any = null, hd = false, ve: any = null
      for (const a of G.actors as Actor[]) { if (a === by || a.dead || (a.team === by.team && a.team !== 'n') || (a.team === 'n')) continue; if (by.team === 'p' && a.team === 'p') continue; const q = rayActor(o, d, a, mt); if (q) { mt = q.t; A = a; hd = q.head } }
      for (const v of G.vehicles) { if (v === by.veh || v.dead) continue; const q = v.ray(o, d, mt); if (q < mt) { mt = q; ve = v; A = null } }
      const e = t2.copy(o).addScaledVector(d, mt).clone(); if (!w.pellets || i % 3 === 0) G.fx.tracer(mz, e); const fall = clamp(1.25 - mt / w.range * .75, .35, 1), dm = (k.dmg ?? w.dmg) * fall
      if (ve) { G.fx.impact(e, d.clone().negate(), 'metal'); ve.damage(dm * .55, by) } else if (A) { G.fx.impact(e, d.clone().negate(), 'flesh'); const q = acc.get(A) ?? { d: 0, h: false, p: e }; q.d += dm * (hd ? 2.6 : 1); q.h ||= hd; acc.set(A, q) } else if (H) { const c = H.col?.obj?.crate; if (c) G.world.hitCrate(c, dm, by); if (i < 4) G.fx.impact(H.p, H.n, H.mat === 'soil' && G.terrain.snowAt(H.p.y) > .6 ? 'snow' : H.mat) }
    }
    for (const [a, q] of acc) { const was = a.dead; a.hit(q.d, q.h, by, dir); hitA = a; head ||= q.h; if (!was && a.dead) killed = true } if (by === G.player && hitA) { G.hud.hit(killed ? 2 : head ? 1 : 0); if (killed) G.audio.play('hitflesh', { v: .6 }) }
    this.noise(o, k.supp ? 16 : 95, by); return hitA
  }
  noise(p: THREE.Vector3, r: number, by: any) { if (by?.team !== 'p') return; for (const e of G.enemies) if (!e.dead) { const d = e.pos.distanceTo(p); if (d < r) e.hear(p, d < r * .55) } }
  blast(p: THREE.Vector3, r: number, dmg: number, by: any) { for (const a of G.actors as Actor[]) { if (a.dead) continue; const d = a.pos.distanceTo(p); if (d > r) continue; if (by && a.team === by.team && a !== by && a.team === 'p') continue; const from = p.clone().setY(p.y + .6), to = a.pos.clone().setY(a.pos.y + .9); const blk = !G.phys.clear(from, to); a.hit(dmg * (1 - d / r) * (blk ? .25 : 1) * (a === G.player ? .55 : 1), false, by, to.sub(from).normalize()) } for (const c of G.world.crates) if (!c.dead && Math.hypot(c.x - p.x, c.z - p.z) < r * .8) G.world.hitCrate(c, dmg, by); for (const v of G.vehicles) { const d = v.pos.distanceTo(p); if (d < r + 2) v.damage(dmg * 1.4 * (1 - d / (r + 2)), by) } this.noise(p, 130, G.player) }
  static def(id: string) { return WEAPONS[id] }
}

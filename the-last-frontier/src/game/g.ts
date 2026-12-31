import * as THREE from 'three'
import type { WorldData } from './world'
// Shared runtime context. Systems register themselves here so they can reach one another without import cycles.
export const G: any = { time: 0, dt: 0, playing: false, scene: null, camera: null, wd: null as WorldData | null, enemies: [], npcs: [], vehicles: [], comps: {}, settings: null, S: null }
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt))
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const wrap = (a: number) => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI }
export const dampA = (a: number, b: number, l: number, dt: number) => a + wrap(b - a) * (1 - Math.exp(-l * dt))
export const rnd = (a = 1, b?: number) => b === undefined ? Math.random() * a : a + Math.random() * (b - a)
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]
export const d2 = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz)
export const lineHash = (l: readonly string[]) => { let a = 5381; const s = l[0] + '|' + l[1]; for (let i = 0; i < s.length; i++) a = ((a * 33) ^ s.charCodeAt(i)) >>> 0; return a.toString(36) }

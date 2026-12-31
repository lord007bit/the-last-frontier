import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder)
const cache = new Map<string, Promise<GLTF>>(), ready = new Map<string, GLTF>()
export const loadGLB = (u: string) => { let p = cache.get(u); if (!p) { p = L.loadAsync(u).then(g => { ready.set(u, g); return g }); cache.set(u, p) } return p }
export const clips: Record<string, THREE.AnimationClip> = {}, upper: Record<string, THREE.AnimationClip> = {}, lower: Record<string, THREE.AnimationClip> = {}
const UP = /^(Spine1|Spine2|Neck|Head|LeftShoulder|LeftArm|LeftForeArm|LeftHand|RightShoulder|RightArm|RightForeArm|RightHand|WeaponR)/
export let hipsRest = .9736
export async function loadAnims() {
  const g = await loadGLB('/models/char/anims.glb'); const have = new Set<string>(); g.scene.traverse(o => have.add(o.name)); const h = g.scene.getObjectByName('Hips'); if (h) hipsRest = h.position.y
  for (const c of g.animations) { c.tracks = c.tracks.filter(t => { const n = t.name.split('.')[0]; return !/Phone/.test(n) }); clips[c.name] = c; upper[c.name] = new THREE.AnimationClip(c.name + '#u', c.duration, c.tracks.filter(t => UP.test(t.name))); lower[c.name] = new THREE.AnimationClip(c.name + '#l', c.duration, c.tracks.filter(t => !UP.test(t.name))) }
}
export const charReady = (id: string) => ready.has(`/models/char/${id}.glb`)
export const preload = (ids: string[]) => Promise.all(ids.map(i => loadGLB(`/models/char/${i}.glb`)))
export function makeChar(id: string) { const u = `/models/char/${id}.glb`, g = ready.get(u); if (!g) throw new Error('char not loaded ' + id); const o = clone(g.scene) as THREE.Group; return o }
const cm = new Map<string, THREE.Material>()
export function model(u: string) { const g = ready.get(u); if (!g) throw new Error('model not loaded ' + u); const o = g.scene.clone(true); o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material.transparent) m.castShadow = false; const k = u + m.material.name + m.name; if (!cm.has(k)) cm.set(k, m.material) } }); return o }
export const VEH_IDS: Record<string, string> = { pickup: 'midsize_pickup', jeep: 'light_4x4', truck: 'troop_truck', ambulance: 'ambulance', boxtruck: 'box_truck', tanker: 'tanker_truck', bike: 'trail_bike', adv: 'adventure_bike', apc: 'apc_6x6', suv: 'large_suv', bus: 'school_bus', heli: 'transport_helicopter' }
export const loadStatic = () => Promise.all([...Object.values(VEH_IDS).map(v => loadGLB(`/models/veh/${v}.glb`)), ...['akm', 'colt_m4a1', 'fn_minimi', 'fn_scar_h', 'glock_17', 'hk_mp5a3', 'sks', 'svd_dragunov', 'remington_700', 'remington_870', 'm67', 'kabar', 'hatchet'].map(w => loadGLB(`/models/wep/${w}.glb`)), ...['rock1', 'rock2', 'rock3'].map(r => loadGLB(`/models/tree/${r}.glb`))])

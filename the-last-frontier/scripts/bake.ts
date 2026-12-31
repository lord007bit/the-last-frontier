import fs from 'node:fs'
import { createRequire } from 'node:module'
import { SIZE, N, CELL, HMAX, PLACES, ROADS, RIVER, LAKE, RAIL, sample, mulberry } from '../src/game/world.ts'
const sharp = createRequire('/tmp/b/')('sharp')
const R = mulberry(77), P = Array.from({ length: 512 }, () => R())
const h2 = (x: number, y: number) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * f * (f * (f * 6 - 15) + 10); g = g * g * g * (g * (g * 6 - 15) + 10); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g }
const fbm = (x: number, y: number, o: number) => { let a = .5, s = 0, t = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); t += a; a *= .5; const X = x * 1.6 - y * 1.2 + 17.3; y = x * 1.2 + y * 1.6 + 9.1; x = X } return s / t }
const ridge = (x: number, y: number, o: number) => { let a = .5, s = 0, t = 0, w = 1; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(vn(x, y) * 2 - 1); v = v * v * w; w = Math.min(1, v * 1.8); s += a * v; t += a; a *= .5; const X = x * 1.6 - y * 1.2 + 3.7; y = x * 1.2 + y * 1.6 + 7.7; x = X } return s / t }
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const H = new Float32Array(N * N)
const wx = (i: number) => (i + .5) * CELL - SIZE / 2
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = wx(i), z = wx(j)
  const q = fbm(x / 600 + 5, z / 600 + 9, 3) * 220 - 110, X = x + q, Z = z + fbm(x / 500 + 31, z / 500 + 2, 3) * 200 - 100
  const north = ss(-450, -1500, Z), west = ss(-800, -1700, X), east = ss(1050, 1750, X), south = ss(1250, 1750, Z)
  const rim = ss(1350, 1780, Math.max(Math.abs(x), Math.abs(z)))
  const m = Math.min(1, north * .95 + west * .7 + east * .6 + south * .55 + rim * .8)
  let h = 62 + fbm(x / 420, z / 420, 5) * 60 + Math.max(0, x) * .018 - Math.max(0, z) * .012
  h += north * 95 + ss(-200, -900, Z) * 45
  h += m * (ridge(X / 640 + 3, Z / 640 + 1, 7) * 430 + 40)
  h += ss(.45, .8, fbm(x / 700 + 40, z / 700 + 40, 3)) * 60 * (1 - m)
  H[j * N + i] = h
}
// droplet erosion
{ const rnd = mulberry(5); const drops = 520000
  for (let d = 0; d < drops; d++) { let x = rnd() * (N - 3) + 1, y = rnd() * (N - 3) + 1, dx = 0, dy = 0, sp = 1, wa = 1, se = 0
    for (let l = 0; l < 44; l++) { const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * N + i
      const a = H[k], b = H[k + 1], c = H[k + N], e = H[k + N + 1]
      const gx = (b - a) * (1 - v) + (e - c) * v, gy = (c - a) * (1 - u) + (e - b) * u, h = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + e * u * v
      dx = dx * .06 - gx * .94; dy = dy * .06 - gy * .94; const ln = Math.hypot(dx, dy); if (ln < 1e-6) break; dx /= ln; dy /= ln; x += dx; y += dy
      if (x < 1 || y < 1 || x >= N - 2 || y >= N - 2) break
      const i2 = x | 0, j2 = y | 0, u2 = x - i2, v2 = y - j2, k2 = j2 * N + i2
      const nh = H[k2] * (1 - u2) * (1 - v2) + H[k2 + 1] * u2 * (1 - v2) + H[k2 + N] * (1 - u2) * v2 + H[k2 + N + 1] * u2 * v2, dh = nh - h
      const cap = Math.max(-dh * sp * wa * 3.2, .02)
      if (se > cap || dh > 0) { const dp = dh > 0 ? Math.min(dh, se) : (se - cap) * .25; se -= dp; H[k] += dp * (1 - u) * (1 - v); H[k + 1] += dp * u * (1 - v); H[k + N] += dp * (1 - u) * v; H[k + N + 1] += dp * u * v }
      else { const er = Math.min((cap - se) * .28, -dh, 1.4); se += er; H[k] -= er * (1 - u) * (1 - v); H[k + 1] -= er * u * (1 - v); H[k + N] -= er * (1 - u) * v; H[k + N + 1] -= er * u * v }
      sp = Math.sqrt(Math.max(.01, sp * sp - dh * .35)); wa *= .985 } } }
const at = (x: number, z: number) => { const fx = Math.max(0, Math.min(N - 1.001, (x + SIZE / 2) / CELL - .5)), fz = Math.max(0, Math.min(N - 1.001, (z + SIZE / 2) / CELL - .5)); const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v }
const avg = (x: number, z: number, r: number) => { let s = 0, n = 0; for (let a = 0; a < 24; a++) for (const q of [.2, .5, .8]) { s += at(x + Math.cos(a) * r * q, z + Math.sin(a) * r * q); n++ } return s / n }
// river levels: monotonic
const rs = sample(RIVER, 8); const lv: number[] = []; let cur = 1e9
for (const p of rs) { let mn = 1e9; for (let a = 0; a < 16; a++) for (const q of [14, 34, 58]) mn = Math.min(mn, at(p[0] + Math.cos(a * .393) * q, p[1] + Math.sin(a * .393) * q)); cur = Math.min(cur, mn - 1.5); lv.push(cur) }
const lakeY = Math.min(cur - 1, avg(LAKE.x, LAKE.z, 170) - 9)
for (let k = 0; k < 60; k++) for (let i = 1; i < lv.length - 1; i++) lv[i] = Math.min(lv[i - 1], (lv[i - 1] + lv[i] + lv[i + 1]) / 3)
for (let i = 0; i < lv.length; i++) { const t = ss(lv.length - 25, lv.length - 1, i); lv[i] = lv[i] * (1 - t) + lakeY * t }
for (let i = 1; i < lv.length; i++) lv[i] = Math.min(lv[i], lv[i - 1])
const rw = rs.map((_, i) => 8 + i / rs.length * 7)
const riverAt = (x: number, z: number) => { let b = 1e9, k = 0; for (let i = 0; i < rs.length; i++) { const d = (rs[i][0] - x) ** 2 + (rs[i][1] - z) ** 2; if (d < b) { b = d; k = i } } return { d: Math.sqrt(b), y: lv[k], w: rw[k] } }
// settle platforms
const py: Record<string, number> = {}
for (const p of PLACES) { let y = avg(p.x, p.z, p.r); const r = riverAt(p.x, p.z); if (r.d < p.r + 90) y = Math.max(y, r.y + 5); const dl = Math.hypot(p.x - LAKE.x, p.z - LAKE.z); if (dl < 500) y = Math.max(y, lakeY + 6); py[p.id] = y }
const flat = () => { for (const p of PLACES) { const R2 = p.r * 1.9; for (let j = 0; j < N; j++) { const z = wx(j); if (Math.abs(z - p.z) > R2) continue; for (let i = 0; i < N; i++) { const x = wx(i), d = Math.hypot(x - p.x, z - p.z); if (d > R2) continue; const t = 1 - ss(p.r * .95, R2, d); const k = j * N + i; const tgt = py[p.id] + (fbm(x / 60, z / 60, 2) - .5) * 1.6; H[k] += (tgt - H[k]) * t } } } }
flat()
// road profiles
const roadS = ROADS.map(r => ({ id: r.id, w: r.w, trail: !!r.trail, s: sample(r.pts, 6), y: [] as number[] }))
const anchor = (x: number, z: number) => { for (const p of PLACES) if (Math.hypot(p.x - x, p.z - z) < p.r * .85) return py[p.id]; return null }
for (const r of roadS) { r.y = r.s.map(p => at(p[0], p[1])); const fix = r.s.map(p => anchor(p[0], p[1]))
  for (let k = 0; k < 420; k++) { for (let i = 1; i < r.y.length - 1; i++) r.y[i] = fix[i] ?? (r.y[i - 1] + r.y[i + 1]) / 2 * .92 + r.y[i] * .08; fix.forEach((f, i) => { if (f !== null) r.y[i] = f }) ; r.s.forEach((p, i) => { const q = riverAt(p[0], p[1]); if (q.d < q.w + 16) r.y[i] = Math.max(r.y[i], q.y + 5) }) } }
// river + lake carve
const carve = () => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = wx(i), z = wx(j), k = j * N + i; const dl = Math.hypot(x - LAKE.x, (z - LAKE.z) * 1.25) + (fbm(x / 80, z / 80, 3) - .5) * 60
  if (dl < LAKE.r * 1.9) { const t = ss(LAKE.r * 1.8, LAKE.r, dl); const bed = lakeY - 9 * ss(LAKE.r, LAKE.r * .5, dl); H[k] = Math.min(H[k], H[k] * (1 - t) + bed * t) }
  let b = 1e9, q = 0; for (let m = 0; m < rs.length; m += 1) { const dx = rs[m][0] - x; if (Math.abs(dx) > 95) continue; const d = dx * dx + (rs[m][1] - z) ** 2; if (d < b) { b = d; q = m } } if (b > 95 * 95) continue
  const d = Math.sqrt(b) + (vn(x / 14, z / 14) - .5) * 5, w = rw[q]; const bed = lv[q] - 2.6
  if (d < w) H[k] = Math.min(H[k], bed + (d / w) ** 2 * 2.2); else { const t = ss(w + 34, w, d); H[k] = Math.min(H[k], lv[q] - .4 + (H[k] - lv[q] + .4) * (1 - t) + (d - w) * .12) } } }
const mask = new Uint8Array(N * N * 4)
const roadPass = () => { const best = new Float32Array(N * N).fill(1e9), by = new Float32Array(N * N), bw = new Float32Array(N * N)
  for (const r of roadS) for (let s = 0; s < r.s.length - 1; s++) for (let t = 0; t < 1; t += .34) { const x = r.s[s][0] + (r.s[s + 1][0] - r.s[s][0]) * t, z = r.s[s][1] + (r.s[s + 1][1] - r.s[s][1]) * t, y = r.y[s] + (r.y[s + 1] - r.y[s]) * t
    const ci = (x + SIZE / 2) / CELL - .5, cj = (z + SIZE / 2) / CELL - .5, rad = 9; for (let j = Math.max(0, cj - rad | 0); j <= Math.min(N - 1, cj + rad); j++) for (let i = Math.max(0, ci - rad | 0); i <= Math.min(N - 1, ci + rad); i++) { const d = Math.hypot(wx(i) - x, wx(j) - z), k = j * N + i; if (d < best[k]) { best[k] = d; by[k] = y; bw[k] = r.w } } }
  for (let k = 0; k < N * N; k++) { if (best[k] > 34) continue; const x = wx(k % N), z = wx(k / N | 0), rv = riverAt(x, z); if (rv.d < rv.w + 5) continue; const t = 1 - ss(bw[k] * .62 + 1.5, bw[k] * .62 + 22, best[k]); H[k] += (by[k] - H[k]) * t; mask[k * 4] = Math.max(mask[k * 4], 255 * (1 - ss(bw[k] * .42, bw[k] * .42 + 3.2, best[k]))) } }
carve(); roadPass()
// bridges
const bridges: any[] = []
for (const r of roadS) { let a = -1; for (let i = 0; i < r.s.length; i++) { const q = riverAt(r.s[i][0], r.s[i][1]); const inn = q.d < q.w + 7; if (inn && a < 0) a = i; if (!inn && a >= 0) { const s = Math.max(0, a - 2), e = Math.min(r.s.length - 1, i + 1); const A = r.s[s], B = r.s[e], y = Math.max(r.y[s], r.y[e]); for (let m = s - 6; m <= e + 6; m++) if (r.y[m] !== undefined) { r.y[m] = y } bridges.push({ x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, ry: Math.atan2(B[0] - A[0], B[1] - A[1]), len: Math.hypot(B[0] - A[0], B[1] - A[1]) + 5, w: r.w + 1.5, y }); a = -1 } } }
roadPass(); roadPass()
// masks: g forest, b wear/dirt, a wet
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = wx(i), z = wx(j); const sl = Math.hypot(H[k + (i < N - 1 ? 1 : 0)] - H[k - (i ? 1 : 0)], H[k + (j < N - 1 ? N : 0)] - H[k - (j ? N : 0)]) / (2 * CELL)
  let f = ss(.42, .6, fbm(x / 260 + 8, z / 260 + 3, 4) + ss(380, 720, x) * ss(1150, 750, z) * .17 + (H[k] > 130 && H[k] < 300 ? .1 : 0) - (Math.hypot(x, z - 100) < 420 ? .12 : 0)); f *= 1 - ss(.75, 1.1, sl); f *= 1 - ss(330, 420, H[k])
  let wear = 0; for (const p of PLACES) { const d = Math.hypot(x - p.x, z - p.z); f *= ss(p.r * .92, p.r * 1.25, d); wear = Math.max(wear, (1 - ss(p.r * .5, p.r * 1.05, d)) * (.45 + .55 * fbm(x / 18, z / 18, 3))) }
  if (mask[k * 4] > 4) f = 0; const q = riverAt(x, z); if (q.d < q.w + 4) f = 0; const dl = Math.hypot(x - LAKE.x, (z - LAKE.z) * 1.25); if (dl < LAKE.r * 1.15 || H[k] < lakeY + 1) f = 0
  mask[k * 4 + 1] = f * 255; mask[k * 4 + 2] = wear * 255; mask[k * 4 + 3] = 255 * Math.max(1 - ss(q.w, q.w + 16, q.d), 1 - ss(LAKE.r, LAKE.r * 1.5, dl)) }
const u = new Uint16Array(N * N); for (let k = 0; k < N * N; k++) u[k] = Math.max(0, Math.min(65535, H[k] / HMAX * 65535))
const { gzipSync } = await import('node:zlib'); fs.writeFileSync('public/world/height.dat', gzipSync(Buffer.from(u.buffer), { level: 9 })); fs.writeFileSync('public/world/mask.dat', gzipSync(mask, { level: 9 }))
const railS = sample(RAIL, 8); const ry = railS.map(p => at(p[0], p[1])); for (let k = 0; k < 40; k++) for (let i = 1; i < ry.length - 1; i++) ry[i] = (ry[i - 1] + ry[i + 1]) / 2
const f1 = (v: number) => Math.round(v * 100) / 100
fs.writeFileSync('public/world/world.json', JSON.stringify({ roads: roadS.map(r => ({ id: r.id, w: r.w, trail: r.trail, pts: r.s.map((p, i) => [f1(p[0]), f1(p[1]), f1(r.y[i])]) })), river: rs.map((p, i) => [f1(p[0]), f1(p[1]), f1(lv[i]), f1(rw[i])]), lakeY: f1(lakeY), bridges: bridges.map(b => ({ ...b, x: f1(b.x), z: f1(b.z), y: f1(b.y), len: f1(b.len) })), places: py, rail: railS.map((p, i) => [f1(p[0]), f1(p[1]), f1(at(p[0], p[1]))]) }))
// map image
const im = Buffer.alloc(N * N * 3); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; const dx = H[k - (i ? 1 : 0)] - H[k + (i < N - 1 ? 1 : 0)], dz = H[k - (j ? N : 0)] - H[k + (j < N - 1 ? N : 0)]; const l = Math.hypot(dx, dz, 2 * CELL); let sh = (dx * .55 + dz * .55 + 2 * CELL * .62) / l; sh = .35 + .8 * Math.max(0, sh)
  const s = ss(225, 320, H[k]); let c = [92 + s * 110, 101 + s * 108, 96 + s * 118]; const f = mask[k * 4 + 1] / 255; c = [c[0] * (1 - f * .38), c[1] * (1 - f * .26), c[2] * (1 - f * .34)]
  const con = Math.abs(((H[k] / 25) % 1) - .5) > .47 ? .86 : 1; c = c.map(v => v * sh * con); const x = wx(i), z = wx(j), q = riverAt(x, z); if (q.d < q.w || (H[k] < lakeY && Math.hypot(x - LAKE.x, z - LAKE.z) < 330)) c = [48, 74, 92]
  const r = mask[k * 4] / 255; c = c.map((v, a) => v * (1 - r) + [214, 206, 190][a] * r); im.set(c.map(v => Math.max(0, Math.min(255, v))), k * 3) }
await sharp(im, { raw: { width: N, height: N, channels: 3 } }).webp({ quality: 84 }).toFile('public/world/map.webp')
await sharp('public/world/map.webp').jpeg().toFile('/tmp/b/out/map.jpg')
console.log('lake', lakeY, 'riv', lv[0], lv[lv.length - 1], bridges, py, 'spawn', at(-1560, -655), 'max', Math.max(...H.subarray(0, 60000)))

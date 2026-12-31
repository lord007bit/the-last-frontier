import * as THREE from 'three'
import { G, clamp, ss } from './g'
import { SIZE, N, CELL, HMAX, type WorldData } from './world'
const loadBin = async (u: string) => { const r = await fetch(u); const b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return b }
export const loadTex = (u: string, srgb = true, rep = true) => new Promise<THREE.Texture>((ok, no) => new THREE.TextureLoader().load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ok(t) }, undefined, no))
async function arrayTex(files: string[], size: number, srgb: boolean) {
  const data = new Uint8Array(size * size * 4 * files.length), cv = document.createElement('canvas'); cv.width = cv.height = size; const cx = cv.getContext('2d', { willReadFrequently: true })!
  for (let i = 0; i < files.length; i++) { const im = await loadTex(files[i]); cx.drawImage(im.image as any, 0, 0, size, size); data.set(cx.getImageData(0, 0, size, size).data, i * size * size * 4); im.dispose() }
  const t = new THREE.DataArrayTexture(data, size, size, files.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 6; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t
}
export class Terrain {
  H = new Float32Array(N * N); M = new Uint8Array(0); mesh = new THREE.Group(); chunks: { m: THREE.Mesh; x: number; z: number; l: number }[] = []; idx: THREE.BufferAttribute[] = []
  uni: any = {}; htex!: THREE.DataTexture; mtex!: THREE.DataTexture; mat!: THREE.MeshStandardMaterial; water: THREE.Mesh[] = []; wmat!: THREE.MeshStandardMaterial; wd!: WorldData
  async load() {
    const [h, m, wd] = await Promise.all([loadBin('/world/height.dat'), loadBin('/world/mask.dat'), fetch('/world/world.json').then(r => r.json())])
    const u = new Uint16Array(h); for (let i = 0; i < u.length; i++) this.H[i] = u[i] / 65535 * HMAX
    this.M = new Uint8Array(m); this.wd = G.wd = wd
    this.htex = new THREE.DataTexture(this.H, N, N, THREE.RedFormat, THREE.FloatType); this.htex.needsUpdate = true
    this.mtex = new THREE.DataTexture(this.M, N, N, THREE.RGBAFormat); this.mtex.magFilter = this.mtex.minFilter = THREE.LinearFilter; this.mtex.needsUpdate = true
    const nd = new Uint8Array(N * N * 4), H = this.H
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; const x = (H[k - (i ? 1 : 0)] - H[k + (i < N - 1 ? 1 : 0)]) / (2 * CELL), z = (H[k - (j ? N : 0)] - H[k + (j < N - 1 ? N : 0)]) / (2 * CELL), l = 1 / Math.hypot(x, 1, z); nd[k * 4] = (x * l * .5 + .5) * 255; nd[k * 4 + 1] = (l * .5 + .5) * 255; nd[k * 4 + 2] = (z * l * .5 + .5) * 255; nd[k * 4 + 3] = 255 }
    const ntex = new THREE.DataTexture(nd, N, N, THREE.RGBAFormat); ntex.magFilter = THREE.LinearFilter; ntex.minFilter = THREE.LinearMipmapLinearFilter; ntex.generateMipmaps = true; ntex.anisotropy = 8; ntex.needsUpdate = true
    const F = ['grass', 'forest', 'rock', 'gravel']; const hi = G.settings.quality !== 'low'
    const alb = await arrayTex(F.map(f => `/tex/${f}.webp`), hi ? 1024 : 512, true), nor = await arrayTex(F.map(f => `/tex/${f}_n.webp`), 512, false)
    this.uni = { uHN: { value: ntex }, uMk: { value: this.mtex }, uAlb: { value: alb }, uNor: { value: nor }, uSnowL: { value: 245 }, uSnowC: { value: 0 }, uWet: { value: 0 } }
    this.buildMesh(); this.buildWater(await loadTex('/tex/rock_n.webp', false))
  }
  height(x: number, z: number) { const fx = clamp((x + SIZE / 2) / CELL - .5, 0, N - 1.001), fz = clamp((z + SIZE / 2) / CELL - .5, 0, N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i, H = this.H; return u + v <= 1 ? H[k] + (H[k + 1] - H[k]) * u + (H[k + N] - H[k]) * v : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - u) + (H[k + 1] - H[k + N + 1]) * (1 - v) }
  normal(x: number, z: number, o = new THREE.Vector3()) { const e = 1.6; return o.set(this.height(x - e, z) - this.height(x + e, z), 2 * e, this.height(x, z - e) - this.height(x, z + e)).normalize() }
  mask(x: number, z: number, c: number) { const i = clamp((x + SIZE / 2) / CELL, 0, N - 1) | 0, j = clamp((z + SIZE / 2) / CELL, 0, N - 1) | 0; return this.M[(j * N + i) * 4 + c] / 255 }
  waterY(x: number, z: number) { const wd = this.wd; let b = 1e9, y = -1e9; if (Math.hypot(x + 740, z - 890) < 310) y = wd.lakeY; if (this.mask(x, z, 3) < .3) return y; for (const r of wd.river) { const d = (r[0] - x) ** 2 + (r[1] - z) ** 2; if (d < b) { b = d; if (d < (r[3] + 10) ** 2) y = Math.max(r[2], y) } } return y }
  surface(x: number, z: number, y: number) { if (this.mask(x, z, 0) > .45) return 'road'; if (y > this.uni.uSnowL.value + 8 || this.uni.uSnowC.value > .5) return 'snow'; if (this.mask(x, z, 2) > .5) return 'dirt'; return this.mask(x, z, 1) > .4 ? 'forest' : 'grass' }
  buildMesh() {
    const uni = this.uni
    const mat = this.mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 })
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, uni)
      s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader = `precision highp sampler2DArray;varying vec3 vWP;uniform sampler2D uHN,uMk;uniform sampler2DArray uAlb,uNor;uniform float uSnowL,uSnowC,uWet;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec4 gW;float gSnow,gR;vec3 gN;vec3 ta(vec2 uv,float l){return mix(texture(uAlb,vec3(uv,l)).rgb,texture(uAlb,vec3(uv.yx*.21+.37,l)).rgb,.42);}` + s.fragmentShader
        .replace('#include <map_fragment>', `
 vec2 tuv=vWP.xz/${SIZE.toFixed(1)}+.5;gN=normalize(texture(uHN,tuv).xyz*2.-1.);vec4 mk=texture(uMk,tuv);
 float nz=vn(vWP.xz*.09)*.6+vn(vWP.xz*.53)*.4,sl=1.-gN.y;float rk=smoothstep(.2,.36,sl+(nz-.5)*.16);
 float rd=smoothstep(.25,.7,mk.r+(nz-.5)*.35),we=mk.b*smoothstep(.3,.7,nz+mk.b*.35),fo=smoothstep(.2,.65,mk.g+(nz-.5)*.4);
 float gv=max(max(rd,we*.85),smoothstep(.55,.95,mk.a+(nz-.5)*.4));gW=vec4(0);gW.w=gv*(1.-rk*.6);gW.z=rk*(1.-gW.w);float rs=1.-gW.w-gW.z;gW.y=rs*fo;gW.x=rs*(1.-fo);
 vec2 u1=vWP.xz*.21;vec3 c=vec3(0);
 if(gW.x>.01)c+=gW.x*ta(u1,0.)*vec3(.9,.92,.82)*(.82+.36*vn(vWP.xz*.021));if(gW.y>.01)c+=gW.y*ta(u1,1.)*.92;if(gW.w>.01)c+=gW.w*ta(u1*1.1,3.)*mix(vec3(.82,.76,.68),vec3(.95,.93,.9),rd);
 vec2 ur=mix(vWP.xy,vWP.zy,smoothstep(.35,.65,abs(gN.x)/(abs(gN.x)+abs(gN.z)+.001)))*.085;if(gW.z>.01)c+=gW.z*mix(ta(vWP.xz*.085,2.),ta(ur,2.),smoothstep(.3,.55,sl))*(.75+.4*vn(vec2(vWP.y*.12,nz)));
 gSnow=clamp(smoothstep(uSnowL-40.,uSnowL+38.,vWP.y+(nz-.5)*56.)+uSnowC,0.,1.)*smoothstep(.5,.24,sl+(nz-.5)*.2);gSnow*=1.-rd*.42;
 c=mix(c,vec3(.80,.85,.92)*(.9+.12*nz),gSnow);c*=mix(1.,.62,uWet*(1.-gSnow));c*=mix(1.,.7,mk.a*.7);diffuseColor.rgb=c;gR=mix(mix(.96,.93,gW.z),.55,uWet*(1.-gSnow)*(.45+.55*rd));gR=mix(gR,.62,gSnow);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <normal_fragment_maps>', `vec3 tn=vec3(0);vec2 a1=vWP.xz*.21;tn+=gW.x*(texture(uNor,vec3(a1,0.)).xyz*2.-1.);tn+=gW.y*(texture(uNor,vec3(a1,1.)).xyz*2.-1.);tn+=gW.z*(texture(uNor,vec3(ur,2.)).xyz*2.-1.)*1.7;tn+=gW.w*(texture(uNor,vec3(a1*1.1,3.)).xyz*2.-1.);tn*=1.-gSnow*.72;vec3 wn2=normalize(vec3(gN.x+tn.x*.75,gN.y,gN.z+tn.y*.75));normal=normalize((viewMatrix*vec4(wn2,0.)).xyz);`)
    }
    const C = 64, side = C + 1
    for (const st of [1, 2, 4, 8]) { const id: number[] = [], n = C / st, v = (i: number, j: number) => j * st * side + i * st, sk = side * side
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); id.push(a, c, b, b, c, d) }
      const edge = (g: (k: number) => number, o: number, f: boolean) => { for (let k = 0; k < C; k += st) { const a = g(k), b = g(k + st), a2 = sk + o * side + k, b2 = sk + o * side + k + st; if (f) id.push(a, b, a2, b, b2, a2); else id.push(a, a2, b, b, a2, b2) } }
      edge(k => k, 0, true); edge(k => C * side + k, 1, false); edge(k => k * side, 2, false); edge(k => k * side + C, 3, true)
      this.idx.push(new THREE.Uint16BufferAttribute(id, 1)) }
    const K = N / C
    for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
      const P = new Float32Array((side * side + side * 4) * 3); let lo = 1e9, hi = -1e9; const ox = (ci * C + .5) * CELL - SIZE / 2, oz = (cj * C + .5) * CELL - SIZE / 2
      const at = (i: number, j: number) => this.H[Math.min(N - 1, cj * C + j) * N + Math.min(N - 1, ci * C + i)]
      for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { const k = (j * side + i) * 3, y = at(i, j); P[k] = ox + i * CELL; P[k + 1] = y; P[k + 2] = oz + j * CELL; lo = Math.min(lo, y); hi = Math.max(hi, y) }
      const sk = side * side; for (let k = 0; k < side; k++) for (const [o, i, j] of [[0, k, 0], [1, k, C], [2, 0, k], [3, C, k]]) { const q = (sk + o * side + k) * 3; P[q] = ox + i * CELL; P[q + 1] = at(i, j) - 14; P[q + 2] = oz + j * CELL }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const nn = new Float32Array(P.length); for (let k = 1; k < nn.length; k += 3) nn[k] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setIndex(this.idx[3])
      const cx = ox + C * CELL / 2, cz = oz + C * CELL / 2; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (lo + hi) / 2, cz), Math.hypot(C * CELL * .71, (hi - lo) / 2 + 14))
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; this.mesh.add(m); this.chunks.push({ m, x: cx, z: cz, l: 3 })
    }
    G.scene.add(this.mesh)
  }
  buildWater(nt: THREE.Texture) {
    const wd = this.wd; nt.repeat.set(1, 1)
    this.wmat = new THREE.MeshStandardMaterial({ color: 0x1c3438, roughness: .08, metalness: .15, transparent: true, opacity: .87, normalMap: nt, normalScale: new THREE.Vector2(.35, .35), envMapIntensity: 1.25 })
    const tU = this.uni.uT = { value: 0 }
    this.wmat.onBeforeCompile = s => { s.uniforms.uT = tU; s.vertexShader = 'varying vec3 vWP;varying float vE;' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vE=uv.x;')
      s.fragmentShader = 'varying vec3 vWP;varying float vE;uniform float uT;' + s.fragmentShader.replace('#include <normal_fragment_maps>', `vec2 q=vNormalMapUv;vec3 a=texture2D(normalMap,q*1.3+vec2(0,-uT*.12)).xyz*2.-1.,b=texture2D(normalMap,q*.7+vec2(.03*uT,-uT*.07)).xyz*2.-1.;vec3 wn=normalize(vec3((a.x+b.x)*.16,1.,(a.y+b.y)*.16));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
        .replace('#include <opaque_fragment>', `float ed=smoothstep(.72,1.,abs(vE*2.-1.));float fm=texture2D(normalMap,q*2.1+vec2(0,-uT*.3)).x;outgoingLight=mix(outgoingLight,vec3(.55,.6,.62)*max(.08,length(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*3.),ed*smoothstep(.45,.7,fm)*.5);\n#include <opaque_fragment>`) }
    const P: number[] = [], U: number[] = [], I: number[] = [], R = wd.river; let L = 0
    R.forEach((r, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), w = r[3] + 5; if (i) L += Math.hypot(r[0] - R[i - 1][0], r[1] - R[i - 1][1]); for (const s of [-1, 1]) { P.push(r[0] - dz / l * w * s, r[2], r[1] + dx / l * w * s); U.push(s * .5 + .5, L / 26) } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k) } })
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I)
    const m = new THREE.Mesh(g, this.wmat); m.receiveShadow = true; this.wmat.side = THREE.DoubleSide; G.scene.add(m)
    const lg = new THREE.PlaneGeometry(720, 640, 1, 1); lg.rotateX(-Math.PI / 2); lg.translate(-740, wd.lakeY, 890); const uv = lg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * .2 + .4, uv.getY(i) * 24); G.scene.add(new THREE.Mesh(lg, this.wmat))
  }
  update(cam: THREE.Vector3) {
    this.uni.uT.value = G.time
    const q = G.settings.quality === 'low' ? .6 : G.settings.quality === 'ultra' ? 1.7 : 1.1
    for (const c of this.chunks) { const d = Math.max(0, Math.hypot(cam.x - c.x, cam.z - c.z) - 160), l = d < 190 * q ? 0 : d < 520 * q ? 1 : d < 1150 * q ? 2 : 3; if (l !== c.l) { c.l = l; c.m.geometry.setIndex(this.idx[l]) } }
  }
  snowAt(y: number) { return ss(this.uni.uSnowL.value - 40, this.uni.uSnowL.value + 38, y) }
}

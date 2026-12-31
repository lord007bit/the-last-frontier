import * as THREE from 'three'
import { G, lerp, damp, clamp, ss, rnd } from './g'
export const WEATHER: Record<string, { cloud: number; fog: number; rain: number; snow: number; wind: number; sun: number; wet: number }> = {
  clear: { cloud: .32, fog: .00022, rain: 0, snow: 0, wind: .35, sun: 1, wet: 0 }, cloudy: { cloud: .68, fog: .00045, rain: 0, snow: 0, wind: .5, sun: .55, wet: .1 },
  fog: { cloud: .6, fog: .0042, rain: 0, snow: 0, wind: .15, sun: .4, wet: .35 }, rain: { cloud: .92, fog: .0011, rain: 1, snow: 0, wind: .8, sun: .16, wet: 1 },
  snow: { cloud: .85, fog: .002, rain: 0, snow: 1, wind: .6, sun: .3, wet: 0 }, storm: { cloud: 1, fog: .0062, rain: 0, snow: 1.6, wind: 1.6, sun: .12, wet: 0 },
}
const C = (h: number) => new THREE.Color(h)
export class Sky {
  cur = { ...WEATHER.clear }; name = 'clear'; hold = 0; timer = 180; sun = new THREE.DirectionalLight(0xffffff, 3); hemi = new THREE.HemisphereLight(0xbcd0e0, 0x4a4438, .35); dir = new THREE.Vector3(0, 1, 0)
  dome: THREE.Mesh; u: any; pm: THREE.PMREMGenerator; es = new THREE.Scene(); envT = 99; env?: THREE.WebGLRenderTarget; prec: THREE.LineSegments; pu: any; flash = 0; lastEnvH = -9; ed: THREE.Mesh
  constructor() {
    this.u = { sd: { value: this.dir }, md: { value: new THREE.Vector3() }, top: { value: C(0x2a5a9a) }, hor: { value: C(0xbfd0dc) }, sc: { value: C(0xffe0b0) }, cl: { value: C(0xffffff) }, cd: { value: C(0x8896a4) }, cov: { value: .3 }, t: { value: 0 }, night: { value: 0 }, fl: { value: 0 }, disc: { value: 1 } }
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform vec3 sd,md,top,hor,sc,cl,cd;uniform float cov,t,night,fl,disc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(v,sd),0.);
c+=sc*(pow(s,6.)*.16+pow(s,64.)*.35)*(1.-cov*.7);float below=smoothstep(0.,-.12,v.y);
if(disc>.5){c+=sc*smoothstep(.99955,.9998,s)*22.*(1.-cov*.85);vec2 q=v.xz/(abs(v.y)+.25)*90.;float st=step(.9965,h(floor(q)))*night*smoothstep(.02,.3,v.y);vec2 f=fract(q)-.5;c+=st*smoothstep(.32,.0,length(f))*.9*(.4+.6*h(floor(q)+3.));float m=max(dot(v,md),0.);c+=vec3(.8,.87,1.)*night*(smoothstep(.9994,.9997,m)*1.6+pow(m,300.)*.12);}
if(v.y>.005){vec2 p=v.xz/(v.y+.09)*.85+t*vec2(.0042,.0017);float a=fb(p),b=fb(p*2.1+a*1.4+4.);float dn=smoothstep(1.-cov*.92,1.18-cov*.62,a*.65+b*.55+.12);float li=fb(p+sd.xz*.16);vec3 cc=mix(cl,cd,clamp((a-li)*2.4+.42+cov*.25,0.,1.));cc+=sc*pow(s,12.)*.55*(1.-dn*.6);c=mix(c,cc,dn*smoothstep(.005,.16,v.y)*.95);}
c=mix(c,hor*.62,below);c+=fl*vec3(.6,.7,1.);gl_FragColor=vec4(c,1.);}` })
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), mat); this.dome.frustumCulled = false; this.dome.renderOrder = -10; G.scene.add(this.dome)
    this.ed = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), mat); this.es.add(this.ed)
    this.pm = new THREE.PMREMGenerator(G.renderer)
    const s = this.sun; s.castShadow = true; s.shadow.bias = -.0003; s.shadow.normalBias = .05; G.scene.add(s, s.target, this.hemi); G.scene.fog = new THREE.FogExp2(0xffffff, .0003); this.setShadow()
    const n = 7000, P = new Float32Array(n * 6), K = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = rnd(), y = rnd(), z = rnd(); P.set([x, y, z, x, y, z], i * 6); K[i * 2 + 1] = 1 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('k', new THREE.BufferAttribute(K, 1))
    this.pu = { t: { value: 0 }, cp: { value: new THREE.Vector3() }, amt: { value: 0 }, sn: { value: 0 }, wind: { value: new THREE.Vector2() }, col: { value: C(0xffffff) } }
    this.prec = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.pu, vertexShader: `attribute float k;uniform float t,sn,amt;uniform vec3 cp;uniform vec2 wind;varying float a;void main(){vec3 b=vec3(34.,22.,34.);float sp=mix(26.,2.6,sn)*(.8+.4*fract(position.x*17.3));vec3 p=position*b;p.y-=t*sp;p.xz+=wind*t*mix(3.,4.2,sn);p.xz+=sn*vec2(sin(t*1.1+position.y*40.),cos(t*.9+position.x*40.))*.7;p=mod(p-cp,b)-b*.5+cp;p.y+=k*mix(.62,.045,sn);p.x-=k*wind.x*mix(.08,-.03,sn);a=step(fract(position.z*91.7),amt)*mix(.26,.85,sn);vec4 m=viewMatrix*vec4(p,1.);a*=smoothstep(.6,2.5,-m.z)*smoothstep(19.,8.,-m.z);gl_Position=projectionMatrix*m;}`, fragmentShader: 'uniform vec3 col;varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(col,a);}' }))
    this.prec.frustumCulled = false; G.scene.add(this.prec)
  }
  setShadow() { const q = G.settings.quality, s = this.sun; s.castShadow = q !== 'low'; const m = q === 'ultra' ? 4096 : q === 'high' ? 2048 : 1536, r = q === 'ultra' ? 85 : 62; s.shadow.mapSize.set(m, m); s.shadow.map?.dispose(); (s.shadow as any).map = null; const c = s.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 10; c.far = 420; c.updateProjectionMatrix() }
  set(n: string, snap = false) { this.name = n; this.timer = rnd(200, 420); if (snap) this.cur = { ...WEATHER[n] } }
  update(dt: number) {
    const S = G.S, h = S.hour, cam = G.camera.position; if (this.hold > 0) this.hold -= dt; else { this.timer -= dt; if (this.timer < 0) { const hi = cam.y > 235; this.set(hi ? (rnd() < .5 ? 'snow' : rnd() < .3 ? 'storm' : 'cloudy') : rnd() < .4 ? 'clear' : rnd() < .55 ? 'cloudy' : rnd() < .6 ? 'rain' : 'fog') } }
    const w = WEATHER[this.name] as any, c = this.cur as any; for (const k in w) c[k] = damp(c[k], w[k], .22, dt)
    const a = (h - 6) / 12 * Math.PI, el = Math.sin(a) * .95; this.dir.set(Math.cos(a) * .92, el, .42).normalize(); const day = ss(-.1, .22, this.dir.y), low = ss(.42, .04, this.dir.y) * ss(-.16, .02, this.dir.y); this.u.md.value.set(-this.dir.x, Math.max(.35, -this.dir.y), -.5).normalize()
    const ov = c.cloud * c.cloud, u = this.u
    u.top.value.set(0x0a1424).lerp(C(0x2f66a8), day).lerp(C(0x4a6a92), low * .5).lerp(C(0x707c88).multiplyScalar(lerp(.06, .85, day)), ov * .9)
    u.hor.value.set(0x182436).lerp(C(0xb4cbdc), day).lerp(C(0xe8a878), low * (1 - ov * .8) * .8).lerp(C(0xa9b3ba).multiplyScalar(lerp(.09, .92, day)), ov * .85)
    u.sc.value.set(0xffe9cc).lerp(C(0xff8a48), low).multiplyScalar(ss(-.12, .05, this.dir.y)); u.cl.value.set(0x26303c).lerp(C(0xf6f7f8), day).lerp(C(0xf2b48c), low * .6).multiplyScalar(lerp(1, .74, ov)); u.cd.value.set(0x141b25).lerp(C(0x8c9aa8), day).lerp(C(0x8a6c74), low * .5).multiplyScalar(lerp(1, .72, ov))
    u.cov.value = c.cloud; u.t.value = G.time; u.night.value = 1 - day
    if (this.name === 'storm' || this.name === 'rain') { if (rnd() < dt * .03) { this.flash = 1; setTimeout(() => G.audio?.play('thunder', { v: .7 }), rnd(500, 2600)) } } this.flash = Math.max(0, this.flash - dt * 3.2); u.fl.value = this.flash > .4 ? this.flash * .5 : this.flash * .15
    const S2 = this.sun, moon = this.dir.y < -.02, ld = moon ? u.md.value : this.dir; const p = G.focus ?? cam, r = S2.shadow.camera.right * 2 / S2.shadow.mapSize.x; const tx = Math.round(p.x / r / 8) * r * 8, tz = Math.round(p.z / r / 8) * r * 8; S2.target.position.set(tx, p.y, tz); S2.position.set(tx + ld.x * 200, p.y + ld.y * 200, tz + ld.z * 200)
    S2.color.set(moon ? 0x9db8dc : 0xfff1de).lerp(C(0xff9a58), moon ? 0 : low * .85); S2.intensity = (moon ? .42 * ss(-.02, -.14, this.dir.y) : 3.6 * ss(-.02, .16, this.dir.y)) * lerp(c.sun, 1, moon ? .4 : 0) + this.flash * 2
    this.hemi.color.copy(u.hor.value); this.hemi.groundColor.set(0x3a372e); this.hemi.intensity = lerp(.32, .5, day)
    const f = G.scene.fog; f.color.copy(u.hor.value).lerp(u.sc.value, low * .12 * (1 - ov)); const inside = G.inside ? .5 : 1; f.density = c.fog * inside * lerp(1.25, 1, day) + .00012
    G.night = 1 - day; G.wind = c.wind; G.terrain.uni.uWet.value = damp(G.terrain.uni.uWet.value, c.wet, .1, dt); G.terrain.uni.uSnowL.value = damp(G.terrain.uni.uSnowL.value, 252 - (c.snow > .4 ? 45 : 0), .05, dt)
    const hiS = clamp(ss(225, 250, cam.y)), sn = c.snow > .05 ? (cam.y > 165 || G.flash ? 1 : 0) : hiS > .5 && c.rain > .1 ? 1 : 0, amt = G.inside ? 0 : clamp(Math.max(c.rain, c.snow)); this.pu.amt.value = amt; this.pu.sn.value = sn; this.pu.t.value = G.time; this.pu.cp.value.copy(cam); this.pu.wind.value.set(c.wind * 1.5, c.wind * .6); this.pu.col.value.set(0xc8d4dc).multiplyScalar(lerp(.28, 1, day)); this.prec.visible = amt > .03; G.precip = amt * (1 - sn); G.snowing = amt * sn
    this.envT += dt; if (this.envT > 6 && (Math.abs(h - this.lastEnvH) > .12 || this.envT > 25)) { this.envT = 0; this.lastEnvH = h; u.disc.value = 0; const o = this.env; this.env = this.pm.fromScene(this.es, 0, 1, 200); u.disc.value = 1; G.scene.environment = this.env.texture; o?.dispose() } G.scene.environmentIntensity = lerp(.55, .78, day)
  }
}

import { G, V, clamp, damp, lineHash, pick, rnd } from './g'
import sel from './sfx.json'
const SEL = sel as Record<string, string[]>
// Notes for the generative score (Hz ratios on a D minor / F modal bed)
const CH = [[146.8, 220, 261.6, 349.2], [130.8, 196, 261.6, 329.6], [116.5, 174.6, 233.1, 293.7], [98, 146.8, 233.1, 293.7], [110, 164.8, 220, 329.6]]
export class Sound {
  ctx: AudioContext; bus: Record<string, GainNode> = {}; buf = new Map<string, AudioBuffer>(); loops: Record<string, { s: AudioBufferSourceNode; g: GainNode; tgt: number }> = {}; voice?: AudioBufferSourceNode; an: AnalyserNode; ad = new Uint8Array(128); step = 0; next = 0; chord = 0; mood = 0; rev: ConvolverNode; lp: BiquadFilterNode; muted = false
  constructor() {
    const c = this.ctx = new AudioContext(); const m = c.createDynamicsCompressor(); m.threshold.value = -14; m.ratio.value = 5; m.connect(c.destination); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.connect(m)
    for (const b of ['master', 'music', 'sfx', 'amb', 'voice']) { this.bus[b] = c.createGain() } this.bus.master.connect(this.lp); for (const b of ['music', 'sfx', 'amb', 'voice']) this.bus[b].connect(this.bus.master)
    this.an = c.createAnalyser(); this.an.fftSize = 256; this.an.connect(this.bus.voice)
    const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.1) } this.rev = c.createConvolver(); this.rev.buffer = ir; this.rev.connect(this.bus.music); this.volumes()
  }
  volumes() { const s = G.settings; this.bus.master.gain.value = s.master; this.bus.music.gain.value = s.music * .75; this.bus.sfx.gain.value = s.sfx; this.bus.amb.gain.value = s.sfx * .8; this.bus.voice.gain.value = s.voice * 1.25 }
  async load() { const fs = [...new Set(Object.values(SEL).flat())]; await Promise.all(fs.map(async f => { try { const r = await fetch('/sfx/' + f); this.buf.set(f, await this.ctx.decodeAudioData(await r.arrayBuffer())) } catch { /* a missing sample is simply silent */ } })) }
  play(n: string, o: { p?: any; v?: number; r?: number; ref?: number; delay?: number; bus?: string } = {}) {
    const l = SEL[n]; if (!l) return; const b = this.buf.get(pick(l)); if (!b || this.ctx.state !== 'running') return; const c = this.ctx, s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.r ?? 1) * rnd(.95, 1.05); const g = c.createGain(); let v = o.v ?? 1, t = c.currentTime + (o.delay ?? 0); let node: AudioNode = g
    if (o.p) { const cam = G.camera.position, dx = o.p.x - cam.x, dy = o.p.y - cam.y, dz = o.p.z - cam.z, d = Math.hypot(dx, dy, dz), rf = o.ref ?? 6; v *= rf / (rf + Math.max(0, d - 1)); if (v < .004) return; const pan = c.createStereoPanner(), e = G.camera.matrixWorld.elements; pan.pan.value = clamp((dx * e[0] + dy * e[1] + dz * e[2]) / (d + 2) * .85, -1, 1); t += d / 900; if (d > 40) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = clamp(16000 * 45 / d, 700, 16000); g.connect(f); f.connect(pan) } else g.connect(pan); node = pan }
    g.gain.value = v; s.connect(g); node.connect(this.bus[o.bus ?? 'sfx']); s.start(t)
  }
  loop(n: string, v: number, r = 1, bus = 'amb') { let l = this.loops[n]; if (!l) { if (v < .01) return; const b = this.buf.get(SEL[n]?.[0]); if (!b) return; const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; const g = this.ctx.createGain(); g.gain.value = 0; s.connect(g); g.connect(this.bus[bus]); s.start(0, Math.random() * b.duration); l = this.loops[n] = { s, g, tgt: 0 } } l.g.gain.setTargetAtTime(v, this.ctx.currentTime, .12); l.s.playbackRate.setTargetAtTime(r, this.ctx.currentTime, .08) }
  async say(line: readonly string[], radio = false): Promise<number> {
    this.hush(); const k = 'v' + lineHash(line); try { let b = this.buf.get(k); if (!b) { const r = await fetch(`/voice/${lineHash(line)}.mp3`); if (!r.ok || !/audio|octet/.test(r.headers.get('content-type') ?? '')) return 0; b = await this.ctx.decodeAudioData(await r.arrayBuffer()); this.buf.set(k, b) } const s = this.ctx.createBufferSource(); s.buffer = b; if (radio) { const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .9; const g = this.ctx.createGain(); g.gain.value = 1.7; s.connect(f); f.connect(g); g.connect(this.an) } else s.connect(this.an); s.start(); this.voice = s; s.onended = () => { if (this.voice === s) this.voice = undefined }; return b.duration } catch { return 0 }
  }
  hush() { try { this.voice?.stop() } catch { /* already ended */ } this.voice = undefined }
  level() { if (!this.voice) return 0; this.an.getByteTimeDomainData(this.ad); let m = 0; for (const v of this.ad) m = Math.max(m, Math.abs(v - 128)); return clamp(m / 70) }
  tone(f: number, t: number, d: number, v: number, type: OscillatorType, cut: number, wet = 1, det = 0) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det; l.type = 'lowpass'; l.frequency.value = cut; g.gain.setValueAtTime(0, t); const at = d > 2 ? d * .35 : .012; g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(l); l.connect(g); g.connect(this.bus.music); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rev) } o.start(t); o.stop(t + d + .1) }
  drum(t: number, v: number, f = 62) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 2.1, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .42); o.connect(g); g.connect(this.bus.music); g.connect(this.rev); o.start(t); o.stop(t + .5) }
  /** Generative score: slow pads and sparse piano, with percussion that rises with danger. */
  music(dt: number, danger: number, menu = false) {
    this.mood = damp(this.mood, danger, danger > this.mood ? 1.2 : .25, dt); if (this.ctx.state !== 'running') return; const c = this.ctx, bt = this.mood > .4 ? .27 : .62; if (this.next < c.currentTime) this.next = c.currentTime + .05
    while (this.next < c.currentTime + .3) { const t = this.next, s = this.step++, m = this.mood, bar = s % 16; if (bar === 0) { this.chord = (this.chord + (Math.random() < .7 ? 1 : 2)) % CH.length; const k = CH[this.chord], d = bt * 18; k.forEach((f, i) => { this.tone(f, t, d, .022 + (i ? 0 : .012), 'sawtooth', 380 + m * 600, .8, -5); this.tone(f, t, d, .02, 'triangle', 900, .8, 6) }); this.tone(k[0] / 2, t, d, .07, 'sine', 300, .2) }
      const k = CH[this.chord]; if (m < .5 && (menu || Math.random() < .22) && [0, 3, 6, 10, 13].includes(bar) && Math.random() < .62) { const f = pick(k) * (Math.random() < .4 ? 4 : 2); this.tone(f, t, 2.8, .05, 'triangle', 2200, 1.3); this.tone(f * 2, t, 1.1, .012, 'sine', 5000, 1) }
      if (m > .35) { if (bar % 4 === 0) this.drum(t, .34 * m, 54); if (bar % 8 === 6 || bar % 16 === 11) this.drum(t, .26 * m, 78); if (m > .6 && bar % 2) this.tone(k[0] * (bar % 4 === 3 ? 1.5 : 1), t, .2, .05 * m, 'sawtooth', 700, .15) } this.next += bt }
  }
  ambience(_dt: number) {
    const p = G.camera.position, n = G.night ?? 0, w = G.wind ?? .3, ins = G.inside ? .45 : 1, hi = clamp((p.y - 150) / 180); let rv = 1e9; for (const r of G.wd.river) rv = Math.min(rv, (r[0] - p.x) ** 2 + (r[1] - p.z) ** 2); rv = Math.sqrt(rv)
    this.loop('ambday', (1 - n) * .5 * ins * (1 - hi * .7) * (1 - (G.precip ?? 0) * .7)); this.loop('ambnight', n * .5 * ins * (1 - hi * .6)); this.loop('wind', clamp(w * .35 + hi * .35) * ins, .9); this.loop('windhi', clamp((w - .7) * .7 + hi * .2) * ins, .8); this.loop('rain', (G.precip ?? 0) * .7 * ins); this.loop('river', clamp(1 - (rv - 10) / 85) * .55 * ins); if (Math.random() < _dt * .05 * (1 - n)) this.play(Math.random() < .25 ? 'crow' : 'bird', { v: .22, bus: 'amb', p: V(p.x + rnd(-40, 40), p.y + 12, p.z + rnd(-40, 40)), ref: 15 })
  }
  silence() { for (const k in this.loops) this.loop(k, 0) }
}

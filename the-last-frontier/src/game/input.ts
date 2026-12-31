import { G } from './g'
// Keyboard, mouse, gamepad and touch merged into one state.
export class Input {
  k = new Set<string>(); hit = new Set<string>(); mx = 0; my = 0; mb = [false, false, false]; mp = [false, false, false]; wheel = 0; ax = 0; ay = 0; pad = false; touch = false; prev: boolean[] = []; tj = { x: 0, y: 0 }; el: HTMLElement; tb = new Set<string>()
  constructor(el: HTMLElement) {
    this.el = el; this.touch = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches
    addEventListener('keydown', e => { if (e.repeat) return; const t = e.target as HTMLElement; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) return; if (['Tab', 'Space', 'F1'].includes(e.code) || (G.playing && e.code.startsWith('Arrow'))) e.preventDefault(); this.k.add(e.code); this.hit.add(e.code); this.pad = false; G.onKey?.(e.code) })
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => { this.k.clear(); this.mb = [false, false, false] })
    el.addEventListener('mousedown', e => { if (this.touch) return; if (G.playing && !document.pointerLockElement) { this.lock(); return } this.mb[e.button] = true; this.mp[e.button] = true }); addEventListener('mouseup', e => { this.mb[e.button] = false }); el.addEventListener('contextmenu', e => e.preventDefault())
    addEventListener('mousemove', e => { if (document.pointerLockElement === el) { this.mx += Math.max(-250, Math.min(250, e.movementX)); this.my += Math.max(-250, Math.min(250, e.movementY)) } }); addEventListener('wheel', e => { this.wheel += Math.sign(e.deltaY) }, { passive: true })
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && G.playing && !this.touch) G.onUnlock?.() })
  }
  lock() { if (this.touch) return; try { const p: any = this.el.requestPointerLock(); p?.catch?.(() => { /* browser declined; the next click retries */ }) } catch { /* unsupported */ } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock() }
  down(...c: string[]) { return c.some(x => this.k.has(x) || this.tb.has(x)) }
  press(...c: string[]) { return c.some(x => this.hit.has(x)) }
  tap(c: string, on: boolean) { if (on) { this.tb.add(c); this.hit.add(c); G.onKey?.(c) } else this.tb.delete(c) }
  poll() {
    const L = (this.down('KeyD', 'ArrowRight') ? 1 : 0) - (this.down('KeyA', 'ArrowLeft') ? 1 : 0), F = (this.down('KeyW', 'ArrowUp') ? 1 : 0) - (this.down('KeyS', 'ArrowDown') ? 1 : 0); this.ax = L + this.tj.x; this.ay = F + this.tj.y
    const gp = navigator.getGamepads?.()[0]; if (gp) { const dz = (v: number) => Math.abs(v) < .16 ? 0 : v, b = gp.buttons.map(x => x.pressed); const x = dz(gp.axes[0]), y = dz(gp.axes[1]), rx = dz(gp.axes[2]), ry = dz(gp.axes[3]); if (x || y || rx || ry || b.some(q => q)) this.pad = true; if (this.pad) { this.ax += x; this.ay -= y; this.mx += rx * Math.abs(rx) * 22; this.my += ry * Math.abs(ry) * 16; const map: Record<number, string> = { 0: 'Space', 1: 'KeyC', 2: 'KeyE', 3: 'Digit9', 4: 'KeyG', 5: 'KeyQ', 8: 'KeyM', 9: 'Escape', 10: 'ShiftLeft', 11: 'KeyV', 12: 'KeyH', 13: 'KeyX', 14: 'KeyB', 15: 'KeyR' }; for (const i in map) { const c = map[+i]; if (b[+i] && !this.prev[+i]) { this.tb.add(c); this.hit.add(c); G.onKey?.(c) } if (!b[+i] && this.prev[+i]) this.tb.delete(c) } for (const [i, m] of [[7, 0], [6, 2]]) { if (b[i] && !this.prev[i]) this.mp[m] = true; if (b[i] !== this.prev[i]) this.mb[m] = b[i] } this.prev = b } }
    const l = Math.hypot(this.ax, this.ay); if (l > 1) { this.ax /= l; this.ay /= l }
  }
  end() { this.hit.clear(); this.mx = this.my = this.wheel = 0; this.mp = [false, false, false] }
}

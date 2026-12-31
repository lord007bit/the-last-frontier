// Shared region layout: used by the terrain bake script and by the running game.
export const SIZE = 3600
export const N = 1024
export const CELL = SIZE / N
export const HMAX = 720
export type V2 = [number, number]
export type Region = 'north' | 'valley' | 'east' | 'south' | 'west'
export interface Place {
  id: string; name: string; x: number; z: number; r: number; region: Region
  kind: 'town' | 'village' | 'military' | 'ruin' | 'camp' | 'industrial' | 'site'
  community?: boolean; blurb: string
}
export const PLACES: Place[] = [
  { id: 'halden', name: 'Halden', x: 0, z: 100, r: 135, region: 'valley', kind: 'town', community: true, blurb: 'The largest settlement left in the valley. A clinic without power, a workshop without parts, and people who stayed anyway.' },
  { id: 'skarn', name: 'Skarn', x: -250, z: -850, r: 72, region: 'north', kind: 'village', community: true, blurb: 'A stone village under the snow line. The bell still rings for the road, never for the war.' },
  { id: 'edda', name: 'Fort Edda', x: -700, z: -1200, r: 80, region: 'north', kind: 'military', blurb: 'Command post for the northern sector during the final year. Officially emptied. Officially.' },
  { id: 'relay', name: 'Korva Relay', x: 420, z: -1250, r: 70, region: 'north', kind: 'military', blurb: 'The transmitter that carried every order over the mountains, including the last one.' },
  { id: 'pass', name: 'Korva Pass', x: 60, z: -1450, r: 46, region: 'north', kind: 'site', blurb: 'Where Operation Winterlight ended. Five cairns stand by the road.' },
  { id: 'wreck', name: 'Kilometre 31', x: 480, z: -650, r: 34, region: 'north', kind: 'site', blurb: 'The last confirmed position of Convoy Seven.' },
  { id: 'linden', name: 'Linden', x: 850, z: -50, r: 74, region: 'east', kind: 'ruin', community: true, blurb: 'Evacuated in a single night. Tables are still laid in some of the houses.' },
  { id: 'blackpine', name: 'Blackpine Camp', x: 1150, z: -500, r: 52, region: 'east', kind: 'camp', blurb: 'A camp hidden deep in the eastern forest.' },
  { id: 'mill', name: "Orrin's Mill", x: 740, z: 430, r: 58, region: 'east', kind: 'village', community: true, blurb: 'River people. They keep the mill turning and their doors barred.' },
  { id: 'mine', name: 'Dray Mine', x: 250, z: 1250, r: 98, region: 'south', kind: 'industrial', community: true, blurb: 'The seam under this hill is worth more than every village above it.' },
  { id: 'yard', name: 'Sudbrook Rail Yard', x: -400, z: 1080, r: 108, region: 'south', kind: 'industrial', blurb: 'Meridian Security runs freight out of here at night, with the lamps off.' },
  { id: 'works', name: 'Karst Works', x: 700, z: 1150, r: 82, region: 'south', kind: 'industrial', blurb: 'A dead smelter. The Holdfast strip it for armour plate.' },
  { id: 'border', name: 'Vell Border Station', x: -1400, z: 150, r: 86, region: 'west', kind: 'military', blurb: 'The crossing that was meant to open the day the war ended.' },
  { id: 'oldline', name: 'The Old Line', x: -950, z: -300, r: 90, region: 'west', kind: 'ruin', blurb: 'Two years of trenches, eleven hundred metres of ground.' },
  { id: 'westmark', name: 'Westmark', x: -850, z: 550, r: 66, region: 'west', kind: 'village', community: true, blurb: 'Farmers and border families. Half the houses are waiting for someone.' },
]
export const place = (id: string) => PLACES.find(p => p.id === id)!
export interface Road { id: string; w: number; pts: V2[]; trail?: boolean }
export const ROADS: Road[] = [
  { id: 'west', w: 7, pts: [[-1580, -700], [-1500, -520], [-1430, -300], [-1405, -80], [-1400, 150], [-1250, 240], [-1080, 250], [-820, 230], [-600, 180], [-330, 150], [-130, 110], [0, 100]] },
  { id: 'north', w: 7, pts: [[0, 100], [-50, -60], [-90, -220], [-200, -480], [-300, -660], [-250, -850], [-370, -980], [-520, -1060], [-620, -1150], [-700, -1200]] },
  { id: 'passroad', w: 5.5, pts: [[-250, -850], [-120, -930], [-30, -1050], [110, -1120], [260, -1170], [420, -1250]] },
  { id: 'passtrail', w: 3.5, trail: true, pts: [[420, -1250], [330, -1350], [200, -1420], [60, -1450]] },
  { id: 'east', w: 7, pts: [[0, 100], [170, 60], [330, 40], [470, 60], [580, 70], [700, 20], [850, -50]] },
  { id: 'blackpine', w: 4, trail: true, pts: [[850, -50], [960, -160], [1080, -240], [1090, -380], [1150, -500]] },
  { id: 'convoy', w: 6.5, pts: [[0, 100], [110, -80], [220, -250], [360, -420], [420, -560], [480, -650], [450, -800], [390, -960], [430, -1110], [420, -1250]] },
  { id: 'mill', w: 6, pts: [[850, -50], [870, 120], [810, 290], [740, 430], [820, 580], [910, 800], [830, 1000], [700, 1150]] },
  { id: 'south', w: 7, pts: [[0, 100], [40, 280], [80, 450], [90, 640], [110, 800], [170, 960], [220, 1110], [250, 1250]] },
  { id: 'works', w: 6.5, pts: [[250, 1250], [400, 1290], [550, 1230], [700, 1150]] },
  { id: 'yard', w: 6.5, pts: [[250, 1250], [80, 1230], [-90, 1170], [-250, 1120], [-400, 1080]] },
  { id: 'lake', w: 6, pts: [[-400, 1080], [-560, 1160], [-760, 1180], [-960, 1090], [-1010, 900], [-940, 720], [-850, 550], [-780, 390], [-700, 270], [-600, 180]] },
  { id: 'oldline', w: 5, trail: true, pts: [[-1080, 250], [-1020, 60], [-960, -120], [-950, -300], [-790, -400], [-560, -450], [-350, -460], [-200, -480]] },
]
export const RIVER: V2[] = [[640, -1320], [650, -1120], [600, -940], [650, -760], [690, -560], [660, -340], [590, -140], [560, 80], [590, 270], [620, 430], [560, 610], [400, 720], [240, 770], [100, 760], [-80, 800], [-260, 850], [-470, 860], [-690, 870]]
export const LAKE = { x: -740, z: 890, r: 165 }
export const SPAWN: V2 = [-1560, -655]
export const RAIL: V2[] = [[-520, 1050], [-400, 1040], [-250, 1070], [-90, 1125], [80, 1185], [220, 1200], [400, 1240], [550, 1185], [690, 1105]]
/** Catmull-Rom sampling of a polyline at ~step metres. */
export function sample(pts: V2[], step = 6): V2[] {
  const out: V2[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]
    const n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t
      out.push([0, 1].map(a => .5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)) as V2)
    }
  }
  out.push(pts[pts.length - 1]); return out
}
export function mulberry(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export interface Bridge { x: number; z: number; ry: number; len: number; w: number; y: number }
export interface WorldData { roads: { id: string; w: number; trail: boolean; pts: [number, number, number][] }[]; river: [number, number, number, number][]; lakeY: number; bridges: Bridge[]; places: Record<string, number>; rail: [number, number, number][] }

export type Ammo = 'rifle' | 'heavy' | 'pistol' | 'shell'
export interface WeaponDef { id: string; name: string; model: string; slot: 'primary' | 'pistol'; ammo: Ammo; dmg: number; rpm: number; mag: number; spread: number; recoil: number; range: number; reload: number; auto: boolean; pellets?: number; zoom: number; sfx: string; note: string }
export const WEAPONS: Record<string, WeaponDef> = {
  glock: { id: 'glock', name: 'Service Pistol', model: 'glock_17', slot: 'pistol', ammo: 'pistol', dmg: 24, rpm: 340, mag: 17, spread: .011, recoil: .9, range: 70, reload: 1.5, auto: false, zoom: 1.35, sfx: 'shot9', note: 'Standard issue to medics, who were told they would not need it.' },
  carbine: { id: 'carbine', name: 'M4 Carbine', model: 'colt_m4a1', slot: 'primary', ammo: 'rifle', dmg: 25, rpm: 720, mag: 30, spread: .008, recoil: .7, range: 220, reload: 2.1, auto: true, zoom: 1.7, sfx: 'shot556', note: 'Light, accurate, easy to feed.' },
  akm: { id: 'akm', name: 'AKM', model: 'akm', slot: 'primary', ammo: 'rifle', dmg: 32, rpm: 590, mag: 30, spread: .012, recoil: 1.05, range: 190, reload: 2.3, auto: true, zoom: 1.6, sfx: 'shot762', note: 'Every barn on the frontier has one under the straw.' },
  mp5: { id: 'mp5', name: 'MP5', model: 'hk_mp5a3', slot: 'primary', ammo: 'pistol', dmg: 19, rpm: 800, mag: 30, spread: .012, recoil: .45, range: 95, reload: 1.9, auto: true, zoom: 1.45, sfx: 'shot9', note: 'Quiet hands, close rooms.' },
  shotgun: { id: 'shotgun', name: 'Pump Shotgun', model: 'remington_870', slot: 'primary', ammo: 'shell', dmg: 15, rpm: 70, mag: 7, spread: .045, recoil: 2.2, range: 45, reload: 2.8, auto: false, pellets: 9, zoom: 1.3, sfx: 'shot12', note: 'Kept for wolves. Used for people.' },
  sks: { id: 'sks', name: 'SKS Rifle', model: 'sks', slot: 'primary', ammo: 'heavy', dmg: 46, rpm: 260, mag: 10, spread: .005, recoil: 1.3, range: 280, reload: 2.4, auto: false, zoom: 2.1, sfx: 'shot762', note: 'A farmer\'s rifle. Patient and exact.' },
  marksman: { id: 'marksman', name: 'SVD Marksman', model: 'svd_dragunov', slot: 'primary', ammo: 'heavy', dmg: 82, rpm: 160, mag: 10, spread: .002, recoil: 2, range: 520, reload: 2.7, auto: false, zoom: 5, sfx: 'shot308', note: 'Mira left the scope zeroed for four hundred metres.' },
  bolt: { id: 'bolt', name: 'Bolt-Action 700', model: 'remington_700', slot: 'primary', ammo: 'heavy', dmg: 135, rpm: 44, mag: 5, spread: .001, recoil: 2.6, range: 700, reload: 3, auto: false, zoom: 7, sfx: 'shot338', note: 'One decision at a time.' },
  lmg: { id: 'lmg', name: 'Minimi LMG', model: 'fn_minimi', slot: 'primary', ammo: 'rifle', dmg: 27, rpm: 780, mag: 100, spread: .017, recoil: .85, range: 230, reload: 4.6, auto: true, zoom: 1.45, sfx: 'shot556', note: 'Heavy enough to make you choose where to stand.' },
  scar: { id: 'scar', name: 'SCAR-H', model: 'fn_scar_h', slot: 'primary', ammo: 'heavy', dmg: 43, rpm: 540, mag: 20, spread: .006, recoil: 1.15, range: 320, reload: 2.3, auto: true, zoom: 2.4, sfx: 'shot308', note: 'Meridian contract property. Serial number filed.' },
}
export const AMMO_NAMES: Record<Ammo, string> = { rifle: 'Rifle', heavy: 'Heavy', pistol: 'Pistol', shell: 'Shells' }
export const UPGRADES = [
  { id: 'barrel', name: 'Barrel', per: '+12% damage, +15% range' },
  { id: 'stock', name: 'Stock', per: '-18% recoil and spread' },
  { id: 'mag', name: 'Magazine', per: '+25% capacity, faster reload' },
] as const
export const upCost = (lv: number) => 6 + lv * 8
export const SKILLS = [
  { id: 'hands', tree: 'Medic', name: 'Steady Hands', desc: 'Stabilise patients 40% faster and they weaken more slowly.', cost: 1 },
  { id: 'triage', tree: 'Medic', name: 'Triage', desc: 'Bandages restore 40% more health.', cost: 1 },
  { id: 'carryon', tree: 'Medic', name: 'Second Wind', desc: 'Once every three minutes, a fatal hit leaves you standing.', cost: 2 },
  { id: 'field', tree: 'Medic', name: 'Field Surgeon', desc: 'Revived companions return at full health with 25% less damage taken.', cost: 2 },
  { id: 'quiet', tree: 'Fieldcraft', name: 'Soft Ground', desc: 'Enemies notice you 35% more slowly while crouched.', cost: 1 },
  { id: 'lungs', tree: 'Fieldcraft', name: 'Mountain Lungs', desc: '50% more stamina. Cold weather no longer drains it.', cost: 1 },
  { id: 'scav', tree: 'Fieldcraft', name: 'Nothing Wasted', desc: 'Find 50% more supplies in every cache.', cost: 1 },
  { id: 'driver', tree: 'Fieldcraft', name: 'Convoy Driver', desc: 'Better grip off-road and 30% less vehicle damage.', cost: 2 },
  { id: 'aim', tree: 'Soldier', name: 'Controlled Pair', desc: '25% less recoil and spread when aiming.', cost: 1 },
  { id: 'reload', tree: 'Soldier', name: 'Drilled Reload', desc: 'Reload 30% faster.', cost: 1 },
  { id: 'cover', tree: 'Soldier', name: 'Hard Cover', desc: 'Take 35% less damage while in cover.', cost: 1 },
  { id: 'lead', tree: 'Soldier', name: 'Section Lead', desc: 'Companions deal 40% more damage and recover abilities faster.', cost: 2 },
]
export const OUTFITS = [
  { id: 'marek_a', name: 'Road Clothes', desc: 'What you were wearing when you came back. Balanced.', armor: 0, stealth: .1, warm: .4, cost: null as null | Record<string, number> },
  { id: 'marek_b', name: 'Field Rig', desc: 'Plate carrier and medic webbing. 25% less damage, easier to spot.', armor: .25, stealth: -.1, warm: .5, cost: { parts: 14 } },
  { id: 'marek_c', name: 'Mountain Coat', desc: 'Lined with sheepskin in Skarn. Cold cannot drain you, 10% less damage.', armor: .1, stealth: 0, warm: 1, cost: { food: 10, parts: 4 } },
]
export const VUP = [
  { id: 'engine', name: 'Engine', per: '+10% speed and pull' }, { id: 'armor', name: 'Armour', per: '-18% damage taken' }, { id: 'tyres', name: 'Tyres', per: '+12% grip off-road' },
]
export type Res = 'parts' | 'med' | 'food' | 'fuel'
export const RES: { id: Res; name: string }[] = [{ id: 'parts', name: 'Parts' }, { id: 'med', name: 'Medical' }, { id: 'food', name: 'Food' }, { id: 'fuel', name: 'Fuel' }]
export interface Project { name: string; desc: string; cost: Partial<Record<Res, number>>; rep: number }
export const PROJECTS: Record<string, Project[]> = {
  halden: [
    { name: 'Restart the clinic', desc: 'Generator, lights and four working beds. Healing and medical supplies restock here.', cost: { med: 6, parts: 6 }, rep: 0 },
    { name: 'Open the workshop', desc: 'Weapon and vehicle work costs 25% less. The market returns to the square.', cost: { parts: 16, fuel: 6 }, rep: 20 },
    { name: 'Rebuild the hall', desc: 'A council seat for every village. Watch posts on every road.', cost: { parts: 24, food: 14 }, rep: 45 },
  ],
  skarn: [
    { name: 'Clear the road and roofs', desc: 'Families return to the upper houses.', cost: { food: 8, fuel: 4 }, rep: 5 },
    { name: 'Bell tower and beacon', desc: 'Skarn watches the pass again.', cost: { parts: 14 }, rep: 25 },
    { name: 'Winter stores', desc: 'Nobody goes hungry before the thaw.', cost: { food: 18, fuel: 8 }, rep: 45 },
  ],
  mill: [
    { name: 'Repair the wheel', desc: 'Flour for every settlement. Food restocks here.', cost: { parts: 8 }, rep: 5 },
    { name: 'River watch', desc: 'Fences, lamps and a post on the water.', cost: { parts: 12, fuel: 5 }, rep: 25 },
    { name: 'Bakehouse and school', desc: 'The first new building on the river since the war.', cost: { parts: 16, food: 10 }, rep: 45 },
  ],
  westmark: [
    { name: 'Clear the fields', desc: 'Safe ground to plant. Families come back across the border.', cost: { parts: 8, food: 4 }, rep: 5 },
    { name: 'Rebuild the row', desc: 'Roofs on the burned houses.', cost: { parts: 16 }, rep: 25 },
    { name: 'Return house', desc: 'A first bed and a hot meal for anyone coming home.', cost: { food: 16, med: 8 }, rep: 45 },
  ],
  mine: [
    { name: 'Pump out the galleries', desc: 'The miners\' cooperative reopens. Parts restock here.', cost: { fuel: 8, parts: 6 }, rep: 5 },
    { name: 'Restore the headframe', desc: 'Honest work, honest wages.', cost: { parts: 18 }, rep: 25 },
    { name: 'Own the ground', desc: 'The deed goes to the town, not the company.', cost: { food: 12, parts: 18 }, rep: 45 },
  ],
  linden: [
    { name: 'First fires', desc: 'Clear the wells. Two families come home.', cost: { food: 8, med: 4 }, rep: 5 },
    { name: 'Mend the houses', desc: 'Windows, doors and lamplight.', cost: { parts: 16 }, rep: 25 },
    { name: 'Linden, population 41', desc: 'The sign at the road is repainted.', cost: { parts: 14, food: 14 }, rep: 45 },
  ],
}
export const COMPANIONS: Record<string, { name: string; role: string; history: string; ability: string; abilityDesc: string; weapon: string; cd: number }> = {
  ilse: { name: 'Ilse Brandt', role: 'Watch commander, former section leader', history: 'She led Lantern Section up to Korva Pass and signed the report that explained why five of them never came down. She has never said whether she believed it.', ability: 'Suppress', abilityDesc: 'Pins every enemy near your aim point for eight seconds.', weapon: 'akm', cd: 45 },
  joss: { name: 'Joss Adeyemi', role: 'Engineer and driver', history: 'He was forty minutes from the pass with an empty truck when he was ordered to turn around. He obeyed. He still knows the engine temperature.', ability: 'Charge', abilityDesc: 'Throws a breaching charge at your aim point. Also repairs your vehicle when parked.', weapon: 'shotgun', cd: 50 },
  mira: { name: 'Mira Solenne', role: 'Scout, formerly of the other side', history: 'Her brother died on the far slope of Korva Pass the same night. Nobody told his unit the war was over either.', ability: 'Overwatch', abilityDesc: 'Marks every enemy within 90 metres and drops the most dangerous one.', weapon: 'marksman', cd: 55 },
  leena: { name: 'Dr Leena Farrow', role: 'Physician, Convoy Seven', history: 'She volunteered for the convoy to deliver medicine. She was the only one aboard who knew what else was in the crates.', ability: 'Field Care', abilityDesc: 'Restores your health over six seconds and revives a fallen companion.', weapon: 'glock', cd: 60 },
}
export interface Outpost { id: string; name: string; at: [number, number]; region: string; f: 'hold' | 'mer'; n: number; near: string }
export const OUTPOSTS: Outpost[] = [
  { id: 'o_quarry', name: 'North Quarry', at: [-90, -640], region: 'north', f: 'hold', n: 5, near: 'skarn' },
  { id: 'o_edda', name: 'Fort Edda Garrison', at: [-700, -1200], region: 'north', f: 'mer', n: 7, near: 'skarn' },
  { id: 'o_ford', name: 'Upper Ford', at: [420, -330], region: 'valley', f: 'hold', n: 5, near: 'halden' },
  { id: 'o_line', name: 'Old Line Bunkers', at: [-950, -300], region: 'west', f: 'hold', n: 6, near: 'westmark' },
  { id: 'o_west', name: 'Toll Post West', at: [-1130, 300], region: 'west', f: 'mer', n: 5, near: 'westmark' },
  { id: 'o_wood', name: 'Timber Station', at: [985, 260], region: 'east', f: 'hold', n: 6, near: 'mill' },
  { id: 'o_works', name: 'Karst Works', at: [700, 1150], region: 'south', f: 'hold', n: 7, near: 'mine' },
  { id: 'o_road', name: 'South Road Checkpoint', at: [215, 940], region: 'south', f: 'mer', n: 5, near: 'mine' },
]
export const NOTES: { id: string; at: [number, number]; title: string; text: string }[] = [
  { id: 'n1', at: [-1395, -60], title: 'Taped to a road sign', text: 'If you are walking home, the well at Westmark is clean again. Knock twice so they know you are not collecting anything.' },
  { id: 'n2', at: [-930, -330], title: 'Trench diary, last page', text: 'They say it ends at six o\'clock. It is nine now and the guns are still going, so perhaps they meant six tomorrow.' },
  { id: 'n3', at: [-985, -262], title: 'Unsent letter', text: 'Dear Mama, I traded my gloves for a photograph of the sea. Do not be angry. I have never seen anything so flat.' },
  { id: 'n4', at: [-262, -805], title: 'Skarn parish book', text: 'Entry for the winter: eleven christened, thirty-one buried, bell rope replaced twice.' },
  { id: 'n5', at: [-735, -1175], title: 'Duty roster, Fort Edda', text: 'Signals room, final night: two operators signed in. The second name has been cut out with a blade, neatly, along a ruler.' },
  { id: 'n6', at: [868, -78], title: 'Child\'s list, Linden', text: 'Things to bring: Bear. The blue cup. Papa\'s good boots because he forgot them.' },
  { id: 'n7', at: [1135, -470], title: 'Blackpine ration ledger', text: 'Forty blankets, all stencilled OPEN HANDS. Quartermaster says stop asking where they came from.' },
  { id: 'n8', at: [762, 455], title: 'Miller\'s tally', text: 'Paid the Holdfast nine sacks. Paid the Meridian man eleven. Kept two. A tax is a tax, whichever hat it wears.' },
  { id: 'n9', at: [288, 1290], title: 'Geologist\'s note', text: 'The samples are extraordinary. I have been asked to describe them as disappointing.' },
  { id: 'n10', at: [-452, 1102], title: 'Freight docket', text: 'Eleven wagons in, eleven out, no weight recorded. Signed V.' },
  { id: 'n11', at: [682, 1192], title: 'Chalk on a furnace door', text: 'WE MADE RAILS HERE. THEN SHELLS. SOMEBODY PLEASE MAKE RAILS AGAIN.' },
  { id: 'n12', at: [-1425, 178], title: 'Border visitors\' book', text: 'Purpose of journey: Home. Purpose of journey: Home. Purpose of journey: Home. Refused, refused, refused.' },
  { id: 't1', at: [96, -1438], title: 'Tag: Pell, A.', text: 'Nineteen. He asked you whether it would snow. You said no, to make him laugh.' },
  { id: 't2', at: [-660, -1235], title: 'Tag: Anders, K.', text: 'Radio operator. The set was still warm when they found it, tuned to a frequency nobody admits to using.' },
  { id: 't3', at: [505, -628], title: 'Tag: Ruiz, M.', text: 'He carried the spare plasma because you asked him to. All of it was found unopened.' },
  { id: 't4', at: [-960, -250], title: 'Tag: Sorin, D.', text: 'He had two weeks left. He had counted them on the inside of his helmet.' },
  { id: 't5', at: [1172, -520], title: 'Tag: Kade, J.', text: 'She pushed you off the road. That is the part you leave out.' },
]
export const HEIGHT: Record<string, [number, number]> = { marek_a: [191, 182], marek_b: [191, 182], marek_c: [191, 182], ilse: [180, 174], joss: [206, 186], mira: [160, 166], leena: [154, 162], strand: [206, 184], rourke: [213, 191], vance: [207, 188], tomas: [172, 170], civ_m1: [177, 177], civ_m2: [167, 172], civ_m3: [199, 183], civ_f1: [163, 166], civ_f2: [155, 160], civ_f3: [159, 164], hold_a: [184, 180], hold_b: [184, 181], hold_c: [184, 178], hold_f: [169, 169], mer_a: [194, 182], mer_b: [201, 184], mer_c: [194, 181], mer_heavy: [228, 196], lantern: [194, 181] }

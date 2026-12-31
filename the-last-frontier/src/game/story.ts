import { place, type V2 } from './world.ts'
export type Line = [who: string, text: string, emo?: string]
export interface Choice { text: string; set?: Record<string, any>; rep?: Record<string, number>; bond?: Record<string, number>; next?: Line[] }
export interface Dialogue { lines: Line[]; choices?: Choice[]; after?: Line[] }
export interface Foes { g?: string; f: 'hold' | 'mer'; n: number; at: V2; r?: number; types?: string[]; alert?: boolean; cmd?: string }
export interface Fx { xp?: number; res?: Record<string, number>; rep?: Record<string, number>; bond?: Record<string, number>; set?: Record<string, any>; recruit?: string; weapon?: string; ammo?: Record<string, number>; level?: string; vehicle?: string; safe?: string; note?: string; skill?: number; clear?: string }
export interface Step {
  t: 'goto' | 'talk' | 'kill' | 'clues' | 'treat' | 'pickup' | 'hold' | 'defend' | 'convoy' | 'escort' | 'chase' | 'drive' | 'observe' | 'tow' | 'dlg' | 'sleep'
  text: string; at?: V2; r?: number; dlg?: string; on?: Line[]; done?: Line[]; foes?: Foes[]; g?: string
  npc?: string; items?: { at: V2; label: string; text?: Line }[]; patients?: { at: V2; char: string; name: string; cond: string }[]
  sec?: number; label?: string; waves?: Foes[][]; veh?: string; vehs?: string[]; road?: string[]; rev?: boolean; to?: V2; time?: number
  extras?: { id: string; at: V2; anim?: string; ry?: number }[]; hour?: number; weather?: string; quiet?: boolean; fx?: Fx; onfoot?: boolean; load?: number; name?: string
}
export interface Mission { id: string; act: number; title: string; kind: string; brief: string; region: string; giver?: string; at?: V2; steps: Step[]; reward: Fx; main: boolean; need?: (s: any) => boolean; flash?: boolean; close?: Line[] }
export const P = (id: string, dx = 0, dz = 0): V2 => { const p = place(id); return [p.x + dx, p.z + dz] }
export const SPEAK: Record<string, { name: string; voice: string; color: string }> = {
  marek: { name: 'Marek', voice: 'am_michael', color: '#dfe6e8' }, ilse: { name: 'Ilse', voice: 'bf_emma', color: '#9cc4dd' }, joss: { name: 'Joss', voice: 'am_onyx', color: '#e0ab6e' },
  mira: { name: 'Mira', voice: 'bf_isabella', color: '#a9c98a' }, leena: { name: 'Dr Farrow', voice: 'af_bella', color: '#e09a8a' }, tomas: { name: 'Tomas', voice: 'bm_lewis', color: '#cdc5b2' },
  strand: { name: 'Strand', voice: 'bm_george', color: '#c9ced3' }, rourke: { name: 'Rourke', voice: 'am_fenrir', color: '#d08a5a' }, vance: { name: 'Vance', voice: 'am_adam', color: '#d46a5e' },
  pell: { name: 'Pell', voice: 'am_puck', color: '#dfe6e8' }, radio: { name: 'Radio', voice: 'bm_daniel', color: '#9aa7ad' }, woman: { name: 'Survivor', voice: 'af_sarah', color: '#dcd2c4' }, man: { name: 'Driver', voice: 'am_liam', color: '#dcd2c4' }, title: { name: '', voice: 'bm_daniel', color: '#fff' },
}
export const ACTS = ['', 'Return', 'Survivors', 'Old Wounds', 'The Divide', 'The Last Frontier']
export const INTRO: Line[] = [
  ['radio', 'All stations, all stations. Hold position at Korva Pass. Evacuation is en route. Hold position.'],
  ['marek', 'That was the last order of the war. Nine of us heard it. Four of us walked down.', 'sad'],
  ['marek', 'I was the medic. They ask what that was like, and I tell them it was cold.'],
  ['marek', 'Eleven days ago an aid convoy vanished on the same road. Forty beds of medicine, six people, one doctor.'],
  ['marek', 'Nobody is looking for them. So I bought a truck.', 'determined'],
]
export const D: Record<string, Dialogue> = {
  halden_meet: { lines: [
    ['ilse', 'You got old, Marek.'], ['marek', 'You got promoted.'],
    ['ilse', 'Nobody promotes anyone here. I had a rifle and I stayed awake, so now I run the watch.'],
    ['marek', 'Convoy Seven. Open Hands. They would have come through here.'],
    ['ilse', 'They did. They drank our tea, fixed our water pump, and left at dawn on the north road. Then nothing.', 'sad'],
    ['ilse', 'Before you go chasing ghosts, there is a boy in the clinic with a hole in his leg and nobody who knows what to do about it.', 'determined'],
  ], choices: [
    { text: 'Take me to him.', bond: { ilse: 8 }, rep: { valley: 4 }, next: [['ilse', 'There he is. I wondered if you had left that part of you on the mountain.', 'happy']] },
    { text: 'I stopped being a medic at Korva.', next: [['ilse', 'Then stop somewhere else. He is bleeding here.', 'angry']] },
  ] },
  halden_after: { lines: [['ilse', 'He will keep the leg. His mother has been told, so expect to be fed.', 'happy'], ['ilse', 'The convoy filed its last position at Kilometre Thirty-One. That is Holdfast country now. Deserters, mostly. Ours and theirs.'], ['marek', 'Lend me a rifle.'], ['ilse', 'Take the carbine from the rack. And Marek, look at that wreck like a medic. Tell me what killed it.']] },
  wreck: { lines: [
    ['marek', 'No bodies. No blood on the seats. The fire was set afterward, from outside.'],
    ['marek', 'Raiders take tyres, fuel, batteries. All of that is still here. They only took the crates.'],
    ['ilse', 'Over the radio, please. In words I will like.', 'neutral'],
    ['marek', 'This was not a robbery, Ilse. Somebody searched it. And the people walked away into the trees with their hands tied.', 'determined'],
  ] },
  leena_found: { lines: [
    ['leena', 'If you are going to shoot me, let me finish this dressing first.', 'determined'], ['marek', 'Doctor Farrow. I am a medic. I came for the convoy.'],
    ['leena', 'A medic. Then you can hold this. Press here. Harder than you want to.'], ['leena', 'Three of mine are still alive. Two are not going to stay that way in this cold.', 'sad'],
    ['marek', 'Who took you?'], ['leena', 'Men in rags. But the man who gave the orders had clean boots.'],
  ] },
  leena_talk: { lines: [
    ['leena', 'All three will live. You have good hands. Someone taught you to apologise with them.'],
    ['marek', 'What was in the crates, Doctor?'], ['leena', 'Antibiotics. Plasma. And one steel box from the archive at Fort Edda, addressed to the war crimes tribunal.', 'sad'],
    ['leena', 'Signal logs. From the last night of the war. I was told nobody would look for them in a box of bandages.'],
    ['marek', 'The last night.'], ['leena', 'You have gone very white, Mister Marek.', 'surprised'],
  ], choices: [
    { text: 'I was there. Korva Pass.', bond: { leena: 10 }, next: [['leena', 'Then I think you had better hear what I was carrying. When you are ready. Not before.', 'sad']] },
    { text: 'It is nothing. Keep warm.', next: [['leena', 'I have been a doctor for twenty years. I know what nothing looks like.']] },
  ] },
  clinic_on: { lines: [['leena', 'Listen. Do you hear that? A refrigerator. I could kiss it.', 'happy'], ['ilse', 'First light in that window for three winters. People are standing in the road just looking at it.', 'happy'], ['tomas', 'My wife died in that building in the dark. Thank you for the lamp, son.', 'sad'], ['marek', 'Keep it lit. We are going to need it.']] },
  courier: { lines: [
    ['man', 'I only carry the pouch! I do not read them, I swear I do not read them!', 'afraid'], ['marek', 'Hold still. That ankle is broken. Who do you ride for?'],
    ['man', 'The Holdfast get paid in rifles. The rifles come from Meridian. Meridian Security, on the hill, with the clean trucks.', 'afraid'],
    ['marek', 'Meridian guards the mine contracts. What do they want with an aid convoy?'], ['man', 'Ask the Colonel. Everybody works for the Colonel.'], ['marek', 'Which colonel?'], ['man', 'Strand.', 'afraid'],
    ['marek', 'Strand gave the order at Korva Pass.', 'angry'],
  ] },
  joss_meet: { lines: [
    ['joss', 'Doc. Of all the bridges in all the world, you walk up to the one I am stuck under.', 'happy'], ['marek', 'You are up to your axles, Joss.'], ['joss', 'I am aware of my axles.'],
    ['joss', 'There are families on the far side waiting for this pump. Get a cable on her before the river takes a liking to it.', 'determined'],
  ] },
  joss_talk: { lines: [
    ['joss', 'I had the truck, you know. That night. Empty, engine hot, forty minutes from the pass.', 'sad'], ['marek', 'They told us you never left the depot.'],
    ['joss', 'I left. I got to Kilometre Thirty-One and a voice on the net told me to turn around. Said you were all already dead.', 'crying'], ['joss', 'You were not already dead, were you?', 'crying'],
    ['marek', 'No. Not yet.', 'sad'],
  ], choices: [
    { text: 'You followed an order. So did I.', bond: { joss: 14 }, next: [['joss', 'Then we are a pair of obedient fools. I am coming with you.', 'determined']] },
    { text: 'You should have kept driving.', bond: { joss: -4 }, next: [['joss', 'Every night, Doc. Every single night I keep driving. I am coming with you.', 'sad']] },
  ] },
  edda: { lines: [
    ['marek', 'Two reports, same night, same signature. The first says the section was ordered to hold. The second says the medic moved the wounded onto the road against orders.'],
    ['joss', 'That second one is a lie. Who signed it?'], ['marek', 'Ilse.', 'sad'],
    ['joss', 'Oh, Doc.', 'sad'], ['marek', 'And there is a third sheet. A ceasefire notice. Received here at eighteen hundred hours. Three hours and forty minutes before we were told to hold.', 'angry'],
  ] },
  ilse_truth: { lines: [
    ['ilse', 'You went to Edda.'], ['marek', 'You wrote that I killed them.', 'angry'],
    ['ilse', 'Strand put two papers on the table. If the section failed under orders, the families got nothing. If one man made an error, they got pensions.', 'sad'],
    ['ilse', 'Five families, Marek. I weighed them against you. I have weighed it every day since.', 'crying'],
  ], choices: [
    { text: 'I would have signed it too.', bond: { ilse: 18 }, set: { ilse: 'forgiven' }, next: [['ilse', 'Do not be kind to me. I will not be able to stand up.', 'crying'], ['marek', 'Then sit. We have time now.']] },
    { text: 'You should have asked me.', bond: { ilse: 6 }, set: { ilse: 'honest' }, next: [['ilse', 'Yes. I should have. I was afraid you would say yes.', 'sad']] },
    { text: 'I am not ready to forgive that.', bond: { ilse: -6 }, set: { ilse: 'cold' }, next: [['ilse', 'Good. One of us should not be. But I am still on your side of the wall.', 'determined']] },
  ] },
  mira_meet: { lines: [
    ['mira', 'That is close enough. You walk like Lantern Section. Heavy on the left foot.'], ['marek', 'You were across the valley from us.'],
    ['mira', 'My brother was. I came later, to carry him home.', 'sad'], ['mira', 'He had a letter in his pocket. It said the war ended at six o\'clock. He was killed at midnight.', 'sad'],
    ['marek', 'Nobody told us either.'], ['mira', 'I know. I have been watching you be sorry for a week. It is very loud.'],
    ['mira', 'The Holdfast lieutenant in that camp sold your convoy. Help me ask him about it.', 'determined'],
  ] },
  mira_join: { lines: [['mira', 'He says Rourke is tired of being Meridian\'s dog. That is useful. A tired dog can be fed.'], ['marek', 'You could go home, Mira.'], ['mira', 'I did go home. It was mostly chimneys. I would rather help you build something.', 'happy']] },
  flash1: { lines: [['pell', 'Doc? You think it is going to snow?'], ['marek', 'No.'], ['pell', 'It is snowing, Doc.', 'happy'], ['marek', 'Then stop asking me things.'], ['pell', 'Yes, Doc.', 'laughing']] },
  flash2: { lines: [
    ['radio', 'Lantern, this is Command. Evacuation truck is four minutes from your position. Move your wounded onto the road. I say again, onto the road.'],
    ['marek', 'Ilse, they want them on the road.'], ['ilse', 'Then put them on the road, Marek. That is our ride home.', 'determined'], ['pell', 'See? I told you somebody was coming.', 'happy'],
  ] },
  flash3: { lines: [['marek', 'There was no truck. The road was the only place on that mountain they had the range for.', 'sad'], ['marek', 'I have been carrying the wrong stone. It was heavy enough. It just was not mine.', 'crying'], ['mira', 'Come down, Marek. It is getting dark, and the living are waiting.', 'sad']] },
  rourke: { lines: [
    ['rourke', 'So you are the medic who keeps walking through my checkpoints.'], ['marek', 'You kept six aid workers in a pen, Rourke.', 'angry'],
    ['rourke', 'I kept two hundred deserters alive through winter. Meridian paid in flour. You want to weigh those, bring a scale.', 'determined'],
    ['rourke', 'The Colonel is finished with us. He has a concession to sign, and we are untidy. I would sooner hold a wall for Halden than be swept off a road.'],
    ['ilse', 'He burned Linden.', 'angry'], ['rourke', 'I was ordered to empty it. I emptied it. Nobody died in Linden.'],
  ], choices: [
    { text: 'Stand with us. Your people get land and a trial.', set: { holdfast: 'ally' }, rep: { north: 6, valley: -4 }, bond: { mira: 8, ilse: -6 }, next: [['rourke', 'A trial. Hah. Fine. I will bring my own chair.', 'laughing']] },
    { text: 'Leave the valley. Tonight. Unarmed.', set: { holdfast: 'gone' }, rep: { valley: 8, east: 6 }, bond: { ilse: 8 }, next: [['rourke', 'You will want those rifles before the week is out, medic.', 'angry']] },
    { text: 'You answer for the convoy here and now.', set: { holdfast: 'broken' }, rep: { valley: 4 }, bond: { leena: -6, joss: 4 }, next: [['rourke', 'Thought so. Boys! Get up!', 'angry']] },
  ] },
  ledger: { lines: [
    ['marek', 'It is all here. Survey dates, freight, the concession. They found the Dray seam four months before the end.'],
    ['mira', 'And the border would freeze where the armies stood when the paper was signed.'], ['marek', 'So Strand needed one more night. Nine hours, to move the line past the mine.', 'angry'],
    ['joss', 'He kept a war going. For a hole in the ground.', 'angry'],
  ] },
  vance_end: { lines: [['vance', 'I cut the relay. Strand held the paper and I pulled the breaker. Is that what you wanted to hear?', 'afraid'], ['marek', 'I want the tape.'], ['vance', 'It is still in the relay. He keeps it. He listens to it, medic. That is the worst thing I know about him.', 'afraid']] },
  council: { lines: [
    ['ilse', 'Every village is in this room. That has not happened since before my mother was born.'], ['joss', 'Trucks are fuelled. Yard first, border second, relay last. He cannot be in all three.', 'determined'],
    ['mira', 'He will be at the relay. He will want to hear it one more time.'], ['leena', 'And when we have the tape? What do we do with it?'],
    ['tomas', 'The dead can wait, son. They are good at it. Ask what the children need.', 'sad'],
  ], choices: [
    { text: 'We broadcast it. Everyone hears the truth.', set: { path: 'expose' }, bond: { mira: 10, leena: 10 }, next: [['mira', 'Both sides of the mountain. At once. Yes.', 'determined']] },
    { text: 'We trade it. Meridian leaves, the land stays ours.', set: { path: 'protect' }, bond: { ilse: 10, joss: 6 }, next: [['ilse', 'Silence for a valley. I know that bargain. This time we make it with our eyes open.', 'sad']] },
    { text: 'Strand does not walk off that mountain.', set: { path: 'pursue' }, bond: { joss: 10, leena: -8 }, next: [['leena', 'You are a medic, Marek. Be certain you can still say that tomorrow.', 'sad']] },
  ] },
  strand: { lines: [
    ['strand', 'Sergeant Marek. You were a good medic. I read your file the same night I spent you.'], ['marek', 'Nine hours. You had the ceasefire in your hand.', 'angry'],
    ['strand', 'I had a frontier with no road, no money, and no future. I bought it one. Five soldiers. Generals have paid more for a hill.'],
    ['marek', 'Say their names.', 'determined'], ['strand', 'You know I cannot.'], ['marek', 'Pell. Anders. Ruiz. Sorin. Kade.', 'crying'],
  ] },
  end_expose: { lines: [['marek', 'To everyone who can hear this. My name is Daniel Marek. I was the medic at Korva Pass. This is what happened there.', 'determined'], ['strand', 'You will have lawyers here before you have bread.', 'sad'], ['marek', 'Then we will feed them.']] },
  end_protect: { lines: [['marek', 'You sign the land over. All of it. Your trucks are across the border by morning, and this tape stays in a drawer in Halden.', 'determined'], ['strand', 'And if I come back?'], ['marek', 'Then it will not be in a drawer.'], ['strand', 'You would let them go on thinking it was you.', 'surprised'], ['marek', 'I know it was not. That turns out to be enough.', 'sad']] },
  end_pursue: { lines: [['strand', 'Well. Do it, then. You have come a long way for it.'], ['marek', 'Yes.', 'sad'], ['marek', 'I thought there would be something after this. There is only the wind.', 'crying']] },
}
const W: Mission[] = [
  { id: 'm1', act: 1, main: true, title: 'The Road Back', kind: 'Mountain crossing', region: 'west', brief: 'Cross the western mountains into the frontier for the first time in years, and follow the road down to Halden.', steps: [
    { t: 'goto', text: 'Drive the pickup down the mountain road', at: [-1432, -310], r: 16, veh: 'pickup', hour: 6.6, weather: 'fog', on: [['marek', 'Same road. Same ruts. They never did fix it.']] },
    { t: 'clues', text: 'Search the abandoned checkpoint', items: [{ at: [-1418, -285], label: 'Read the notice board', text: ['marek', 'Missing persons. Hundreds of them. Somebody keeps the plastic clean.'] }, { at: [-1438, -262], label: 'Check the burnt truck', text: ['marek', 'Meridian Security. Private outfit. What are they doing on a public road?'] }] },
    { t: 'kill', text: 'Drive off the looters at the border road', g: 'a', at: [-1396, -90], foes: [{ g: 'a', f: 'hold', n: 3, at: [-1396, -90], r: 14, types: ['scout', 'rifle', 'scout'] }], on: [['man', 'Hey! That truck is ours now!', 'angry']] , fx: { res: { parts: 3 } } },
    { t: 'treat', text: 'Help the wounded traveller', patients: [{ at: [-1383, -40], char: 'civ_m2', name: 'Aldo', cond: 'Gunshot, left thigh' }], done: [['man', 'You are a real medic? God. There used to be one on every road.', 'sad']] },
    { t: 'goto', text: 'Follow the road east to Halden', at: P('halden', -100, 5), r: 26, on: [['radio', 'Halden watch to unknown vehicle. Come in slow, hands where the sun can see them.']] },
    { t: 'talk', text: 'Find Ilse Brandt in the square', npc: 'ilse', dlg: 'halden_meet' },
  ], reward: { xp: 120, rep: { valley: 8 }, safe: 'halden' } },
  { id: 'm2', act: 1, main: true, title: 'What the Hands Remember', kind: 'Medical', region: 'valley', brief: 'The clinic in Halden has patients and no medic. For tonight, it has you.', steps: [
    { t: 'treat', text: 'Stabilise the patients at the clinic', patients: [{ at: P('halden', 64, 50), char: 'civ_m3', name: 'Emil', cond: 'Shrapnel, lower leg' }, { at: P('halden', 69, 51), char: 'civ_f2', name: 'Berta', cond: 'Hypothermia' }], done: [['woman', 'He is breathing. He is breathing properly. Oh, thank you.', 'crying']] },
    { t: 'talk', text: 'Speak with Ilse', npc: 'ilse', dlg: 'halden_after', fx: { weapon: 'carbine', ammo: { rifle: 120 } } },
  ], reward: { xp: 120, bond: { ilse: 6 }, rep: { valley: 6 }, res: { med: 3 } } },
  { id: 'm3', act: 1, main: true, title: 'Kilometre Thirty-One', kind: 'Reconnaissance', region: 'north', brief: 'Convoy Seven was last heard from on the north-east road. Read the wreck. Find out who walked away from it.', steps: [
    { t: 'goto', text: 'Follow the convoy road to Kilometre 31', at: P('wreck', -52, 78), r: 24 },
    { t: 'observe', text: 'Scout the wreck with binoculars [B]', at: P('wreck'), sec: 2.2, foes: [{ g: 'w', f: 'hold', n: 5, at: P('wreck', 4, -2), r: 20, types: ['rifle', 'scout', 'rifle', 'shotgun', 'rifle'] }], on: [['ilse', 'Halden to Marek. Use your eyes before your rifle. You used to be good at that.']] },
    { t: 'kill', text: 'Clear the scavengers', g: 'w', at: P('wreck') },
    { t: 'clues', text: 'Investigate the convoy', items: [{ at: P('wreck', 7, -4), label: 'Examine the burnt truck', text: ['marek', 'Fuel poured from outside. The tank never went up.'] }, { at: P('wreck', -8, 7), label: 'Examine the open crates', text: ['marek', 'They opened every crate and left the morphine. Who leaves morphine?'] }, { at: P('wreck', 14, 10), label: 'Examine the footprints', text: ['marek', 'Six sets, short steps. Tied. One of them stopped to drop gauze, every twenty metres. Clever.'] }] },
    { t: 'dlg', text: '', dlg: 'wreck' },
  ], reward: { xp: 180, res: { med: 4, parts: 4 }, rep: { north: 4 } } },
  { id: 'm4', act: 2, main: true, title: 'Smoke in the Pines', kind: 'Infiltration', region: 'east', brief: 'The gauze trail crosses the river and climbs into the eastern forest. Someone is running a camp up there.', steps: [
    { t: 'goto', text: 'Cross the river bridge and reach the forest trail', at: [1078, -300], r: 26, on: [['ilse', 'There is an old forestry clearing north of Linden. If I had to hide forty blankets, that is where.']] },
    { t: 'observe', text: 'Observe Blackpine Camp [B]', at: P('blackpine'), sec: 2.5, hour: 19.6, weather: 'fog', foes: [{ g: 'c', f: 'hold', n: 8, at: P('blackpine', 0, 0), r: 34, types: ['rifle', 'scout', 'rifle', 'shotgun', 'rifle', 'scout', 'rifle', 'heavy'] }] },
    { t: 'goto', text: 'Reach the prisoner tent', at: P('blackpine', 22, -22), r: 5, quiet: true, onfoot: true, on: [['marek', 'Quietly. If they panic, the prisoners pay for it.']] },
    { t: 'talk', text: 'Speak to the doctor', npc: 'leena', dlg: 'leena_found', at: P('blackpine', 24, -24) },
  ], reward: { xp: 240, rep: { east: 6 }, bond: { leena: 6 } } },
  { id: 'm5', act: 2, main: true, title: 'Golden Hour', kind: 'Time-sensitive rescue', region: 'east', brief: 'Three convoy staff are dying of cold and blood loss. The only beds in the frontier are in Halden.', steps: [
    { t: 'treat', text: 'Stabilise the convoy survivors', time: 170, patients: [{ at: P('blackpine', 20, -27), char: 'civ_f1', name: 'Hana', cond: 'Gunshot, shoulder' }, { at: P('blackpine', 25, -29), char: 'civ_m1', name: 'Petr', cond: 'Internal bleeding' }, { at: P('blackpine', 29, -26), char: 'civ_f3', name: 'Suri', cond: 'Severe hypothermia' }], on: [['leena', 'Petr first. Then Hana. Suri will argue, ignore her.', 'determined']] },
    { t: 'kill', text: 'Hold off the returning patrol', g: 'p', at: P('blackpine', -10, 25), foes: [{ g: 'p', f: 'hold', n: 6, at: P('blackpine', -20, 60), r: 18, alert: true, types: ['rifle', 'scout', 'rifle', 'shotgun', 'rifle', 'rifle'] }] },
    { t: 'drive', text: 'Drive the ambulance to Halden', veh: 'ambulance', at: P('blackpine', -4, 30), to: P('halden', 58, 38), r: 18, time: 260, load: 3, on: [['leena', 'Their ambulance, our luck. Drive as if they are made of glass.', 'determined']] },
    { t: 'talk', text: 'Speak to Dr Farrow', npc: 'leena', dlg: 'leena_talk' },
  ], reward: { xp: 300, recruit: 'leena', rep: { valley: 8, east: 4 }, res: { med: 5 }, vehicle: 'ambulance' } },
  { id: 'm6', act: 2, main: true, title: 'A Light in the Window', kind: 'Supply recovery', region: 'valley', brief: 'The clinic needs a generator core and its stolen medicine. Linden has one, under a floor. The Holdfast have the other.', steps: [
    { t: 'pickup', text: 'Recover the generator core and supplies from Linden', foes: [{ g: 'l', f: 'hold', n: 6, at: P('linden', 0, 0), r: 42, types: ['rifle', 'shotgun', 'scout', 'rifle', 'rifle', 'scout'] }], items: [{ at: P('linden', 30, 26), label: 'Take the generator core' }, { at: P('linden', -34, -22), label: 'Take the medical crate' }, { at: P('linden', 12, -44), label: 'Take the copper wiring' }] },
    { t: 'goto', text: 'Bring everything back to the clinic', at: P('halden', 56, 40), r: 12 },
    { t: 'hold', text: 'Install the generator', at: P('halden', 78, 74), label: 'Connect the generator', sec: 5, fx: { level: 'halden' } },
    { t: 'talk', text: 'See the lights with Leena', npc: 'leena', dlg: 'clinic_on' },
  ], reward: { xp: 260, rep: { valley: 14 }, res: { parts: 8, med: 4 } } },
  { id: 'm7', act: 2, main: true, title: 'Clean Boots', kind: 'Pursuit', region: 'west', brief: 'Survivors describe an officer with clean boots and a motorcycle courier who visits the old signal bunker at the Line.', steps: [
    { t: 'clues', text: 'Search the Old Line bunkers for Meridian orders', foes: [{ g: 'o', f: 'mer', n: 4, at: P('oldline', 10, 10), r: 32, types: ['rifle', 'rifle', 'scout', 'rifle'] }], items: [{ at: P('oldline', -22, 18), label: 'Read the order sheet', text: ['marek', 'Payment to the Holdfast. Twelve rifles per aid worker, delivered alive.'] }, { at: P('oldline', 26, -20), label: 'Check the field radio', text: ['marek', 'Courier due on the oldline road. Motorcycle. That is him now.'] }] },
    { t: 'chase', text: 'Catch the Meridian courier', veh: 'bike', road: ['oldline', 'west'], rev: true, at: P('oldline', -8, 34), on: [['radio', 'Courier Nine, you have company. Ride.']] },
    { t: 'dlg', text: '', dlg: 'courier' },
  ], reward: { xp: 280, rep: { west: 8 }, res: { fuel: 5 }, weapon: 'mp5', ammo: { pistol: 90 } } },
  { id: 'm8', act: 3, main: true, title: 'Up to the Axles', kind: 'Vehicle recovery', region: 'south', brief: 'Joss Adeyemi drove for Lantern Section. Word is he is stuck in the river under the south bridge, arguing with it.', steps: [
    { t: 'talk', text: 'Find Joss at the south river crossing', npc: 'joss', dlg: 'joss_meet', at: [62, 704] },
    { t: 'tow', text: 'Tow the truck out of the ford (attach with E)', veh: 'truck', at: [40, 728], to: [70, 668], r: 15 },
    { t: 'kill', text: 'Meridian patrol: protect the truck', g: 't', at: [70, 660], foes: [{ g: 't', f: 'mer', n: 6, at: [105, 610], r: 14, alert: true, types: ['rifle', 'scout', 'rifle', 'rifle', 'shotgun', 'rifle'] }], on: [['joss', 'Clean trucks on the road. Clean trucks are never good news.', 'afraid']] },
    { t: 'talk', text: 'Talk to Joss', npc: 'joss', dlg: 'joss_talk', at: [62, 684] },
  ], reward: { xp: 280, recruit: 'joss', rep: { south: 10 }, vehicle: 'truck', res: { fuel: 6 }, safe: 'mine' } },
  { id: 'm9', act: 3, main: true, title: 'Two Reports', kind: 'Investigation', region: 'north', brief: 'Fort Edda ran the northern sector on the last night. Its archive should say who gave the order, and when.', steps: [
    { t: 'goto', text: 'Reach Fort Edda in the northern mountains', at: P('edda', 52, 40), r: 30, weather: 'snow' },
    { t: 'clues', text: 'Find the records of Operation Winterlight', foes: [{ g: 'e', f: 'mer', n: 8, at: P('edda', -5, -5), r: 46, types: ['rifle', 'rifle', 'marksman', 'rifle', 'heavy', 'scout', 'rifle', 'shotgun'] }], items: [{ at: P('edda', -34, -20), label: 'Search the command office', text: ['marek', 'Winterlight. After-action report. It has two versions.'] }, { at: P('edda', 28, -34), label: 'Search the signals room', text: ['marek', 'The message log. A page is missing, but the carbon is still in the machine.'] }, { at: P('edda', 6, 32), label: 'Search the medical store', text: ['marek', 'My own request for evacuation. Stamped, received, and filed. Nobody sent it on.'] }] },
    { t: 'dlg', text: '', dlg: 'edda' },
    { t: 'talk', text: 'Confront Ilse in Halden', npc: 'ilse', dlg: 'ilse_truth' },
  ], reward: { xp: 340, recruit: 'ilse', weapon: 'sks', ammo: { heavy: 60 }, rep: { north: 6 }, skill: 1 } },
  { id: 'm10', act: 3, main: true, title: 'The Other Side of the Valley', kind: 'Tactical combat', region: 'east', brief: 'Someone has been leaving cartridge cases on your trail, standing upright, like an invitation.', steps: [
    { t: 'talk', text: "Meet the stranger near Orrin's Mill", npc: 'mira', dlg: 'mira_meet', at: P('mill', -30, -40) },
    { t: 'kill', text: 'Defeat Lieutenant Harl and his guards', g: 'h', at: [985, 260], foes: [{ g: 'h', f: 'hold', n: 7, at: [985, 260], r: 28, types: ['rifle', 'shotgun', 'marksman', 'rifle', 'scout', 'rifle', 'rifle'] }, { g: 'h', f: 'hold', n: 1, at: [990, 255], r: 4, cmd: 'harl' }], on: [['mira', 'Timber station, east of the road. I will take the high ground. You take the blame.']] },
    { t: 'talk', text: 'Regroup with Mira', npc: 'mira', dlg: 'mira_join', at: [962, 280] },
  ], reward: { xp: 340, recruit: 'mira', weapon: 'marksman', ammo: { heavy: 40 }, rep: { east: 10 }, safe: 'mill', clear: 'o_wood' } },
  { id: 'm11', act: 3, main: true, title: 'Winterlight', kind: 'Mountain traversal', region: 'north', brief: 'There is one place in the frontier you have not gone back to. Mira says the cairns need tending.', steps: [
    { t: 'goto', text: 'Climb the trail to Korva Pass on foot', at: P('pass', 22, 20), r: 12, onfoot: true, weather: 'snow', hour: 15.5, on: [['mira', 'I will walk with you. I do not need you to talk.']] },
    { t: 'hold', text: 'Tend the cairns', at: P('pass', 0, -10), label: 'Set the stones back', sec: 5, done: [['marek', 'Pell. Anders. Ruiz. Sorin. Kade.', 'sad']] },
  ], reward: { xp: 120 } },
  { id: 'm11b', act: 3, main: true, flash: true, title: 'The Last Night of the War', kind: 'Memory', region: 'north', brief: 'Korva Pass. Twenty-one forty hours. The war has been over since six.', steps: [
    { t: 'dlg', text: '', dlg: 'flash1', hour: 23, weather: 'storm', extras: [{ id: 'lantern', at: P('pass', 3, 2) }, { id: 'lantern', at: P('pass', -9, 6), anim: 'cover' }] },
    { t: 'defend', text: 'Hold Korva Pass', at: P('pass'), r: 40, waves: [[{ f: 'mer', n: 4, at: P('pass', -45, 32), r: 8, alert: true }], [{ f: 'mer', n: 5, at: P('pass', 48, 30), r: 8, alert: true }]] },
    { t: 'treat', text: 'Stabilise the wounded', time: 120, patients: [{ at: P('pass', 5, -3), char: 'lantern', name: 'Ruiz', cond: 'Gunshot, abdomen' }, { at: P('pass', -7, 2), char: 'lantern', name: 'Sorin', cond: 'Blast injury' }, { at: P('pass', 1, 9), char: 'lantern', name: 'Pell', cond: 'Gunshot, leg' }] },
    { t: 'dlg', text: '', dlg: 'flash2' },
    { t: 'goto', text: 'Move to the road and signal the truck', at: P('pass', 20, 24), r: 6 },
    { t: 'dlg', text: '', dlg: 'flash3' },
  ], reward: { xp: 400, skill: 1, bond: { mira: 12, ilse: 6 } } },
  { id: 'm12', act: 4, main: true, title: 'Lines on a Map', kind: 'Alliance', region: 'south', brief: 'Rourke, who commands the Holdfast, wants to talk before Meridian finishes with him. The Karst Works, no tricks, he says.', steps: [
    { t: 'talk', text: 'Meet Rourke at the Karst Works', npc: 'rourke', dlg: 'rourke', at: P('works', -8, 6) },
  ], reward: { xp: 260, rep: { south: 6 }, clear: 'o_works' } },
  { id: 'm13', act: 4, main: true, title: 'Bread and Diesel', kind: 'Convoy protection', region: 'south', brief: 'Halden will not last a siege on what it has. Two trucks of flour and fuel leave the mine at noon. Bring them home.', steps: [
    { t: 'goto', text: 'Meet the convoy at Dray Mine', at: P('mine', -14, -62), r: 20 },
    { t: 'convoy', text: 'Protect the supply trucks to Halden', vehs: ['boxtruck', 'tanker'], road: ['south'], rev: true, on: [['joss', 'Keep off my bumper and keep them off my tyres.', 'determined']], waves: [[{ f: 'mer', n: 4, at: [215, 940], r: 12, alert: true }], [{ f: 'mer', n: 4, at: [60, 520], r: 14, alert: true }, { f: 'mer', n: 1, at: [70, 540], r: 5, types: ['marksman'], alert: true }], [{ f: 'mer', n: 5, at: [70, 330], r: 14, alert: true }]] },
  ], reward: { xp: 360, res: { food: 14, fuel: 12 }, rep: { valley: 10, south: 10 }, clear: 'o_road' } },
  { id: 'm14', act: 4, main: true, title: 'Hold the Square', kind: 'Settlement defence', region: 'valley', brief: 'Captain Vance is coming with a column. Halden has walls on three sides and an hour to think about the fourth.', steps: [
    { t: 'talk', text: 'Prepare with Ilse', npc: 'ilse', dlg: 'defence' },
    { t: 'hold', text: 'Arm the barricade charges', at: P('halden', -104, -20), label: 'Set the charges', sec: 3.5 },
    { t: 'defend', text: 'Defend Halden', at: P('halden'), r: 120, hour: 20, weather: 'rain', waves: [[{ f: 'mer', n: 6, at: P('halden', -150, 0), r: 16, alert: true }], [{ f: 'mer', n: 5, at: P('halden', 30, 160), r: 14, alert: true }, { f: 'mer', n: 3, at: P('halden', 160, -40), r: 12, alert: true, types: ['shotgun', 'marksman', 'rifle'] }], [{ f: 'mer', n: 6, at: P('halden', -50, -150), r: 16, alert: true, types: ['heavy', 'rifle', 'rifle', 'heavy', 'scout', 'rifle'] }, { f: 'mer', n: 1, at: P('halden', -52, -158), r: 4, cmd: 'vance1', alert: true }]], on: [['vance', 'People of Halden. You are sheltering a deserter and stolen property. Send both out, and keep your roofs.', 'angry']] },
    { t: 'treat', text: 'Treat the wounded', patients: [{ at: P('halden', -30, 12), char: 'civ_m1', name: 'Jonas', cond: 'Gunshot, forearm' }, { at: P('halden', 18, 34), char: 'civ_f3', name: 'Lin', cond: 'Concussion' }, { at: P('halden', -12, -28), char: 'tomas', name: 'Tomas', cond: 'Chest wound' }], done: [['tomas', 'I have been shot at by professionals, son. Those were not professionals.', 'happy']] },
  ], reward: { xp: 460, rep: { valley: 18 }, res: { parts: 14 }, bond: { ilse: 8, joss: 6, mira: 6, leena: 8 } } },
  { id: 'm15', act: 4, main: true, title: 'The Ledger', kind: 'Night infiltration', region: 'south', brief: 'Meridian keeps its books at the Sudbrook rail yard. Go at night. Come back with the page that explains everything.', steps: [
    { t: 'goto', text: 'Approach the rail yard', at: P('yard', 96, 55), r: 26, hour: 22.5, weather: 'fog' },
    { t: 'pickup', text: 'Steal the freight ledger from the yard office', quiet: true, foes: [{ g: 'y', f: 'mer', n: 10, at: P('yard', 0, 0), r: 62, types: ['rifle', 'scout', 'rifle', 'marksman', 'rifle', 'shotgun', 'rifle', 'heavy', 'scout', 'rifle'] }], items: [{ at: P('yard', -46, -38), label: 'Take the ledger' }], on: [['mira', 'Lamps on the north side. Walk where the wagons are.']] },
    { t: 'goto', text: 'Leave the yard unseen', at: P('yard', 125, 90), r: 22 },
    { t: 'dlg', text: '', dlg: 'ledger' },
  ], reward: { xp: 420, res: { parts: 10, fuel: 8 }, weapon: 'scar', ammo: { heavy: 80 }, skill: 1 } },
  { id: 'm16', act: 4, main: true, title: 'Runner', kind: 'Pursuit', region: 'north', brief: 'Vance is running for the relay with the last man who touched the breaker: himself.', steps: [
    { t: 'chase', text: "Stop Captain Vance's vehicle", veh: 'suv', road: ['convoy'], at: [120, -100], on: [['ilse', 'Black car, convoy road, going north like the devil sent a bill. That is Vance.', 'determined']] },
    { t: 'kill', text: 'Defeat Captain Vance', g: 'v', foes: [{ g: 'v', f: 'mer', n: 1, at: [0, 0], r: 4, cmd: 'vance', alert: true }, { g: 'v', f: 'mer', n: 4, at: [0, 0], r: 12, alert: true }] },
    { t: 'dlg', text: '', dlg: 'vance_end' },
  ], reward: { xp: 440, rep: { north: 8 }, vehicle: 'suv', clear: 'o_ford' } },
  { id: 'm17', act: 5, main: true, title: 'Every Village in the Room', kind: 'Council', region: 'valley', brief: 'One night to decide what the truth is for.', steps: [
    { t: 'talk', text: 'Join the council in Halden', npc: 'tomas', dlg: 'council', hour: 19, weather: 'clear' },
    { t: 'sleep', text: 'Rest until dawn at the safehouse', at: P('halden', 92, -66), label: 'Rest until dawn' },
  ], reward: { xp: 200, res: { med: 6, parts: 10 }, ammo: { rifle: 180, heavy: 60, shell: 30, pistol: 90 } } },
  { id: 'm18', act: 5, main: true, title: 'The Last Frontier', kind: 'Multi-location assault', region: 'north', brief: 'Yard, border, relay. Three fronts, one dawn.', steps: [
    { t: 'goto', text: 'Reach the Sudbrook rail yard', at: P('yard', 100, 58), r: 30, hour: 6, weather: 'clear', on: [['joss', 'First stop, Sudbrook. Please keep your arms inside the revolution.', 'happy']] },
    { t: 'kill', text: 'Take the rail yard', g: 'f1', at: P('yard'), foes: [{ g: 'f1', f: 'mer', n: 9, at: P('yard', 0, 0), r: 52, alert: true, types: ['rifle', 'heavy', 'rifle', 'scout', 'marksman', 'rifle', 'shotgun', 'rifle', 'rifle'] }] },
    { t: 'hold', text: 'Destroy the freight control', at: P('yard', -46, -38), label: 'Plant the charge', sec: 4, done: [['joss', 'That is the sound of eleven wagons going nowhere.', 'laughing']] },
    { t: 'goto', text: 'Drive west to the Vell border station', at: P('border', 95, 35), r: 34, on: [['mira', 'There are three hundred people waiting on the far side of that gate. Some of them are mine.', 'determined']] },
    { t: 'kill', text: 'Break the border garrison', g: 'f2', at: P('border'), foes: [{ g: 'f2', f: 'mer', n: 9, at: P('border', 0, 0), r: 46, alert: true, types: ['rifle', 'heavy', 'marksman', 'rifle', 'shotgun', 'rifle', 'rifle', 'scout', 'heavy'] }] },
    { t: 'hold', text: 'Open the border gate', at: P('border', -26, 0), label: 'Raise the barrier', sec: 4, done: [['woman', 'It is open. Mama, look. It is open.', 'crying']] },
    { t: 'goto', text: 'Climb to Korva Relay', at: P('relay', -62, 26), r: 34, weather: 'storm', hour: 17, on: [['ilse', 'All of us, on that mountain, on purpose this time. Lantern Section, moving.', 'determined']] },
    { t: 'kill', text: 'Fight through to the transmitter', g: 'f3', at: P('relay'), foes: [{ g: 'f3', f: 'mer', n: 10, at: P('relay', 5, 0), r: 40, alert: true, types: ['heavy', 'rifle', 'marksman', 'rifle', 'heavy', 'rifle', 'shotgun', 'rifle', 'rifle', 'scout'] }, { g: 'f3', f: 'mer', n: 1, at: P('relay', 14, -16), r: 3, cmd: 'guard' }] },
    { t: 'talk', text: 'Face Colonel Strand', npc: 'strand', dlg: 'strand', at: P('relay', 16, -18) },
  ], reward: { xp: 1000 } },
  // side and companion missions
  { id: 's1', act: 1, main: false, title: 'Water for Westmark', kind: 'Protection', region: 'west', giver: 'Westmark', at: P('westmark', 6, 14), brief: 'Raiders have parked themselves on the village well. The village would like it back.', steps: [
    { t: 'kill', text: 'Clear the raiders from the fields', g: 's', at: P('westmark', -90, 60), foes: [{ g: 's', f: 'hold', n: 5, at: P('westmark', -90, 60), r: 16 }] }, { t: 'hold', text: 'Repair the pump', at: P('westmark', -84, 52), label: 'Repair the pump', sec: 4 } ], reward: { xp: 160, rep: { west: 14 }, res: { food: 6, parts: 3 }, safe: 'westmark' }, need: s => s.done.includes('m2') },
  { id: 's2', act: 1, main: false, title: 'The Bell Rope', kind: 'Supply recovery', region: 'north', giver: 'Skarn', at: P('skarn', 8, 16), brief: 'Skarn\'s winter stores were hidden in the quarry. So, it turns out, were some other people.', steps: [
    { t: 'pickup', text: 'Recover the winter stores from the quarry', foes: [{ g: 's', f: 'hold', n: 5, at: [-90, -640], r: 22 }], items: [{ at: [-98, -650], label: 'Take the grain sacks' }, { at: [-78, -630], label: 'Take the lamp oil' }] }, { t: 'goto', text: 'Return to Skarn', at: P('skarn', 8, 16), r: 12 } ], reward: { xp: 160, rep: { north: 14 }, res: { food: 8, fuel: 4 }, safe: 'skarn', clear: 'o_quarry' }, need: s => s.done.includes('m3') },
  { id: 's3', act: 2, main: false, title: 'Nine Sacks', kind: 'Settlement defence', region: 'east', giver: "Orrin's Mill", at: P('mill', 4, 12), brief: 'The Holdfast collect on Thursdays. It is Thursday.', steps: [
    { t: 'defend', text: "Defend Orrin's Mill", at: P('mill'), r: 60, waves: [[{ f: 'hold', n: 4, at: P('mill', 40, -80), r: 10, alert: true }], [{ f: 'hold', n: 5, at: P('mill', 80, 70), r: 10, alert: true }]] } ], reward: { xp: 200, rep: { east: 16 }, res: { food: 10 } }, need: s => s.done.includes('m5') },
  { id: 's4', act: 2, main: false, title: 'The Walk Home', kind: 'Civilian escort', region: 'east', giver: 'Linden road', at: P('linden', -58, 34), brief: 'Two families want to see whether their houses are still there. They would rather not walk in first.', steps: [
    { t: 'escort', text: 'Escort the families into Linden', extras: [{ id: 'civ_f1', at: P('linden', -60, 36) }, { id: 'civ_m1', at: P('linden', -63, 34) }, { id: 'civ_f2', at: P('linden', -62, 39) }], to: P('linden', 14, 8), foes: [{ g: 's', f: 'hold', n: 4, at: P('linden', 10, -20), r: 18 }] } ], reward: { xp: 200, rep: { east: 14 }, res: { food: 4, parts: 4 }, level: 'linden' }, need: s => s.done.includes('m6') },
  { id: 's5', act: 3, main: false, title: 'Voices on the Line', kind: 'Reconnection', region: 'north', giver: 'Halden watch', at: P('halden', -40, -30), brief: 'Three repeater masts would let every village talk to every other. All three are dark.', steps: [
    { t: 'clues', text: 'Restore the three repeater masts', items: [{ at: [-300, -560], label: 'Restore the ridge repeater', text: ['radio', 'Skarn here. Is somebody there? Skarn here.'] }, { at: [380, 200], label: 'Restore the river repeater', text: ['radio', 'This is the mill. We can hear you. Say something else.'] }, { at: [-620, 420], label: 'Restore the western repeater', text: ['radio', 'Westmark, reading you all. My God, it is good to hear a dull voice.'] }] } ], reward: { xp: 220, rep: { north: 8, valley: 8, east: 8, west: 8, south: 8 }, res: { parts: 6 } }, need: s => s.done.includes('m7') },
  { id: 'c1', act: 3, main: false, title: 'Names on the Wall', kind: 'Companion: Ilse', region: 'north', giver: 'Ilse', at: P('halden', -14, -12), brief: 'Ilse has carried five letters for years. She wants to deliver the first one herself, and does not want to go alone.', steps: [
    { t: 'goto', text: 'Go with Ilse to Skarn', at: P('skarn', -8, 6), r: 12 }, { t: 'hold', text: "Wait with Ilse at the Pell house", at: P('skarn', -16, 14), label: 'Knock', sec: 4 }, { t: 'dlg', text: '', dlg: 'c_ilse' } ], reward: { xp: 260, bond: { ilse: 25 }, rep: { north: 8 }, set: { c1: true } }, need: s => s.done.includes('m9') && s.comp.ilse },
  { id: 'c2', act: 3, main: false, title: 'Forty Minutes', kind: 'Companion: Joss', region: 'north', giver: 'Joss', at: P('halden', -48, 48), brief: 'Joss wants to finish a drive he started years ago. Kilometre 31 to Korva Relay. No turning around.', steps: [
    { t: 'drive', text: 'Drive with Joss from Kilometre 31 to the relay road', veh: 'truck', at: P('wreck', -14, 22), to: [392, -1030], r: 18, time: 150 }, { t: 'dlg', text: '', dlg: 'c_joss' } ], reward: { xp: 260, bond: { joss: 25 }, res: { fuel: 8 }, set: { c2: true } }, need: s => s.done.includes('m9') && s.comp.joss },
  { id: 'c3', act: 3, main: false, title: 'Chimneys', kind: 'Companion: Mira', region: 'west', giver: 'Mira', at: P('mill', -22, -22), brief: 'Mira\'s brother is buried somewhere on the Old Line, on the side nobody tends.', steps: [
    { t: 'clues', text: 'Search the far trenches with Mira', foes: [{ g: 's', f: 'hold', n: 5, at: P('oldline', -40, -30), r: 20 }], items: [{ at: P('oldline', -52, -24), label: 'Check the wooden markers', text: ['mira', 'Not him. But somebody\'s. Straighten it, please.'] }, { at: P('oldline', -44, -48), label: 'Check the collapsed bunker', text: ['mira', 'This one. This is his handwriting on the beam.', 'crying'] }] }, { t: 'dlg', text: '', dlg: 'c_mira' } ], reward: { xp: 260, bond: { mira: 25 }, rep: { west: 8 }, set: { c3: true }, clear: 'o_line' }, need: s => s.done.includes('m10') && s.comp.mira },
  { id: 'c4', act: 3, main: false, title: 'Second Opinion', kind: 'Companion: Leena', region: 'south', giver: 'Dr Farrow', at: P('halden', 52, 44), brief: 'There is a fever at Dray Mine. The company doctor calls it laziness. Leena would like to disagree in person.', steps: [
    { t: 'treat', text: 'Treat the sick miners', patients: [{ at: P('mine', 20, 24), char: 'civ_m3', name: 'Owen', cond: 'Fever, dehydration' }, { at: P('mine', 24, 27), char: 'civ_m1', name: 'Hugo', cond: 'Lung infection' }, { at: P('mine', 28, 23), char: 'civ_m2', name: 'Ernst', cond: 'Crushed hand' }] }, { t: 'pickup', text: 'Take the medicine Meridian withheld', foes: [{ g: 's', f: 'mer', n: 5, at: P('mine', -46, 30), r: 18 }], items: [{ at: P('mine', -48, 34), label: 'Take the locked medicine' }] }, { t: 'dlg', text: '', dlg: 'c_leena' } ], reward: { xp: 260, bond: { leena: 25 }, rep: { south: 14 }, res: { med: 8 }, set: { c4: true } }, need: s => s.done.includes('m8') && s.comp.leena },
]
Object.assign(D, {
  defence: { lines: [['ilse', 'He will come up the west road, because he thinks we are frightened, and frightened people watch the west.', 'determined'], ['ilse', 'Charges on the barricade. Wounded to the clinic. And Marek, nobody goes onto the road. Not for anyone\'s orders.', 'sad']] },
  c_ilse: { lines: [['woman', 'You are the one who wrote to us about the pension.', 'surprised'], ['ilse', 'I am. And what I wrote was not true. I came to tell you what was.', 'crying'], ['woman', 'He wrote that you made terrible coffee. Come in. Prove it.', 'happy']] },
  c_joss: { lines: [['joss', 'Forty minutes. It was forty minutes, exactly as I said.', 'crying'], ['marek', 'You would have been in time for the shelling, Joss. We would have six cairns.'], ['joss', 'I know. I just needed the engine to know it too.', 'sad']] },
  c_mira: { lines: [['mira', 'Hello, little brother. This is Marek. He was over there, being shot at by you.', 'sad'], ['marek', 'He was a terrible shot. Thank him for me.'], ['mira', 'I will take him home in spring, when the ground is kinder.', 'happy']] },
  c_leena: { lines: [['leena', 'Do you know why I kept working in that tent? I was terrified. It was the only thing my hands knew how to do.', 'sad'], ['marek', 'Mine too.'], ['leena', 'Then we are not brave, Mister Marek. We are merely employed.', 'laughing']] },
})
export const MISSIONS = W
export const mission = (id: string) => W.find(m => m.id === id)!
export const BARKS: Record<string, Line[]> = {
  hold_alert: [['rourke', 'Contact! On the road!', 'angry'], ['man', 'There he is! There!', 'angry']], mer_alert: [['vance', 'Contact, front! Spread out!', 'angry'], ['radio', 'Hostile sighted. Weapons free.']],
  hold_lost: [['man', 'Where did he go?']], mer_lost: [['radio', 'Lost visual. Sweep it.']],
  ilse: [['ilse', 'Moving.'], ['ilse', 'Eyes open.'], ['ilse', 'Stay down!', 'angry'], ['ilse', 'Suppressing!', 'angry']], joss: [['joss', 'On my way, Doc.'], ['joss', 'I miss my truck.'], ['joss', 'Fire in the hole!', 'angry']],
  mira: [['mira', 'As you like.'], ['mira', 'I see them all.', 'determined'], ['mira', 'Wind is from the west.']], leena: [['leena', 'Hold still, I have you.', 'determined'], ['leena', 'Right behind you.'], ['leena', 'Try to keep all of it inside you.']],
  down: [['marek', 'I have you. Look at me. Stay with me.', 'determined']], heal: [['marek', 'Pressure. Breathe. Again.']],
}
export const TALK: Record<string, Line[]> = {
  ilse: [['ilse', 'The watch changes at four. I still wake at three.'], ['ilse', 'You used to hum when you worked. You do not do that any more.', 'sad'], ['ilse', 'If they build a wall, I hope it is for climbing roses.', 'happy']],
  joss: [['joss', 'She will run on anything that burns and most things that complain.', 'happy'], ['joss', 'I named the pump after my aunt. Same noise.', 'laughing'], ['joss', 'Bring me parts, Doc, and I will bring you roads.']],
  mira: [['mira', 'I count exits. Then I count people. Lately I do it the other way around.'], ['mira', 'Your side had better boots. Ours had better songs.', 'happy'], ['mira', 'The forest is quieter than last week. That is good news here.']],
  leena: [['leena', 'Wash your hands. Yes, again.'], ['leena', 'Someone brought me eggs today. Eggs, Marek. That is civilisation.', 'happy'], ['leena', 'Sleep is also a medicine. You are not taking yours.', 'sad']],
  tomas: [['tomas', 'I was mayor before the war. Now I am mayor of whoever is listening.', 'happy'], ['tomas', 'More lamps every week. I count them from my chair.', 'happy'], ['tomas', 'We buried the flag with my son. We kept the pole. Useful, a pole.', 'sad']],
  rourke: [['rourke', 'Still looking at me like a wound, medic.'], ['rourke', 'My lot are digging your ditch. Straighter than yours would have.', 'happy']],
  f: [['woman', 'You are the medic. My sister talks about you.', 'happy'], ['woman', 'We have a door again. I keep opening it.', 'happy'], ['woman', 'Keep to the road after dark, please.']], m: [['man', 'Trucks came through and nobody shot at them. Strange week.'], ['man', 'If you find nails, we need nails.'], ['man', 'My boy asked what peace is. I said it is mostly carpentry.', 'happy']],
}
export const EPILOGUE = {
  expose: [['marek', 'The broadcast ran for eleven hours, on both sides of the mountain.'], ['marek', 'There were trials. They were slow, and some of them were fair. The mine closed for a year, and it was a hard year.'], ['marek', 'But Mira\'s people came to the pass, and ours did too, and somebody brought soup. There are ten cairns there now.', 'sad']] as Line[],
  protect: [['marek', 'Meridian was gone by morning. Nobody asked why, not out loud.'], ['marek', 'The land went to the villages. The tape is in a drawer in Halden, under the good tablecloth.'], ['marek', 'In the history they are writing, I am still the medic who made a mistake. The children here can read it. That was the trade.', 'sad']] as Line[],
  pursue: [['marek', 'They found Strand in spring, when the snow went back.'], ['marek', 'Without him Meridian fell to pieces, and some of the pieces were sharp. It took us two winters to pull them all out.'], ['marek', 'I still work at the clinic. Leena lets me do the stitches. She does not let me hold the scalpel when I am quiet.', 'sad']] as Line[],
  common: [['marek', 'I used to think a frontier was where a country ended.'], ['marek', 'It is where you find out who will come and look for you.', 'happy']] as Line[],
}

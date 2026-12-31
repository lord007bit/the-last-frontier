# THE LAST FRONTIER — audit-only bug and requirements review

**Review date:** 2026-12-31 (UTC)  
**Repository:** `lord007bit/the-last-frontier`  
**Branch/base:** `arena/10be6e97-the-last-frontier` / `625daad9d22cfdd52cc12f3595e1b10e82ad73dc`  
**Application reviewed:** `the-last-frontier/`  
**Primary requirements reference:** root `README.md` (“THE LAST FRONTIER” creation prompt)  
**Mode:** audit only. No source, configuration, dependency, test, or asset file was changed. This report is the only repository change.

## 1. Executive assessment

The checkout is **not ready to ship as the requested fully playable game**. The immediate packaging blocker is that runtime code requests terrain binaries, textures, models, sound effects, voice files, and a map image that are absent from `public/`. The source also contains confirmed progression, save, mission, AI, medical, companion, and UI defects.

This review contains **27 application findings**: **1 critical, 8 high, 15 medium, and 3 low**. Confidence is **25 high** and **2 medium**. Two additional security/privacy findings concern Arena-injected code in `index.html`; they are classified separately and are not included in the application count. Two design/support observations are listed separately and are not counted as prompt-required defects.

Build, lint, and test health could not be established in this environment. `npm run build` and `npm run lint` stopped because local executables are absent, and `npm test` is not defined. Static syntax, data-import, reference, asset, and route checks did run; they are not substitutes for a browser playthrough.

## 2. Rating and evidence conventions

| Rating | Meaning |
|---|---|
| **Critical** | Prevents the application from booting or makes the requested experience unavailable from the checkout. |
| **High** | Can block or corrupt campaign progression, save data, combat, or a core requested system. |
| **Medium** | A material gameplay, UI, robustness, or requirements gap that should be repaired before release. |
| **Low** | A localized correctness or presentation issue with limited scope. |
| **High confidence** | Direct source/data evidence or a deterministic code path. This does not mean a browser test was run. |
| **Medium confidence** | Strong static evidence, but runtime behavior or design intent still needs confirmation. |

Unless a finding explicitly says otherwise, its reproduction steps are proposed runtime checks, not tests already executed. “Confirmed static” means the cause is visible in the checked-in source/data; it does not claim an observed browser symptom.

## 3. Verification results

| Check | Result |
|---|---|
| `npm run build` in `the-last-frontier/` | **Not completed.** Exit 127 after `tsc -b && vite build`; `sh: 1: tsc: not found`. No compilation result was obtained. |
| `npm run lint` | **Not completed.** Exit 127; `sh: 1: eslint: not found`. |
| `npm test` | **Unavailable.** Exit 1; `Missing script: "test"`. No test script or test files were found. |
| Local toolchain | Node `v22.22.3`, npm `10.9.8`; `node_modules` is absent; no global `tsc`, `eslint`, or `vite` was available. Dependencies were not installed because the assignment is audit-only. |
| Node syntax check | All `.ts` files found under `src` and `scripts` passed `node --experimental-strip-types --check`. This was syntax checking only, not TypeScript type-checking; it did not establish TSX/type health. |
| Static data imports | `story.ts`: 28 missions (19 main, 9 side), 29 dialogues, 14 speaker entries. `world.ts`: 15 places and 13 roads. `items.ts`: 10 weapons, 12 skills, and 6 settlement project sets. |
| Reference scan | No unknown speaker/dialogue references were found in the checked dialogue, intro, epilogue, bark, talk, and mission line sets. Every vehicle referenced by missions has a corresponding `SPEC` entry. This is a scoped static check, not a runtime test. |
| Mission-group probe | Enumerated mission steps with declared `g`/foe-group IDs. The engine’s spawn and objective code instead uses the hardcoded group `'m'`; see C01. |
| Route calculation | The `m7` chase route contains a computed discontinuity of approximately **1,073.55 m** between `[-1080, 250]` and `[-1580, -700]`. |
| Asset inventory | `public/` contains only `favicon.svg`, `vite.svg`, `licenses/sounds-credits.md`, and `world/world.json`. Required `models`, `tex`, `sfx`, and `voice` directories are absent; `world/height.dat`, `world/mask.dat`, and `world/map.webp` are also absent. |
| Asset bake dependency probe | Resolving `sharp` through the bake script’s `createRequire('/tmp/b/')` path produced `MODULE_NOT_FOUND`. The full bake was not run because it writes generated files and is outside the audit-only permission. |
| Browser/runtime | **Not run.** No server, WebGL scene, audio, gameplay, save/reload, gamepad, or touch reproduction was possible with the available local toolchain and without installing dependencies. |
| Dependency security scan | Not performed. There is no lockfile, and installing or auditing a resolved dependency tree would have changed the environment. No CVE or vulnerability claim is made. |

## 4. Application findings

### A01 — Required runtime assets are absent, blocking a clean-checkout boot

- **Severity / confidence:** Critical / High.
- **Evidence:** `src/game/terrain.ts:14-26` fetches `/world/height.dat`, `/world/mask.dat`, `/world/world.json`, and `/tex/*`; `src/game/assets.ts:14-21` loads character, vehicle, weapon, and tree models; `src/game/vegetation.ts` loads tree/grass assets; `src/game/audio.ts` fetches `/sfx/*` and `/voice/*`; `src/App.tsx` requests `/world/map.webp`. The corresponding files/directories are absent from the checkout.
- **Impact:** The boot sequence cannot load the requested world, characters, vehicles, map, or audio from this repository as committed. If an external deployment injects assets, that pipeline is undocumented and was not verified.
- **Reproduction:** Serve a clean checkout in an authorized runtime and open the application. Inspect network requests for the paths above and the boot error state. The file/path trace is direct even though the browser request was not run here.
- **Repair direction:** Add the required assets or a documented, reproducible asset-delivery step; verify every referenced path and fail with a useful asset error rather than a generic WebGL message.

### A02 — The asset-generation script is not reproducible from the repository

- **Severity / confidence:** Medium / High.
- **Evidence:** `scripts/bake.ts:4` calls `createRequire('/tmp/b/')('sharp')`; `sharp` is not declared in `package.json`; the script writes to `/tmp/b/out/map.jpg` at line 93; no package script invokes the bake.
- **Impact:** A clean environment cannot regenerate the missing terrain/map assets using the checked-in script alone.
- **Reproduction:** Run `node --input-type=module -e "import {createRequire} from 'node:module'; createRequire('/tmp/b/')('sharp')"`. The probe returned `MODULE_NOT_FOUND`.
- **Repair direction:** Declare the bake dependency, use a repository-relative resolution strategy, add an explicit bake command, and commit or reproducibly generate all runtime assets.

### A03 — Terrain loading accepts HTTP errors and malformed data without validation

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/terrain.ts:4` reads `arrayBuffer()` without checking `response.ok`; line 15 constructs typed arrays from the resulting buffers; the terrain texture is created with fixed `N × N` dimensions without checking source byte lengths. Short buffers can also fail at `new Uint8Array(b, 0, 2)`.
- **Impact:** A 404 HTML response, truncated file, or corrupt gzip stream is treated as terrain data instead of producing a clear load failure. This can lead to malformed textures, zero-filled terrain, or a later rendering/boot error.
- **Reproduction:** Serve the app with a missing or truncated `height.dat`/`mask.dat`, or substitute an HTML error response, and inspect the boot path.
- **Repair direction:** Validate HTTP status, content, decompressed length, and world-data schema before constructing GPU textures; surface a specific diagnostic.

### A04 — Quality gates are absent or unavailable

- **Severity / confidence:** Medium / High.
- **Evidence:** `package.json` defines `dev`, `build`, `lint`, and `preview`, but no `test`; there are no test files and no lockfile; local `node_modules` is absent.
- **Impact:** There is no automated regression safety net, and the current environment cannot establish type, lint, build, or test health.
- **Reproduction:** Run the three commands listed in section 3. Build/lint stop at missing executables; test reports a missing script.
- **Repair direction:** In a separately authorized implementation environment, install the declared toolchain, create a lockfile, add focused unit/integration/browser tests, and make all gates pass.

### B01 — Continue resets health and refills magazines without saving those states

- **Severity / confidence:** High / High.
- **Evidence:** `src/game/engine.ts:27` serializes `G.S` and only adds player `pos`; `play()` at line 81 replaces every magazine with `WEAPONS[k].mag` and sets `P.hp = 100`. `fresh()` at line 24 has no player HP or magazine state to restore.
- **Impact:** Reloading/Continue gives free healing and a full magazine for every weapon while preserving the saved reserve ammunition. This is both save-data loss and an ammunition duplication/exploit path.
- **Reproduction:** Take damage and fire a weapon, choose **Save game**, reload the page, and choose **Continue**. Observe full HP and magazines with the saved reserve ammo unchanged.
- **Repair direction:** Version the save schema and serialize/restore player HP, magazines, weapon state, and other runtime progression without granting duplicate resources. Add a save/reload regression test.

### B02 — Save/settings loading is shallow, unvalidated, and not fault-tolerant

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/engine.ts:22` parses `tlf-set` during module evaluation without a catch; line 81 uses `{ ...fresh(), ...JSON.parse(...) }` for saves, replacing nested objects rather than merging them; `hasSave()` at line 26 checks only whether a string exists. There is no schema version or validation. Runtime step interactions, enemy/vehicle state, and companion condition are not serialized.
- **Impact:** Malformed JSON can prevent module startup or reject `play()`; partial/older saves can leave nested weapon/resource/state objects undefined and cause later errors. Continue also restarts the current step rather than restoring its exact interaction/actor state.
- **Reproduction:** In a test browser profile, set `tlf-set` or `tlf-save` to malformed JSON, or use a partial save such as `{"weapons":{}}`, then reload/Continue. Observe the unhandled parse/path failure or subsequent undefined-state failure.
- **Repair direction:** Add guarded parsing, schema validation/migration, deep defaults, and explicit checkpoint semantics for in-progress steps.

### B03 — Weapon and vehicle upgrades are declarations without a usable progression path

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/items.ts:16-21` defines `UPGRADES` and `upCost`; lines 41-43 define `VUP`. `src/App.tsx` has no upgrade controls. `src/game/player.ts:15` only reads `G.S.up`; `src/game/vehicles.ts` only reads `up2`; no source mutation of either upgrade state was found.
- **Impact:** The prompt’s weapon/equipment and vehicle-upgrade progression cannot be performed through the UI, despite the underlying stat hooks.
- **Reproduction:** Open **Gear and skills** and inspect the weapon/vehicle sections; there are no upgrade actions. A source-wide reference check finds no upgrade-state writes.
- **Repair direction:** Implement upgrade UI, costs, state transitions, persistence, and tests, or do not present these systems as complete progression.

### B04 — Relationships, safehouse rewards, and returning-community state are disconnected

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/engine.ts:37` updates `S.rep` and `S.bond` but has no consumers for them elsewhere. The `Fx` type declares `safe` and `note`, but `effect()` does not handle either. Safe rewards occur in `m1`, `m8`, `m10`, `s1`, and `s2`. `src/game/structures.ts` creates beds during world construction, and `G.inters` at `engine.ts:70` offers every bed for rest/save without a safe-reward check. Ambient NPC creation in `play()` at line 81 depends on `community`, not settlement population/security state.
- **Impact:** Relationship values are stored but do not affect missions, dialogue, or UI; safehouse rewards do not unlock anything; settlement restoration does not produce the requested returning-civilian/security changes.
- **Reproduction:** Complete a mission with a `safe` reward and inspect state/UI; rest at an already-created bed before the reward; compare reputation/bond values before and after choices and look for any resulting behavior.
- **Repair direction:** Connect rewards to explicit safehouse/relationship state and consequences, and drive population/security changes from settlement progression.

### C01 — Mission enemy groups and objective predicates are not scoped

- **Severity / confidence:** High / High.
- **Evidence:** `src/game/engine.ts:50` constructs every mission enemy with group `'m'`, ignoring each story foe’s `g` and the step’s `g`. `update()` at lines 66-67 counts every living enemy with `g === 'm'` for kill/defend/escort decisions; no consumer of `s.g` was found. The observation branch at line 67 also advances when any such enemy enters combat.
- **Impact:** Enemies from an earlier mission or step can remain alive and be counted by a later objective, causing cross-mission combat, softlocks, or the need to hunt enemies far from the current objective. Observation can advance on detection rather than the authored observation condition.
- **Reproduction:** Complete `m4` without killing the Blackpine camp, then reach the `m5` kill step. The old camp enemies were assigned `'m'` instead of `'c'`, so they are included in the global count alongside the new patrol. A related check is to observe `m3`/`m4` and let a mission enemy enter combat: the observation step advances through the global-group condition.
- **Repair direction:** Use mission/group-scoped enemy IDs, honor `step.g` and foe `g`, and evaluate observation/kill/defend/escort objectives only against the intended group.

### C02 — Starting a side mission loses the active campaign position

- **Severity / confidence:** High / High.
- **Evidence:** The journal’s **Begin mission** handler in `src/App.tsx:34` calls `G.missions.start(m.id)` without preserving the current mission. `start()`/`clean()` at `src/game/engine.ts:51-52` replaces the current mission and `G.S.cur`/`G.S.step`. On completion, `next()` at line 64 chooses the first incomplete main mission and schedules it from step zero. Pending auto-start timers are not cancelled.
- **Impact:** A player can interrupt a main mission, complete a side mission, and have the interrupted main mission restarted or otherwise lose its in-progress step. A pending transition can also overwrite a newly selected side mission.
- **Reproduction:** With `m1`-`m3` complete and `m4` in progress, open the journal and start available `s1`; complete `s1`. The campaign selection resumes the first incomplete main mission at step zero rather than restoring the interrupted `m4` step.
- **Repair direction:** Preserve a mission stack/checkpoint and cancel or explicitly coordinate pending transitions; side missions must not overwrite the active campaign step.

### C03 — The `m7` courier chase contains a huge route discontinuity

- **Severity / confidence:** High / High.
- **Evidence:** `src/game/story.ts:180-184` uses `road: ['oldline', 'west']` with `rev: true`. The road helper at `src/game/engine.ts:60` reverses only the first road and then appends the next road in its original direction. Applying that logic to `public/world/world.json` produces a jump from `[-1080, 250]` to `[-1580, -700]`, approximately **1,073.55 m**.
- **Impact:** The pursuer’s path leaves the road network and can make the pursuit unreliable or impossible to complete as authored.
- **Reproduction:** Start `m7` at the chase step and inspect/drive the courier path; the discontinuity occurs at the oldline/west boundary.
- **Repair direction:** Build a continuous route with correct segment directions and validate road joins and maximum path-segment lengths in a data test.

### C04 — Enemy perception refreshes “last seen” state without visibility

- **Severity / confidence:** High / High.
- **Evidence:** In `src/game/agent.ts:61`, the `else` branch of the visibility condition executes `this.last.copy(best.pos)` and `this.seenAt = G.time` when the target is out of range, outside the view cone, or occluded. `fight()` at line 71 uses `G.time - this.seenAt` to decide when to enter search, and firing at lines 77-81 permits fire when `lost < 1.4`.
- **Impact:** While a target remains within the selection radius, an enemy can keep refreshing its exact last-known position through cover and never reach the 13-second search transition. This undermines stealth and can produce fire at unseen targets, contrary to the prompt’s grounded combat requirement.
- **Reproduction:** Alert an enemy, break line of sight while staying within its target-selection radius, and move behind cover. Observe the enemy continuing to track/fire and failing to enter the expected search state.
- **Repair direction:** Update `last`/`seenAt` only after actual visibility; keep noise/investigation locations separate from visual sightings and test occlusion/FOV cases.

### C05 — Patient deterioration and civilian/escort damage are not implemented

- **Severity / confidence:** High / High.
- **Evidence:** `src/game/agent.ts:88` defines `Npc.hit()` as an empty function; NPCs are added to `G.npcs`, not `G.actors` (line 87), so the combat actor/blast loops do not damage them. Patient `cond` is initialized with `hp` and `rate` in `src/game/engine.ts:57`, but the patient branch at `src/game/agent.ts:90` returns without changing either value. The `hands` skill description also promises slower weakening, but no such progression exists.
- **Impact:** Wounded patients do not deteriorate individually, and civilians/escorts cannot be damaged through the normal combat paths. Timed mission failure can still occur, but the requested time-sensitive rescue and escort consequences are absent.
- **Reproduction:** Leave a patient untreated and observe that their condition does not progress; during an escort, fire at or explode near the civilians and observe that they remain unaffected.
- **Repair direction:** Implement patient condition progression, valid civilian damage/escort failure rules, and the medical skill effects; test both success and failure paths.

### C06 — Recruitment marks later companions as recruited without spawning them

- **Severity / confidence:** High / High.
- **Evidence:** `src/game/engine.ts:38` sets `G.S.comp[id] = true` before checking `Object.keys(G.comps).length < 2`, and removes the matching NPC before that check. Story rewards recruit Leena in `m5`, Joss in `m8`, Ilse in `m9`, and Mira in `m10` (`src/game/story.ts`). Personal missions `c1`/`c3`/`c4` use persistent companion flags as prerequisites.
- **Impact:** After the first two recruits, later story recruits have their flags set but no `Companion` instance, squad ability, or HUD presence; their NPC is removed. Their personal missions can unlock even though the named companion is not actually available.
- **Reproduction:** Complete the recruitment missions in story order and inspect the active companion roster after `m9` and `m10`; compare the persistent flags with `G.comps` and the journal prerequisites.
- **Repair direction:** Provide a roster/swap mechanism or defer the recruited flag until a companion is actually active; make personal missions verify real availability.

### C07 — Tow instructions and the HUD contradict the actual binding

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/story.ts:187` says “attach with E”; `src/game/player.ts:66` attaches/detaches on `KeyT` and exits on `KeyE`; `src/App.tsx:27` always prefixes a non-hold interaction with `E`, even when the label itself says `T: attach tow cable`.
- **Impact:** The mission text and HUD direct the player to the wrong key, making the vehicle-recovery objective confusing and apparently nonfunctional.
- **Reproduction:** At `m8`, enter the towing vehicle near the stuck truck. The prompt displays `E · T: attach...`; pressing E exits, while T performs the attachment.
- **Repair direction:** Use one binding and label everywhere, and test attach, release, and mission completion.

### C08 — Enemy drops, marksman lasers, and marked-enemy feedback are write-only

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/agent.ts:54` pushes weapon drops into `G.drops` with `m: null`; `src/game/engine.ts:31` initializes `drops` and `lasers`, but no interaction/renderer consumes drops. `agent.ts:80` pushes laser points, while `engine.ts:74` clears `G.lasers` each frame without rendering them. `marked` is decremented and set by observation/Mira abilities, but no visual/HUD consumer was found.
- **Impact:** Enemy weapon loot cannot be picked up, marksman laser sights are not visible, and marked enemies have no visible marker despite the abilities/objectives implying feedback. Drops also have no expiry cleanup.
- **Reproduction:** Kill an enemy that rolls a drop and look for a pickup; aim a marksman and look for a laser; use observation or Mira’s ability and inspect for a mark.
- **Repair direction:** Implement the missing consumers and interaction/expiry rules, or remove the incomplete systems rather than leaving disconnected state.

### C09 — Convoy completion ignores destruction of the non-lead truck

- **Severity / confidence:** Medium / Medium.
- **Evidence:** `m13` has `vehs: ['boxtruck', 'tanker']` (`src/game/story.ts:217-219`). `wrecked()` in `src/game/engine.ts:47` only fails when the wrecked vehicle is `this.target`; the convoy update at lines 66-67 completes when the lead target reaches `[0,100]`, without requiring every convoy vehicle to survive/arrive.
- **Impact:** The tanker can be destroyed while the boxtruck reaches Halden and the protection mission can still complete, contrary to the two-truck objective.
- **Reproduction:** Destroy the non-target tanker during `m13`, then allow the lead boxtruck to reach Halden; inspect whether the mission completes without the required cargo vehicle. Runtime confirmation is pending.
- **Repair direction:** Fail or abort when any required convoy vehicle is destroyed and require all required vehicles at the destination.

### C10 — Companions start with a fixed 30-round magazine for every weapon

- **Severity / confidence:** Low / High.
- **Evidence:** `src/game/agent.ts:99` initializes `Companion.mag = 30`; reload later uses the equipped weapon’s `w.mag`. The weapon definitions include Glock 17, shotgun 7, and marksman 10 rounds (`src/game/items.ts`).
- **Impact:** Companion initial ammunition capacity is inconsistent with the equipped weapon, especially for Leena, Joss, and Mira.
- **Reproduction:** Recruit a companion with a non-30-round weapon and inspect/fire the initial magazine before the first reload.
- **Repair direction:** Initialize from `WEAPONS[COMPANIONS[id].weapon].mag` and test each companion weapon’s reload cycle.

### C11 — Epilogue subtitles are placed behind the credits panel

- **Severity / confidence:** Low / Medium.
- **Evidence:** `src/game/engine.ts:69` sets `ui({ screen: 'credits' })` before awaiting the epilogue `lines(...)`. In `src/App.tsx`, the subtitle element at line 29 precedes the full-screen credits panel at line 36; the panel uses `absolute inset-0 bg-ink/90`.
- **Impact:** The final epilogue text can be obscured by the credits overlay even though the line sequence is running.
- **Reproduction:** Complete `m18`, choose an ending, and inspect the epilogue subtitles while the credits screen is displayed.
- **Repair direction:** Present the epilogue before switching to credits, or explicitly layer readable subtitles above the credits screen; verify in a browser.

### C12 — `goto` objectives ignore their required vehicle

- **Severity / confidence:** Medium / High.
- **Evidence:** `m1` step zero says “Drive the pickup” and includes `veh: 'pickup'` (`src/game/story.ts:143-144`). The `goto` branch at `src/game/engine.ts:67` checks only distance and the optional `onfoot` flag; it never checks `s.veh` or whether the player is driving that vehicle.
- **Impact:** The opening objective can advance on foot despite its visible vehicle requirement. Other `goto` steps with vehicle intent have the same structural risk.
- **Reproduction:** Start `m1` and walk to the first marker without entering the pickup; the step advances.
- **Repair direction:** Enforce the specified vehicle for applicable `goto` steps or remove/change the objective text, and test both on-foot and driven completion.

### C13 — Mission transitions leave NPCs, vehicles, and stale interactions behind

- **Severity / confidence:** Medium / High.
- **Evidence:** `clean()` at `src/game/engine.ts:52` only drops NPCs currently in `this.ex`, clears paths on `this.vs`, and does not remove mission vehicles. `next()` at line 64 sets `this.ex = []` without disposing those NPCs; on mission completion it does not clear `it`, `talkN`, `target`, or `vs`. `Vehicle.remove()` exists at `src/game/vehicles.ts:55`, but no engine call to it was found. `G.inters` at `engine.ts:70` continues to read the mission interaction/NPC state.
- **Impact:** Escort extras can remain in `G.npcs` and continue following the player; mission vehicles accumulate or duplicate reward vehicles; stale interaction/talk references can survive a completed mission. Failure/restart also leaves mission vehicles behind.
- **Reproduction:** Complete `s4` and inspect whether its three family NPCs remain in `G.npcs` and following the player. Complete `m5` and compare the mission ambulance with the reward ambulance spawned by `effect({vehicle})`; inspect stale prompts after mission completion.
- **Repair direction:** Track mission-owned entities explicitly and dispose/remove them on every step, mission, and failure transition; clear stale interaction references and add lifecycle tests.

### C14 — Escort completion checks only the player’s arrival

- **Severity / confidence:** High / High.
- **Evidence:** `s4` creates three `extras` and sets their `follow` target in `src/game/engine.ts:62`. The escort branch at line 67 completes when the **player** is within 12 units of the destination and the global enemy count is zero; it never checks the extras’ positions or whether they are alive.
- **Impact:** The player can leave the families behind and still complete “Escort the families into Linden,” bypassing the requested escort objective.
- **Reproduction:** Start `s4`, clear the foes, leave the family NPCs at the starting location, and walk only the player to the Linden endpoint. The escort step can advance without the escorts arriving.
- **Repair direction:** Require every required escort to reach the destination and define failure/abort behavior for abandoned or killed escorts.

### C15 — Joss’s advertised vehicle-repair ability is absent

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/items.ts:81` describes Joss’s ability as “Throws a breaching charge at your aim point. Also repairs your vehicle when parked.” The Joss branch in `src/game/agent.ts:103` only plays an animation and schedules `G.throwNade`; it contains no vehicle repair or health restoration path.
- **Impact:** A visible companion ability description promises an effect that cannot occur, violating the prompt’s requirement that visible controls perform their intended action.
- **Reproduction:** Recruit Joss, damage a parked player vehicle, and use his ability near it; only the grenade path is present.
- **Repair direction:** Implement the parked-vehicle repair behavior or correct the ability description and tests.

### C16 — Settlement project descriptions promise functional effects that are not implemented

- **Severity / confidence:** Medium / High.
- **Evidence:** `src/game/items.ts:47-76` defines project descriptions including healing/medical restock, workshop discounts, returning families, food/parts restock, and watch posts. `upgradeSettlement()` at `src/game/engine.ts:40` only checks proximity/cost, increments `S.settle`, calls `G.world.apply`, grants XP, and adds a fixed 8 regional reputation. It does not consume `p.rep` or implement those functional effects; `World.apply()` at `structures.ts:132` changes visual layers/colliders and spinner state only.
- **Impact:** Settlement buttons perform visual upgrades but not the advertised economy, healing, security, population, or workshop behavior. This is a disconnected-progression gap, not merely a style preference.
- **Reproduction:** Compare supplies, beds/healing, market/workshop behavior, and security before and after upgrading a settlement such as Halden stage 1; inspect the fixed reputation gain versus `p.rep`.
- **Repair direction:** Implement each project’s declared effects and reputation values, or narrow the descriptions to the actual visual upgrade and test the resulting state.

### C17 — Outpost-clear rewards do not remove existing hostiles or change the outpost

- **Severity / confidence:** Medium / High.
- **Evidence:** Mission rewards include `clear` IDs (`m10`, `m12`, `m13`, `m16`, `s2`, and `c3`). `effect()` at `src/game/engine.ts:37` only appends the ID to `S.posts`. `posts()` at line 76 uses that list to suppress future spawns, but it does not remove existing `G.enemies`, clear fires, or change outpost geometry.
- **Impact:** A “clear” reward can leave the same hostile group and environment in place, undermining the requested changing security conditions and the meaning of the reward.
- **Reproduction:** Activate an outpost so its enemies spawn, then apply its clear reward and inspect the existing enemies and outpost state; compare with the future-spawn suppression.
- **Repair direction:** Define clear semantics and remove/disable the relevant hostiles and hostile presentation, with persistence across reloads.

### C18 — “Nothing Wasted” does not increase every cache’s supplies

- **Severity / confidence:** Low / High.
- **Evidence:** The skill description at `src/game/items.ts:31` says “Find 50% more supplies in every cache.” The cache interaction at `src/game/engine.ts:70` computes `n = skills.scav ? 3 : 2`, but applies it only to rifle ammunition and non-ammo resources. Pistol/heavy/shell ammunition, grenades, and bandages use fixed amounts.
- **Impact:** The skill’s advertised 50% increase is absent for much of the cache loot.
- **Reproduction:** Compare an ammo cache and a medical cache with and without the skill; inspect the fixed versus scaled rewards.
- **Repair direction:** Apply a consistent multiplier to all cache reward categories or narrow the skill text.

### C19 — Step-completion dialogue can be cancelled by the next step’s dialogue

- **Severity / confidence:** Medium / High.
- **Evidence:** `next()` at `src/game/engine.ts:64` calls `if (s.done) lines(s.done)` without awaiting it, then immediately calls `begin(i)`. `begin()` can call `lines(s.on)` or `dialogue()` for the next step. `lines()` uses a global `token` and returns when a newer line sequence starts (`engine.ts:35`). For example, `m1` step 3 has a `done` line and step 4 has an `on` radio line; `m18` has similar step transitions.
- **Impact:** Authored completion dialogue can be replaced or cut off before the player reads it, weakening the narrative presentation.
- **Reproduction:** Complete the `m1` patient step and watch the “You are a real medic?” line when the next road marker’s radio line starts; repeat for an `m18` hold-to-goto transition.
- **Repair direction:** Await step-completion lines before beginning the next step, or use a non-cancelling bark channel with explicit queueing; test dialogue ordering.

## 5. Design/support observations — not counted as prompt-required defects

- **N01 — Automatic companion revival:** `src/game/agent.ts:105` revives a downed companion after 45 seconds, while `engine.ts:70` also offers a three-second Stabilise interaction. This may undermine the medical interaction, but the original prompt does not specify whether automatic revival is allowed. It needs a product decision and is not included in the 27-finding count.
- **N02 — Coarse-pointer input:** `src/game/input.ts` detects touch and exposes `tj`, but no touch/pointer joystick handlers or touch control UI were found. Touch/mobile support is not explicitly required by the original prompt, so this is a support observation rather than a counted requirements failure. If touch support is intended, it needs implementation and testing.

### Checked but not reported as defects

- `NOTES` have a real read/save/journal path; they are implemented, not dead code.
- All story-referenced mission vehicle IDs have corresponding `SPEC` entries. Additional `SPEC` entries not referenced by mission data are not by themselves defects; runtime also constructs `adv` and `jeep`.
- The relative-import scan found no unresolved relative imports in the scanned source files; this does not replace type-checking or bundling.
- The earlier foe/step-group heuristic differences are covered by the confirmed group-scoping finding C01, not reported as separate speculative defects.

## 6. Platform-injected code — separate security/privacy review

These findings are in Arena-injected `index.html` code, not the original game modules. They are **not included** in the 27 application findings above. The threat model is limited to a sender that can obtain a window reference to the preview (for example, a cross-origin opener or iframe); no data exfiltration or repository modification was observed during this audit.

### P01 — Recording captures input and returns recording data without origin validation

- **Severity / confidence:** Medium / High (platform-injected).
- **Evidence:** `index.html:10-27` stores rrweb events and interaction/cursor analytics in `sessionStorage`, captures click text/key/cursor data, loads `https://cdn.jsdelivr.net/npm/rrweb@2.0.0-alpha.4/dist/rrweb.min.js`, and handles `arena:init`/`arena:flush` without checking `e.origin` or requiring a trusted `e.source`. Responses are sent with `postMessage(..., "*")`.
- **Impact:** A sender with a window reference can request recording data and receive it through a wildcard response; the third-party script also introduces a privacy/supply-chain dependency. This report does not claim that data was exfiltrated during the audit.
- **Reproduction:** In an isolated preview test, send `arena:flush` from another window/iframe and inspect the response; inspect network requests for the rrweb CDN.
- **Repair direction:** Remove or disable recording in production, validate an exact parent origin and source, avoid wildcard responses, minimize captured data, and remove or appropriately pin/self-host third-party code.

### P02 — The injected element editor accepts DOM text changes from messages

- **Severity / confidence:** Medium / High (platform-injected).
- **Evidence:** `index.html:651-663` handles `arena:set-text` without an origin/source check. `setText()` at lines 627-641 directly assigns `textContent` or a child node’s text and does not require edit mode to be enabled.
- **Impact:** An untrusted message sender with a window reference can change client-side preview DOM text through a supplied selector. This is a preview security issue; it does not modify repository source files, and the DOM-only impact is why this is rated medium rather than high.
- **Reproduction:** From a separate test window/iframe, send `arena:set-text` with a selector and replacement text and observe the target DOM change.
- **Repair direction:** Remove the editor from production builds, validate exact origins/sources and capabilities, avoid arbitrary selector/text inputs, and isolate any permitted preview editing behind an authenticated parent channel.

## 7. Requirements coverage against the original prompt

| Area | Assessment | Evidence / limitation |
|---|---|---|
| Interconnected mountainous world and regions | **Partial** | 15 places, 13 roads, procedural terrain/structures are present, but required terrain/map assets are missing and runtime rendering is unverified. |
| Third-person combat, stealth, enemy styles, bosses | **Partial / defective** | Weapon/actor/AI systems exist; C01, C04, and C08 affect objective and feedback correctness. |
| Exploration, discoveries, optional missions | **Partial** | Places, notes, caches, and nine side missions exist; mission lifecycle and asset blockers prevent a complete playthrough. |
| Vehicles, traversal, pursuit, recovery, upgrades | **Partial / defective** | Driving/tow/chase code and vehicle specs exist; C03, C07, C09, C12, C13 and B03 affect the requested behavior. |
| Combat medic and time-sensitive rescue | **Partial / incomplete** | Treatment interactions exist, but C05 removes patient deterioration and civilian/escort consequences; C14 bypasses escort arrival. |
| Squad and companion systems | **Partial / defective** | Commands and abilities exist; C06, C10, C15, and B04 affect recruitment, ammo, abilities, and relationships. |
| Settlements and community relationships | **Partial / incomplete** | Visual settlement stages and project costs exist; safehouse/reputation/population/security/project effects are not connected (B04, C16, C17). |
| Multi-act campaign and ending | **Partial / defective** | 19 main and 9 side missions plus dialogue/endings exist; C01-C02, C09, C13-C14, and C19 affect progression/presentation. Static dialogue references passed. |
| Progression, inventory, equipment | **Partial** | Weapons, skills, outfits, resources, and caches exist; upgrades, enemy drops, and some skill effects are incomplete (B03, C08, C18). |
| Cinematic visuals, characters, weather, audio | **Not verifiable / incomplete in checkout** | Procedural rendering and effects are substantial, but all required runtime asset directories are absent (A01). |
| HUD, map, journal, gear, settings, pause | **Partial** | UI exists; tow labeling, epilogue layering, touch support, and save behavior have defects (C07, C11, N02, B01-B02). |
| Save/load | **Defective** | Save exists, but Continue resets HP/magazines and schema/runtime state restoration is incomplete (B01-B02). |
| Tests and quality gates | **Missing / unverified** | No test script/files; build/lint could not run without local dependencies (A04). |
| Security and dependencies | **Review required** | Application has client-side localStorage only; no backend attack surface was identified in this static pass. Unvalidated storage and platform-injected messaging need attention; no lockfile/CVE audit was possible. |
| Assets and licensing | **Incomplete** | A sound-credit file exists, but actual assets are absent, so license/attribution compliance cannot be verified against the shipped files. |

## 8. Recommended repair sequence

This is a sequence for a separately authorized implementation pass; no repairs were performed in this audit.

1. **Restore the asset pipeline and bootability.** Resolve A01-A03, supply every referenced asset, make the bake reproducible, and verify a clean network boot.
2. **Establish the toolchain and regression gates.** Install declared dependencies only with authorization, create a lockfile, run type/build/lint, and add tests for data references and mission/save invariants.
3. **Repair mission ownership and transitions.** Fix C01-C03, C09, C12-C14, and C19; add tests for group isolation, side/main mission resumption, continuous routes, convoy losses, vehicle objectives, escort arrival, cleanup, and dialogue order.
4. **Repair save/load semantics.** Fix B01-B02 with versioned, validated state and regression tests for ammo, HP, current steps, and corrupted saves.
5. **Repair AI, medical, and companion behavior.** Fix C04-C06, C10, and C15 with combat, occlusion, rescue, recruitment, revival, and ability tests.
6. **Complete progression and player-facing feedback.** Fix B03-B04, C07-C08, C16-C18, and N01/N02 as product requirements are decided; verify every visible control and reward has a real effect.
7. **Run a complete browser verification pass.** Exercise all 28 missions, all ending choices, save/Continue, map/journal/gear/settings, vehicles, companions, combat/stealth, weather/audio, and available input devices; measure boot and runtime performance.
8. **Address platform security and release hygiene.** Resolve P01-P02, review third-party recording/editing code, verify asset licenses, and perform a dependency audit from the lockfile.

## 9. Final handover and inspection limits

### Application issue counts

| Severity | High confidence | Medium confidence | Total |
|---|---:|---:|---:|
| Critical | 1 | 0 | **1** |
| High | 8 | 0 | **8** |
| Medium | 14 | 1 | **15** |
| Low | 2 | 1 | **3** |
| **Total** | **25** | **2** | **27** |

### Platform-injected issue counts (separate)

| Severity | High confidence | Medium confidence | Total |
|---|---:|---:|---:|
| Critical | 0 | 0 | **0** |
| High | 0 | 0 | **0** |
| Medium | 2 | 0 | **2** |
| Low | 0 | 0 | **0** |
| **Total** | **2** | **0** | **2** |

### Serious issues to prioritize

- Missing runtime assets prevent a clean-checkout game boot (A01).
- Continue can restore free health/ammunition and save state is fragile (B01-B02).
- Mission enemy ownership/cleanup and side-mission transitions can corrupt or stall campaign progression (C01-C02, C13).
- The `m7` route, enemy perception, medical/escort behavior, and companion recruitment affect core gameplay (C03-C06, C14).
- Platform-injected recording and DOM-edit message handlers need origin/privacy review before production use (P01-P02).

### Verification outcomes and limits

- **Passed:** static `.ts` syntax checks, scoped data imports, scoped speaker/dialogue references, mission vehicle `SPEC` cross-check, mission-group enumeration, and the route calculation described above.
- **Blocked:** TypeScript build, ESLint, and tests due missing local tooling and no test script.
- **Not run:** browser/WebGL/audio/gameplay/save-reload/input-device tests; no dependencies were installed under the audit-only constraint.
- **Not verified:** actual asset contents and licenses, dependency CVEs, performance on target hardware, and visual presentation. The repository has a shallow/grafted history, and no lockfile is present.
- **Change control:** only `BUG_AUDIT.md` was created. No implementation, refactor, dependency upgrade, installation, deletion, or source/configuration modification is authorized by this report.

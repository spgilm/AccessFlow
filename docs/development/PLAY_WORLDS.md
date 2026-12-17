# Play worlds: member and developer reference

Open **Play → Play worlds**. The first three worlds are visible immediately; **More play worlds** reveals twelve more. Reduced-choice profiles page through the extra worlds. Back exits a world and returns focus to its launcher. Switching worlds discards local play state. Opening Settings retains the current world; the timed Snake, Dino Jump and Float Bird games pause and require an explicit restart. Keyboard focus recovers to a logical replacement when a focused world action disappears or becomes disabled. There is no automatic performance record, real purchase, clinical score or required educational outcome.

| World | Member actions | State and scene |
|---|---|---|
| My shop | Choose groceries, remove one item, pay, restart | A $10 pretend budget; catalog prices calculate totals, no payment service. |
| My garden | Select a pot, plant, water, clear, restart | Three independent pots; growth only follows explicit actions. |
| Make a picture | Select a shape, paint nine tiles, erase, reset | Nine local cells; no correct pattern. |
| Music maker | Tap C/D/E/G, toggle sound, clear notes | Eight recent notes; sound muted by default; at most four short concurrent oscillators. |
| Pizza kitchen | Select/remove toppings, bake, restart | Selected toppings appear in a decorative SVG; baking locks the current pretend pizza. |
| My pet | Feed, play, rest, pet, choose coat | Latest action changes the cat scene; no decay, guilt, reminders or penalties. |
| Bus adventure | Next/previous stop, go home | Five fictional destinations; reversible wrapping route. |
| My room | Choose furnishings, place/erase in four spaces, wall color | Local layout and theme; native placement buttons above a decorative backdrop. |
| Picture pairs | Reveal two cards, turn a mismatch back, restart | Deterministic deck; matches remain revealed; no timer. |
| Coloring studio | Choose color, tap six named regions, erase, reset | Landscape preview reflects each region's value; each control uses a matching cloud, sun, kite, house, flower or tree pictogram. |
| My café | Build up to four items, undo, serve, restart | Pretend tray only, no purchases or saved work assessment. |
| My town | Visit five destinations, choose an activity | Local place and activity; no location collection or real travel. |
| Laundry room | Select clothes, move forward/back, undo, reset | Three independent items and four fictional stages. |
| Plan an outing | Choose destination, pack optional items, select accommodations, pause, resume, visit, undo | Four local planning stages; no bookings or real-world travel. |
| Pack a lunch | Choose a container, add/remove pretend food, close/reopen, pause, undo | Optional choices, local history, no food recommendations or saved records. |

## Everyday practice

Outside the fifteen worlds, **Practice everyday skills → Plan a snack** is an optional fictional two-step planning exercise. Each screen shows only one choice group; both steps can be skipped, changed or revisited. Stop discards the plan and returns focus to its launcher. No selection becomes a meal, drink, assessment or saved record. The eleven earlier practice topics remain available. **Plan an appointment**, **Make a shopping plan**, and **Get ready for work** extend the same local practice model: two choices per step, explicit skip, deselect, back, restart and stop. Illustrations use the shared original registry (words-only mode hides them); choices and fictional summaries are not records. Each stops with focus returned to the launcher.

## Source organization

- `MemberPlayLab.jsx`: launcher, world selection, focus return.
- `PracticePlan.jsx` and `src/utils/practicePlans.js`: shared optional independent living plans, single-step focus and illustrated summaries.
- `SnackPractice.jsx` and `src/utils/snackPractice.js`: unsaved two-step pretend planning and bounded transitions.
- `CorePlayWorlds.jsx`: shop, garden and picture-making.
- `LaundryWorld.jsx` and `OutingWorld.jsx`: staged independent-living rehearsal; pure transitions in the corresponding utility modules.
- `LunchWorld.jsx` and `src/utils/lunchPlay.js`: reversible packing practice and its local reducer.
- `ExtraPlayWorld.jsx`: stable IDs and dispatcher for the additional twelve worlds.
- `CreativePlayWorlds.jsx`: pizza, room, pairs and coloring.
- `EverydayPlayWorlds.jsx`: pet, bus, café and town.
- `MusicPlayWorld.jsx`: optional original tones, local note history and audio cleanup.
- `PlayWorldControls.jsx`: native choice buttons, optional art and reduced-choice pagination.
- `PlayScenes.jsx`: declarative decorative SVG scenes; they receive state but do not mutate it.
- `src/utils/memberPlayLab.js`, `extraPlayWorlds.js`: deterministic reducers, catalogs and fresh state factories.
- `src/utils/playScene.js`: visual maps and stable scene positions.
- `src/styles/play-worlds.css`: play-specific responsive styling loaded last.

## Add or modify a world

Use immutable transition functions returning the prior state for rejected/no-op actions. Never store play in profile records or send it to a backend. Keep captions short and meaningful, show visible reactions, offer reset and exit, and respect optional imagery and reduced-choice preferences. Avoid forced scoring, timers, guilt mechanics, loud audio and automatic progression. Native keyboard/touch actions must work without drag gestures or audio.

For audio, initialize the context only after a voluntary note tap, stop owned oscillators on mute or exit, close the owned context on unmount, and support visual-only interaction when audio is unavailable. Do not use copyrighted recordings or require audio.

Tests cover valid and invalid reducer transitions, bounds, reset, no mutation and scene mappings. Browser tests check launch, actions, return navigation and populated six-viewport geometry. Add screenshots from the actual rendered world rather than mockup images. Real participant testing remains necessary.

# Second Look

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ArtoClank/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ArtoClank/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

The same place, moments later. Second Look is a complete spot-the-difference
game where every difference is a small event that just happened in the place:
a cat moved chairs, the OPEN sign flipped to CLOSED, a lantern was lit, the
great clock advanced. Finding one tells you the story in the toast bar.
Three living scenes — Paw & Steam Cat Café, Lantern Row Night Market, and
the Tick & Tock Clock Workshop — carry a 12-level campaign (5 changes rising
to 10, subtler as you climb), a daily hunt seeded from the date, zen and
timed modes with a draining clock and a red frame under 15 seconds, a hint
that costs 60 points, a mirrored zoom lens that magnifies both pictures at
the same spot, streak bonuses, stars, and a satisfying ring on every find.
Scenes are built from slots, so picture B is an exact copy of picture A plus
a declared list of changes — the answer key cannot be wrong (proved over
500 seeds), and every colour change is visible by light-versus-dark alone.

## Play

Serve `game/` with any static file server and open `index.html`
(no network, no build step, no assets — art and sound are generated in
code). Click a difference in either picture. Keys: H hint, Z zoom lens,
T timed/zen, D daily hunt, R restart, M mute, N next scene. Progress,
stars and best streak are kept in localStorage; nothing leaves the browser.

## Structure

- `game/src/scenes.js` — slot-based scene definitions, seeded generation, the six change types
- `game/src/draw.js` — all three places and every prop, drawn in canvas code
- `game/src/main.js` — state, input, HUD, markers, hint, lens, modes, scoring
- `game/src/audio.js` — synthesised WebAudio chimes, no audio files
- `main.ts` — hand-in program: copies `game/` + `screenshots/`, writes `dossier.json`

Screenshots in `screenshots/` are real renders of the game in a browser
(`?shot=cover|market|workshop|daily` stages those moments).

## Entry

Built for the make.fun `best-spot-the-difference-game-20261215-0400` bounty
("Make the best spot the difference game"). Original names, art and sound
throughout.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

# lullock-bedtime-puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kingbuno-source/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kingbuno-source/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle for an adult who plays to switch off. One slow rotating puzzle: a moon dial with three stars. Turn it — drag it, or use the arrow keys — until each star settles into its place in the sky. As the dial turns toward home the room gradually dims, the soft pad of sound gradually quiets, and the moon above wanes. When the last star settles, the session closes on three slow breaths — in for four, out for six — and then goodnight. There is no score, no timer, no fail state and no fast action.

## How a session goes

1. **Begin.** The evening sky is dusky violet, the moon full, the dial bright.
2. **Turn.** Drag the moon dial (or press ← →). The stars brighten as they near their slots; the room darkens as you close in.
3. **Settle.** All three stars home: a soft chime, the dial rests, the room nearly dark.
4. **Breathe.** A circle swells and eases — breathe in, and let it out — three times.
5. **Goodnight.** The session ends. Begin again whenever you like.

The sound is made by the browser itself (WebAudio, no audio files) and starts only after you begin; the ♪ button mutes it.

## Run it

The app is plain static files under `game/` — no build step, no network loads. Serve `game/` and open it in desktop Chrome:

```sh
node serve.ts
```

Then open http://localhost:8080/ in a browser. Or any static server:

```sh
cd game
python3 -m http.server 8080
```

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`screenshots/` holds three real renders of the app in a browser: the opening evening, the dial nearly home in a dimmed room, and the closing breathing cue.

---

Entered on [make.fun](https://make.fun/?ref=tj9qhgkg&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards

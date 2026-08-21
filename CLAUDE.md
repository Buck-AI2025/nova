# Nova

Nova is a game interface for a toddler (ages 2-4). It is **not** a general game
platform — it's a small, curated home screen that launches a hand-picked set
of simple games built (or vetted) specifically for this age range.

## Audience constraints (design starting point)

Everything about this app should be filtered through: *can a 2-4 year old use
this alone, with zero reading ability and limited fine motor control?*

- No text-dependent navigation. Icons/pictures only, or read-aloud audio.
- Giant tap targets. Toddlers miss small buttons and mis-taps should never
  break anything or navigate somewhere confusing.
- No dead ends. Every screen has an obvious, big way back to the home screen.
- No ads, no in-app purchases, no external links, no third-party trackers.
- No open-ended content browsing/search — the game list is fixed and curated
  by a parent, not discoverable/expandable by the child.
- A parent gate (e.g. a small deliberate gesture or a simple math prompt) is
  required to exit the app or reach any settings screen — not to protect
  data, just to stop an accidental exit mid-play.
- Should be resilient to mashing multiple keys/taps at once and to the child
  putting the device down mid-game (no punishing "you lost" states).

## Architecture

Single-page app with two layers:

1. **Home screen** — a grid of large icons, one per hand-picked game. This is
   the only "hub"; there is no menu depth beyond it.
2. **Game modules** — each game is self-contained and implements the same
   small interface (mount into a container, clean up on exit, call a single
   `onExit()` callback to return to the home screen). Adding a new hand-picked
   game means writing one module and registering it in a single games list —
   no dynamic loading, no plugin marketplace.

Games should default to small, custom-built mini-games (shape/color
matching, tap-to-pop, simple cause-and-effect, animal sounds, etc.) rather
than embedding arbitrary third-party content, so we keep full control over
quality, pacing, and safety.

## Tech stack

- **Vite + React** for the app shell (home screen, navigation, chrome). React
  never touches a game's rendering — it only decides which game is mounted.
- **Phaser 3** for each game's canvas/WebGL rendering — particles, tweens,
  physics, and sound come built in, so every game gets juicy effects
  (confetti bursts, squish animations, particle trails) without hand-rolling
  a renderer per game.
- **TypeScript**, since catching mistakes at compile time is itself a
  reliability measure for a kid-facing app with no error console anyone will
  read.

## Engineering reliability

A toddler will mash buttons, put the device down mid-game, hand it to
someone else, and bounce between games all day — the app has to absorb all
of that without ever showing a frozen screen, a crash, or a broken state.
These rules are structural (enforced by the shell in `src/App.tsx` and
`src/components/GameContainer.tsx`), not left as per-game conventions:

- **Preload gate** — a game reports `onReady()` once it has finished setting
  up; `GameContainer` shows a simple pulsing icon until then instead of a
  half-drawn scene.
- **No mid-game network/asset fetches** — games generate or bundle what they
  need up front (see `PopScene`'s procedural texture) so there's no latency
  spike once play has started.
- **Two-layer crash recovery** — `ErrorBoundary` catches errors thrown
  during React rendering; a `window.error`/`unhandledrejection` listener in
  `App` catches crashes inside a game's own render loop (which runs outside
  React and would otherwise bypass the boundary). Either one sends the
  child back to the home screen instead of leaving a blank/frozen canvas.
- **Pause on visibility change** — `GameContainer` calls the game's
  `pause()`/`resume()` (backed by Phaser's `game.loop.sleep()`/`wake()`)
  when the tab/app is backgrounded, so nothing keeps animating, drifting,
  or draining battery off-screen.
- **Guaranteed cleanup** — every `GameModule.mount()` returns a `destroy()`
  that removes its listeners and destroys its Phaser instance; the shell
  calls it on unmount, so navigating between games all day doesn't leak
  memory or leave stray timers running.
- **Capped frame rate** — each game's Phaser instance targets a fixed 60fps
  so a slow device degrades gracefully (steady slower motion) instead of
  animations jumping or physics drifting when frames are missed.
- **Home button is shell chrome, not per-game code** — `GameContainer`
  always renders the way back to home on top of the game's canvas, so no
  game module can accidentally omit it.

## Status

Scaffolded with the stack above: a home screen, the `GameModule` interface,
and one placeholder game (`Pop!` — tap-to-pop bubbles with particle bursts)
that exercises the full reliability chain end to end. Real hand-picked games
still need to be designed and built.

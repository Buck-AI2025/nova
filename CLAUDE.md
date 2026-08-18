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

## Status

Project is freshly scaffolded — no games implemented yet. Tech stack
(framework, build tooling, deployment target) is not yet decided; pick the
simplest thing that satisfies the constraints above rather than defaulting
to a heavy framework.

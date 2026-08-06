@AGENTS.md
# Design Philosophy — Forkast

## Project summary
Forkcast is a local-first mobile calorie tracking app built with React
Native + Expo. All food logs are stored on-device via `expo-sqlite` — no
backend, no auth, no cloud dependency for v1. Users log food manually
(search via Open Food Facts / USDA FoodData Central, or barcode scan), or
snap a photo of a meal and get an AI-estimated calorie/macro breakdown via
the Gemini 2.5 Flash API — always shown as an editable estimate, never
auto-saved. Core screens: Today (daily totals + goal), Log food
(search/scan/photo), History (simple trend charts), Settings. A possible v2
adds optional cloud sync via Payload CMS + Neon for cross-device backup.
The name is a play on "calorie" + "forkcast," reflecting the app's focus on
precise, photo-assisted estimation rather than tedious manual entry.

## Aesthetic direction
Light, airy, translucent — inspired by iOS "liquid glass." Surfaces feel like
frosted panes of glass floating over a soft gradient background, not flat
solid cards. Depth comes from blur and layered translucency, never from hard
drop shadows.

## Color palette

| Name | Hex | Use |
|---|---|---|
| Cloud White | `#F5F7FA` | Base background |
| Frost Blue | `#D9E7F5` | Soft panel tint, secondary surfaces |
| Glass Sky | `#5FA8E0` | Primary accent — buttons, active states, progress rings |
| Mint Vapor | `#B9F0DA` | Success / positive states (goal hit, streak alive) |
| Warm Amber | `#FFD9B3` | Warning states (near daily limit) |
| Alert Coral | `#FF6B6B` | Error / over-limit states |
| Ink Text | `#2C2F36` | Primary text |
| Muted Gray | `#8A8F98` | Secondary text, hints, placeholders |
| Glass surface | `white @ 55% opacity + backdrop blur` | Cards, sheets, nav bars — the core "liquid glass" surface |

## Core principles

1. **Translucency over solidity.** Every elevated surface (cards, modals,
   tab bars, sheets) uses semi-transparent white with a backdrop blur, not a
   flat opaque fill. Content behind it should be faintly visible/blurred.

2. **Light gradients, not flat backgrounds.** The base screen background is
   a very subtle gradient between Cloud White and Frost Blue (or a hint of
   Mint Vapor) — never a single flat color. Keep gradients soft; they should
   feel like light, not paint.

3. **No hard shadows.** Depth comes from blur + translucency + subtle
   1px borders (white at low opacity), never `box-shadow` with heavy blur
   radius or dark drop shadows. If a shadow is used at all, it should be
   barely-there and diffuse.

4. **Rounded, soft geometry.** Generous corner radii (16–24px) on cards and
   buttons. Nothing sharp-edged. Icons and controls feel pill-shaped or
   circular where possible.

5. **Color as signal, not decoration.** Glass Sky, Mint Vapor, Warm Amber,
   and Alert Coral are functional — they mean something (primary action,
   success, warning, error). Don't introduce new accent colors decoratively;
   reuse this palette everywhere.

6. **Text stays legible over glass.** Always pair Ink Text / Muted Gray with
   enough underlying opacity/blur on the glass surface to guarantee contrast
   — never place text directly on a low-opacity surface without checking
   readability against whatever content sits behind it.

7. **Motion is light and springy, not snappy.** Transitions (sheet
   presentation, progress ring fill, streak animations) use soft easing and
   slight overshoot — consistent with the "liquid" feel — rather than linear
   or sharp ease-in/out curves.

8. **Minimal chrome.** Favor whitespace and breathing room over dense UI.
   The interface should feel calm, not like a dashboard — this is a daily
   habit app, not an analytics tool.

## Layout

- Leave the top 10% of the screen empty — don't place content there (status bar /
  notch / dynamic island territory).
- Leave a 5% gap on the left and right edges of the screen; content should not
  run edge-to-edge.

## What to avoid
- Flat, opaque, fully-white cards with no blur
- Hard drop shadows or dark elevation shadows
- Saturated, neon, or dark backgrounds
- Sharp corners (< 12px radius) on any interactive element
- Introducing new colors outside the defined palette
- Dense, spreadsheet-like data presentation on primary screens

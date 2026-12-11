# Between Places

A public prototype of an interactive atlas with sample chapter content.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Astro builds the static site to `dist/`. The default base is `/Portfolio/` for the GitHub project URL. Set `PORTFOLIO_BASE=/` when building for a site hosted at the root of a domain.

## Entry points

- `/#life/morocco` opens on an illustrated street in Rabat. **Take the first flight** starts the tile-to-window cut. **Skip flight** and Escape go directly to New York.
- `/work/` opens the static Work page. It loads without JavaScript or WebGL. **Work** can be reached from the opening and during the flight.
- `/#life/teide` opens the interactive ascent. Load a local video to preview the transition on your device.
- `/project/` explains the framework and shot design.

These paths are relative to the deployed site. The opening supports reduced motion.

## How the experience is built

Astro renders the shared layout and interface components. The Atlas still uses fragment URLs, which work on direct visits and static hosting.

Three.js renders Rabat's foreground architecture with a perspective camera, depth testing, and lighting. Repeated façade geometry is instanced. The street renderer loads on the Rabat route and shares the original shot's camera coordinates, so the tile follows the same projection. A Canvas version uses the same camera and tile when WebGL 2 is unavailable. Dust is shaded in world coordinates, so it remains on the surface as the camera moves. The cobalt chip and rim share a transform. The opening changes from glazed ceramic to a view of the Atlantic at 1.88 seconds, inside the rim. New York arrives at the end of the shot.

`src/chapters.js` contains chapter content and order. The opening shot and street model are in `src/scenes/`.

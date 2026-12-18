<div align="center">

# MERIDIAN

**A scroll-driven 3D journey from sunrise over Earth to a spacecraft in orbit. Explore three orbital formations and inspect the spacecraft one component at a time.**

English | [Türkçe](README.tr.md)

[![CI](https://github.com/ayberkaarda/MERIDIAN/actions/workflows/ci.yml/badge.svg)](https://github.com/ayberkaarda/MERIDIAN/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<img src="docs/screenshots/departure-earth-desktop.png" alt="MERIDIAN homepage with sunrise over Earth on desktop" width="900">

</div>

> **Try it** · Choose **Enter the Mission** to reach the orbital system. Select **Orbit 02**, then **Resume Journey** to continue from the same scroll position.

**Worth a look**

- **One continuous scene** · Earth, the orbital system and the spacecraft share a [single canvas](components/canvas/SceneRoot.tsx). The [camera path](components/canvas/cameraPath.ts) changes with the screen orientation.
- **Light on Earth** · The [planet shader](shaders/planet.frag) combines surface detail, cloud cover and city lights. A still from the same scene covers the opening frame while the texture loads.

## Demo

<img src="docs/screenshots/demo.webp" alt="The camera moves from the full spacecraft to the docking ring and radiator array, then returns to the original view" width="900">

This browser recording shows **Docking Ring** and **Radiator Array** in the Arrival chapter. **Resume Journey** restores the original camera view.

## Features

- **Chapter navigation** · Jump between Departure, Transit, Arrival and Return using the navigation bar or mobile menu.
- **Orbital system** · Select **Orbit 01–03** to highlight a formation and read its role in the mission.
- **Spacecraft** · Inspect **Radiator Array**, **Docking Ring** or **Main Bus**. Select the same part again to clear the selection.
- **Accessibility** · Use the keyboard or touch controls. With reduced motion enabled, inspection views switch without a camera flight.

## Architecture

```mermaid
flowchart LR
  Scroll["Scroll<br/>Lenis · GSAP"] --> State["Zustand"]
  UI["Inspection controls<br/>React"] --> State
  State --> Camera["Camera<br/>React Three Fiber"]
  Camera --> Scene["3D scene<br/>Three.js · GLSL"]
  Camera --> Labels["On-screen labels<br/>HTML · SVG"]
```

The [scroll hooks](hooks/) update the [shared state](store/). The [camera rig](components/canvas/CameraRig.tsx) reads the current chapter and selection, then projects the positions of spacecraft parts onto the screen so the labels follow the model.

## Screenshots

Captured in Chromium at **1440 × 900** on desktop and **390 × 844** on mobile. The mobile images use 2× pixel density.

### Orbital system

The orange path marks **Orbit 02**. The other two formations remain visible for comparison.

![Orbit 02 highlighted in the orbital system on desktop](docs/screenshots/transit-orbit-02-desktop.png)

### Docking ring

The ring separates slightly from the front of the spacecraft. A line connects the selected component to its description.

![Docking ring inspection on desktop](docs/screenshots/arrival-docking-ring-desktop.png)

### Mobile

From left to right, the opening scene, **Orbit 02** and **Docking Ring**.

<p align="center">
  <img src="docs/screenshots/departure-earth-mobile.png" width="260" alt="MERIDIAN homepage with sunrise over Earth on mobile" />
  <img src="docs/screenshots/transit-orbit-02-mobile.png" width="260" alt="Orbit 02 highlighted in the orbital system on mobile" />
  <img src="docs/screenshots/arrival-docking-ring-mobile.png" width="260" alt="Docking ring inspection on mobile" />
</p>

## Tech stack

| Component | Path | Stack |
| --- | --- | --- |
| Application | [`app/`](app/) | Next.js 16.5 App Router, React 19.3, TypeScript 6 |
| 3D | [`components/canvas/`](components/canvas/) | Three.js r187, React Three Fiber, Drei, postprocessing |
| Motion | [`hooks/`](hooks/) | GSAP, Lenis, Framer Motion |
| State and styling | [`store/`](store/), [`styles/`](styles/) | Zustand, CSS, Tailwind CSS 4 |
| Verification | [`e2e/`](e2e/) | Playwright, axe-core, ESLint, Lighthouse CI |

## Quick start

Use **Node.js 26.15.1 LTS** and **pnpm 12.30.1**. No environment variables or API keys are required.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

### Production build

```bash
pnpm build
pnpm start
```

## Running tests

```bash
pnpm lint
pnpm typecheck
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright checks desktop and mobile layouts with standard and reduced motion. It starts a production server when needed and can reuse a running server outside CI. The 40 visual baselines cover ten sections in each configuration. Those checks hide the animated canvas for repeatability. The screenshots above show the live 3D scene.

## CI

- **[CI](.github/workflows/ci.yml)** · Pull requests and pushes to `main` run lint, type checking and a production build.
- **[Lighthouse CI](.github/workflows/lighthouse.yml)** · Pull requests run three mobile audits against the [project thresholds](lighthouserc.json).

## Project structure

```text
app/                    App Router entry points and layout
components/canvas/      3D scene, camera, geometry and effects
components/sections/    Page sections and inspection controls
components/ui/          Shared interface elements
data/                   Copy, inspection descriptions and content
hooks/ lib/ store/      Shared behavior and application state
styles/ shaders/        Styles and shader sources
e2e/                    Browser tests and visual baselines
public/textures/        Earth maps, still frames and credits
docs/screenshots/       README screenshots and animated demo
```

## License

[MIT](LICENSE) © 2026 Ayberk Arda. Third-party dependencies retain their respective licenses.

Earth maps by [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [texture credits](public/textures/credits.txt) describe how they were adapted for the 3D scene and its fallback stills.

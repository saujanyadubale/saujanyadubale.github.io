# Saujanya Dubale — Portfolio

Source for **https://saujanyadubale.github.io**, an interactive portfolio of my research in experimental physics, robot learning and spacecraft-verification software.

## What's on the site

| Chapter | Content |
|---|---|
| Light | M.Sc. thesis at ECAP (FAU): quantum-efficiency characterisation of 124 recovered ANTARES photomultipliers for possible reuse in SWGO. Measurement chain, systematics, QC pipeline, angular scans, nine advanced-lab reports |
| Motion | Simulation-based bimanual vision-language-action research on the Franka Research 3 Duo (Siemens Healthineers). All reported policy evaluations were run in simulation |
| Space | SAT-V&V, a synthetic spacecraft verification and diagnostics testbed ([source](https://github.com/saujanyadubale/sattvv-live)) |
| Ideas · Connections · Saujanya | Earlier ventures in Mumbai, BEST, science outreach and volunteering |

The homepage also includes an approximate live sky, a meteor calendar, a satellite orbit explorer and a Fibonacci art generator.

**Related repositories**
- Thesis showcase: [Quantum-Efficiency-Characterization-of-ANTARES-PMTs](https://github.com/saujanyadubale/Quantum-Efficiency-Characterization-of-ANTARES-PMTs)
- Instrument control and QC scripts: [Quantum-Efficiency-Setup-Control-Scripts-and-Quality-Control-Pipeline](https://github.com/saujanyadubale/Quantum-Efficiency-Setup-Control-Scripts-and-Quality-Control-Pipeline)
- SAT-V&V: [sattvv-live](https://github.com/saujanyadubale/sattvv-live)

## Run locally

The site is static and needs no build step.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Tests (Node 18+): `node --test tests/*.mjs`

## Data sources and licences

- Stars and constellations: [D3-Celestial](https://github.com/ofrohn/d3-celestial) (BSD-3-Clause; licence in `assets/sky/`)
- Satellite elements: [CelesTrak](https://celestrak.org/NORAD/elements/) public GP data, propagated with [Satellite.js](https://github.com/shashwatak/satellite-js) (MIT; licence in `vendor/satellite/`)
- Weather: [Open-Meteo](https://open-meteo.com/)
- Meteor showers: [International Meteor Organization](https://www.imo.net/calendar/) calendar (late 2026–2027)
- Land polygons: [Natural Earth](https://www.naturalearthdata.com/) (public domain)
- 3D rendering: [three.js](https://threejs.org/) (MIT; licence in `vendor/`)

The sky, orbit and meteor views are approximate models for exploration. They are not an observed sky image or an operational tracker.

## Notes on the research content

Figures and numbers follow the original thesis and technical reports. Robotics media show simulation results, and SAT-V&V is a synthetic research prototype. Neither is presented as flight-qualified hardware or as proof of a successful learned manipulation policy.

## December 2026 presentation repair

The six chapters now embed the original portfolio sections with isolated original layouts and working media/workflow controls. The homepage has one continuous sky explorer, no separate pattern designer, and a globe-only satellite view with a local NASA Earth surface map. Public entry point: `index.html`.

# Saujanya Dubale — A Universe of Curiosity

An interactive portfolio built around a tactile universe, scientific work, and interdisciplinary curiosity.

## Architecture

- `index.html`, `universe.css`, `universe.js`: responsive stage, rocket cursor, accessible navigation, native chapter/index/contact/pattern dialogs, and measured detector response chart.
- `canvas-world.js` and `physics.mjs`: independently draggable objects, bounded momentum, collisions, spring reset, and click-versus-drag recognition. Locally rendered model turntables provide 24 views per object without requiring a GPU context.
- `chapters.js`: six research/personal chapters with original media, reports, ventures, and art identity.
- `pattern.js`: interactive phyllotaxis experiment. It computes the golden angle from φ, provides Fibonacci-ratio presets, and exposes angle/point controls plus direct pattern rotation.
- `assets/personal/`: original ALIVE, Scienspiration, High Serve Society and GripUp artwork, a supplied portrait, and a stylized explorer character based on the supplied photographs.
- `assets/objects/`: compressed turntable atlases for the modeled objects, including distinct rest/reach arm poses.
- `scene.js`: optional live Three.js implementation retained for future development. The production homepage uses the tested Canvas renderer.
- `research.html`, `explorer.html`, `satvv/`: full pre-existing research archive and interactive projects, with their original assets and documentation preserved.

## Preview

The deployment serves `dist/`, as declared in `.openai/hosting.json`. It is buildless. A conventional static server can also serve `dist/` directly.

## Verification

`node --test tests/physics.test.mjs` verifies numerical stability, bounds, settling, reset, collisions, release velocities, and drag threshold. `node tests/check-links.mjs` checks local links/anchors, object atlases and all nine report PDFs. Browser checks cover object drag/click/reset; all chapters; animated and paused navigation; Escape; index-to-chapter transitions; measured QE controls; distinct robot poses; video metadata; personal artwork; pattern presets, sliders and reset; and narrow layout/overflow.

The cloud browser restricts WebGL, so optional live GPU rendering has not been verified there. The production renderer works without WebGL. Narrow browser layout checks are not a substitute for physical-device touch testing.

## Rendering assets

The locally authored Three.js factories export GLB models using `tooling/export-models.mjs`. The vendored exporter has one compatibility change: its DataTexture condition checks `ArrayBuffer.isView(image.data)` because the native Canvas class also has a `data` member.

`tooling/render-sprites.py` renders 24 transparent turntable views with Blender/Cycles. `tooling/pack-sprites.mjs` packs them to WebP atlases. Raw frames and `.blend` files are ignored; source GLBs and final atlases are tracked. The personalized explorer was generated using the built-in image tool from the user's supplied photographs; it is an illustrated character, not a rotatable 3D mesh. Its prompt is retained in `tooling/character-prompt.md`.

## Evidence

The detector chart samples the existing calibrated ST5937 angular-scan map at 370 nm; its grid already interpolates between measured scan directions. It generates no new measurements. The archive retains the full method and limits. Robotics media and SAT-V&V retain the source portfolio's simulation/replay descriptions and are not presented as flight-qualified hardware or proof of learned-policy completion.

Motion respects reduced-motion preferences and can be paused. Every chapter has a keyboard-accessible navigation alternative to the canvas. Dialogs close with Escape, and the rocket pointer can be switched off. The original archive remains available without the homepage renderer.

## Integrated chapters and observing tools — December 2026 edition

The full original source sections are mapped in `tests/chapter-source-map.json`. `chapter-details.js` integrates the original ECAP case study, optical workflow, QC plots, four thesis videos, nine ALC reports, robotics evidence, supporting policies, spacecraft research, ventures, collaborations, volunteering, journey and affiliations. The personal chapter focuses on the person and India-to-Germany journey; ALC belongs to Light. Additional original robotics clips and all seven workflow descriptions are included directly.

Chapter turntables now have 72 views and load on demand. A small cropped-frame bitmap cache, lower pixel ratio and frame-rate-independent damping reduce render work and rotation stepping. Main-page objects retain their original visual style. The character responds with a greeting, gentle bob and tilt. SVG controls avoid emoji substitution. The rocket exhaust is a bounded transient particle system and stops with reduced-motion preferences.

Fibonacci art supports four equations, five shapes, three palettes, size/angle/count controls, optional motion, direct rotation, and 2000-pixel PNG plus vector SVG export.

### Sky and weather

`astronomy.js` calculates Julian date, mean sidereal time, J2000-to-date precession, horizontal coordinates and approximate solar altitude. `sky.js` projects the above-horizon star catalogue at real sidereal speed. Background colours follow solar altitude; the preview offset is explicit. Stuttgart is the default, with Mumbai, Erlangen, optional device geolocation and custom coordinates. Precise location stays in the browser and is not sent to the weather service.

Stars and conventional constellation drawings are from [D3-Celestial](https://github.com/ofrohn/d3-celestial), BSD-3-Clause, with catalogue provenance in that project's documentation. Its license is included beside the data. The sky omits terrain, refraction, cloud masking and proper-motion refinements. It is an approximate geometric model, not an observed sky image. The map uses north up/east left.

Current model weather for Stuttgart and Mumbai is requested from [Open-Meteo](https://open-meteo.com/en/docs), credited in the UI, cached for 15 minutes, and shown as unavailable if the service fails. Time zones use Intl, including summer-time changes.

### Meteors and satellites

Meteor dates/radiants are from the [International Meteor Organization calendar](https://www.imo.net/calendar/) and [2027 PDF](https://www.imo.net/files/data/calendar/cal2027.pdf). Coverage is late 2026–2027; later years are explicitly not predicted from that saved calendar. Candidate dark windows use solar altitude below −12° and radiant altitude above 15°, in half-hour steps. They do not predict weather, Moon interference or guaranteed meteor counts.

The orbit explorer uses [Satellite.js 7.2.0](https://github.com/shashwatak/satellite-js), MIT, and a public active-satellite GP CSV from [CelesTrak](https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv). Data retrieval and epochs are visible. A fresh request is attempted no more than once per two hours per browser, per CelesTrak's usage policy; a dated bundled snapshot keeps the view working when remote requests fail. Elements older than 14 days are labelled stale. All available public active objects in the loaded catalogue are propagated with SGP4 in a worker. Filters, selectable paths, point selection, up to 40 sample orbit paths, time controls and a rotatable globe are provided. Classified or unpublished objects are outside the data scope. The solar-system overview has an illustrative circular Earth orbit and exaggerated sizes/distances. It is not an operational tracker.

Land polygons are from [Natural Earth](https://www.naturalearthdata.com/), public domain. The UI explains these model limitations. A published [Vallado SGP4 verification vector](https://celestrak.org/publications/AIAA/2006-6753/AIAA-2006-6753-Rev2.pdf), sidereal timing, zenith geometry, solar phase, precession, bounded artwork coordinates, six-digit catalogue IDs, and a plausible ISS orbit are covered by `tests/astronomy.test.mjs`.

The detailed source sections are presented as accessible native disclosures, with numeric robotics comparisons rebuilt as semantic tables. The content regression checks verify the complete section mapping, correct report placement, all original research clips, and key measured evidence. Browser QA additionally confirmed weather loading, city/time changes, daytime contrast, meteor cards, the 16,927-object satellite fallback, orbital filters, Earth–Sun motion, artwork SVG export, the character greeting, 72-view chapter loading, report disclosures and the 340px homepage layout. Mobile layout was checked in a narrow browser viewport; physical-device touch testing remains outstanding. The optional geolocation permission path was not exercised during automated QA.

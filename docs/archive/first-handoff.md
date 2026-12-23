# Lition handoff · 23 December 2026

## Original direction

Build a local, design-led homepage for a modern retro music player called Lition. A little About or product content was optional. The key request was a slot-machine entrance like [Daria Po’s Severn reference](https://www.behance.net/gallery/258444449/Severn/modules/1511524749), ending at the bottom with one wide photograph of the device in daily life above it. The user suggested a desk or dining table with wired earphones. They gave creative latitude for the framework, styling and setting. Product research, a full hardware design, selling and publishing were outside this brief. They also asked for continuity across model changes.

The project started as an empty local folder without Git metadata. No commit, remote repository, account, tracking, external storage setup or public deployment was created by the project scripts.

## Decisions and work log

1. Inspected the linked Behance GIF in the browser. Its large warm-white letters roll vertically at different offsets on black and come together in the middle. The Lition version uses original vector paths. At the end of the roll the whole line moves to the foot of the viewport while the picture opens from the top. The optional references were [mkdir](https://mkdir.directory), [Best Designs on X](https://bestdesignsonx.com/websites), [Wensity](https://ui.wensity.com/) and [Rare UI](https://www.rareui.com/). No external UI kit was imported.
2. Chose a silver device, amber display, tactile orange play key and ivory wired earbuds on a walnut desk. The screen time in the photograph is decorative. The player name L–01, brand mark, story and musical works are creative choices for the demo. The hardware has no verified specifications.
3. Generated a wide desk photograph and used it as the visual reference for a portrait crop, an ultrawide view and a denim pocket photograph. Each viewport gets one hero composition with no carousel. Original PNGs are in generated_images. The site uses compressed WebPs in assets. Exact prompts, filenames and settings are in [photography.md](photography.md).
4. Considered Vite. Its installation could not resolve the npm registry or use the local cache. Replaced the starter configuration with HTML, CSS, classic deferred JavaScript, browser animation APIs and dependency-free Node scripts. Direct opening from the filesystem works by design. No server-side data or hydration is involved.
5. Added a concise About section and a listening area that uses the three physical controls as its visual reference. This keeps the page about the experience of hearing music. There is no pricing, checkout, signup or specification grid.
6. Wrote three original instrumental pieces using synthesized keys, bass and percussion. Rendered them locally to stereo MP3 files, derived amplitude data from the samples, and wired the photo, header and Listen section to one audio element. Nothing plays on page load. Previous and next select a track and start playback. At the end of a track the next starts, wrapping after the third.
7. Added a local HTTP server, static build, offline tests and model handoff. The build includes only the runtime files and assets. All paths are relative. No additional package installation is needed.

## Design and source map

| File | Where to change things |
| --- | --- |
| index.html | Section order, navigation anchors, responsive picture sources, six original SVG letter paths, About copy and audio controls |
| style.css | Ink #10100f, paper #f5f3ea, orange #ff5a1c, type, image positioning, responsive layout, focus states and motion preferences |
| assets/mark.svg | Small slanted waveform logo and favicon |
| main.js | Intro, playback and seek state, waveform and responsive hit areas |
| assets/waves.js | 512 amplitude values for each of the three recordings, in track order |
| tools/score.mjs | Reproducible synthesis and FFmpeg encoding. Uses deterministic percussion, 44.1 kHz stereo, 160 kbps |
| tools/server.mjs | Local-only server. Restricts served paths and supports byte ranges for media |
| tools/build.mjs | Copies the runtime files into dist. A removed asset may need to be removed from an older dist directory as well |
| tools/site.test.mjs | Node test runner with simulated browser events and a geometric crop check |

The hero uses a viewport-height grid. Its bottom row is the real heading, with the black background continuous behind the entire intro. Each SVG letter is wrapped temporarily in a strip of glyphs. The letter groups remain in the original SVG coordinate system.

| Time from opening | Motion |
| --- | --- |
| 0–1,305 ms | Six column spins, each delayed by 36 ms and 55 ms longer than the last. Each finishes with a small overshoot |
| 470–1,130 ms | The visible slot narrows to hide extra rows |
| 1,210–1,410 ms | The small TM appears |
| 1,290–2,200 ms | The heading slides down while the photo is revealed |
| 1,740–2,160 ms | Navigation and caption fade in |
| 2,670 ms | The gentle photo zoom ends, temporary SVG groups are removed and photo controls become available |

The wave logo replays the opening at the top. Scrolling, Escape and Tab restore the final layout. Deep links to About or Listen and reduced-motion settings skip the intro.

## Changing the hero

The picture uses morning.webp at viewport aspect ratios up to 4:5, panorama.webp at 37:20 and above, and walnut.webp between them. The pocket image belongs to About. If editing the hero photos, also remeasure each row of keys in source pixels. The keyRows table in main.js stores center x, center y, width, height and clockwise degrees. The alignKeys function applies the cover scale and computed object position. Recheck these values and the crop test after changing the artwork. The three invisible buttons get visible hover and keyboard focus feedback. The full-size controls in Listen remain available.

## Music

| Track | File | Duration |
| --- | --- | --- |
| Window Seat | assets/window-seat.mp3 | 0:48 |
| After Hours | assets/after-hours.mp3 | 0:56 |
| Soft Focus | assets/soft-focus.mp3 | 1:00 |

Keep the order of the tracks in main.js and tools/score.mjs aligned. Update the initial HTML audio source, heading, duration and counter if changing the first track or number of tracks. Regenerate waveform data if the recordings change.

## Verification and open items

The static build succeeded. Five Node tests passed. They cover asset paths and anchors, stagger and cleanup, replay, interruption, reduced motion, deep links, play/pause, seeking, next and previous, end-of-track wrapping and key coordinates. The ten calculated viewport sizes were 320×568, 390×844, 430×932, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1080 and 3440×1440. All four image outputs were inspected. FFmpeg decoded all recordings and reported peaks near −2.2 dB.

**Browser review is pending.** The execution sandbox prevented binding 127.0.0.1 on port 5173 with EPERM. The connected browser also disallowed file URLs. No live page screenshot was obtained. The tests use doubles for animation and media, so browser rendering, touch alignment, sound quality and playback permissions still need real-device verification.

1. Open the page in a normal local browser. Watch all six letters lock into place and check that the first frame and photo reveal have no flash.
2. Check the navigation against the headphone cable and ensure that the player and final wordmark fit the first screen on desktop, phone and ultrawide.
3. Replay from the logo, then test interrupting by scrolling, Tab and Escape. Verify reduced motion and a direct #listen link.
4. Tap the three photographed keys and use the header toggle. Confirm the Listen controls stay in sync. Try seeking, switching tracks, and finishing a recording.
5. Inspect About and Listen for clipping and keyboard focus. Run npm test and npm run build after any revisions. Update this note with the date, changes, checks and anything that remains uncertain.

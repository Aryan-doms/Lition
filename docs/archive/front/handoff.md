# Lition handoff · 23 December 2026 · front window

The site is local in /Users/aryan/listen. Start with [RULES.md](../RULES.md), [DESIGN.md](../DESIGN.md) and [MISTAKES.md](../MISTAKES.md). The earlier revision is documented in archive/ledge/handoff.md. Keep edits at the project root and build dist from there.

## Changes in this pass

1. Aryan asked for a head-on view of the window and an upright L-01. Used the old mountain composition as a reference, inspected the new image, compressed it and realigned the three photo keys. [Photography](photography.md) records the prompt and filenames. The previous angled shot and code snapshot are in archive/ledge.
2. Removed the decorative red-orange markers, full model caption, scroll prompt, navigation arrows, secondary equalizer animation and dark photo overlay. The header uses dark text against the sky. Play music and Pause music describe the action. The wave mark still replays the original six-column opening.
3. Consulted the Details editorial collection and MaxiBestOf type references recorded in DESIGN.md. The About section now pairs a serif lead with a square inset portrait. The listening section uses a plain source name and queue position. The physical controls, local music and optional Audius search remain.
4. Logged the user's specific corrections U09–U13 separately from implementation findings O07–O08. Added an automated check to prevent the removed decorations returning and revised the photo geometry test.

## Source map

| Path | Purpose |
| --- | --- |
| index.html | Sections, original letter paths, story, physical player controls and single audio element |
| style.css | Responsive crop, hero mask, device materials, readable display, key feedback and reduced motion |
| main.js | Intro, playback queue, search and cancellation, selection and photo key alignment |
| assets/upright.webp | 2061×763 front view. The three keys span x 907–1148 and y 547–602. Their respective widths are 78, 86 and 77 source pixels. No rotation or skew. |
| assets/carriage.webp | About. A passenger holds the L-01 by the window |
| tools/score.mjs | Optional offline renderer for the original 48, 56 and 60 second pieces and assets/waves.js. Requires FFmpeg |
| tools/server.mjs | Optional loopback-only HTTP server with range support |
| tools/build.mjs | Copies HTML, CSS, JS and assets into dist. Check for obsolete files after renaming assets |
| tools/site.test.mjs | Node test doubles for DOM, audio, search, animation and layout geometry |

The six columns begin 36 ms apart, finishing by 1305 ms. The slot aperture narrows from 470 to 1130 ms. TM appears at 1210 ms. Type and photo move together from 1290 to 2200 ms. Only the header fades in from 1740 to 2160 ms. The caption has been removed from both markup and animation code. The photo settles at 2670 ms. Scrolling, Tab, Escape, deep links and reduced motion skip or finish the animation.

The same scene is cropped with object-fit. The centered upright player allows a full-height image on standard phones. The tallest phones limit photo height to 219vw. At 37:20 and wider the image is capped at 199svh to preserve the mountain peaks and player base. Photo key coordinates include the image offset. Recheck the crop model and actual taps if changing the image or layout.

## Music behavior and service decision

The local list is Window Seat, After Hours and Soft Focus. Their MP3s, initial HTML title, JS metadata and offline waveforms must stay in sync. Pressing a row begins playback. Pressing the selected row toggles pause. The orange key, header toggle and photo keys share the same audio element. Previous and next wrap. When a recording ends the next one starts.

Selecting Audius opens a search form. Only a submitted query contacts the [Audius API](https://docs.audius.co/api/). The request uses the public tracks/search endpoint with app_name=Lition and a limit of 20. The app filters unavailable, gated and unlisted results and uses tracks/{id}/stream for playback. It keeps the current queue until a track is chosen. Returning to Mixtape cancels an outstanding search. Choose a local title to resume offline listening. No queries, credentials or recordings are persisted by the website.

[Apple’s Search API terms](https://performance-partners.apple.com/search-api) restrict sample use to store promotion. [Spotify playback](https://developer.spotify.com/personal/documentation/web-api/tutorials/control-playback) involves user authorization and Premium. Audius fits the no-login brief but has a different catalog. Track availability depends on the service.

## Checks and remaining review

The static build and ten Node tests passed. The tests cover assets and links, six-column cleanup and replay, reduced motion and keyboard interruption, playback and seeking, editorial exclusions, all three photo control positions, track selection and volume, simulated online results and queue changes, offline fallback and late-response cancellation. The crop checks cover 320×568, 390×844, 430×932, 768×1024, 844×390, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1080, 3440×1440 and 412×1050. The built asset tree matched the source after retiring the previous angled WebP. During the previous revision, a public Audius search for lofi returned a track with streaming allowed without credentials. No audio was played through the live website during verification.

The execution sandbox still blocks a local listener on 127.0.0.1:5173 with EPERM. The connected browser disallows direct file URLs. The automated tests simulate events and calculate geometry. Visual review and end-to-end playback in an ordinary browser remain open.

1. Check the sky behind the black navigation, mountain visibility and the final wordmark on phone, standard desktop and ultrawide. Verify that all three photo targets match the actual hardware.
2. Play a local track, drag the timeline, adjust volume, then search and change tracks. Some mobile browsers reserve volume for system controls. The device shows Device vol when it detects this.
3. Check live Audius streaming from a local file and from HTTP. Verify slow or blocked networks, long titles, focus outlines, keyboard search and returning to the local track list.

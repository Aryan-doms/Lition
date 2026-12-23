# Lition handoff · 23 December 2026 · homepage collection and native audio

The site is local in /Users/aryan/listen. Start with [RULES.md](../RULES.md), [DESIGN.md](../DESIGN.md) and [MISTAKES.md](../MISTAKES.md). The earlier revision is documented in archive/pocket-study/handoff.md. Keep edits at the project root and build dist from there.

## Changes in this pass

1. Added the seven-object In my pocket collection between the hero and breakfast spread. Pocket links to #pocket. The original [pocket.html](../pocket.html) now points to the same section. The previous prototype is archived in archive/pocket-study/pocket.html.txt. No new images or changes to the front window, shuffle or object art.
2. Adapted the Cover Flow study with direct dragging, swiping and keyboard focus confined to the covers. See [DESIGN.md](../DESIGN.md) for the Rabbit and Wensity references. The train sticker and No. 28 mountain charm stay.
3. Removed Pop, the YouTube SDK, videos, remote links and all related playback paths. Retained only Mixtape, Files and Audius. Restored the header as seven bars alone with a changing accessible action name. Changed the Audius tab to show trending tracks on first open. Updated the feedback log and regression tests. No deployment.

## Source map

| Path | Purpose |
| --- | --- |
| index.html | Sections, original letter paths, pocket covers, story, physical controls and one native audio element |
| style.css | Responsive crop, hero mask, cover perspective, device materials, readable display, key feedback and reduced motion |
| main.js | Intro, playback queue, search and cancellation, selection photo key alignment and setupPocket |
| assets/upright.webp | 2061×763 front view. The three keys span x 907–1148 and y 547–602. Their respective widths are 78, 86 and 77 source pixels. No rotation or skew. |
| assets/kitchen.webp | About. An L-01 in a denim pocket at breakfast |
| pocket.html | Legacy redirect to index.html#pocket. The homepage uses assets/pocket.webp and assets/side-b.webp as sheets and the hero crop for the center cover |
| tools/score.mjs | Optional offline renderer for the original 48, 56 and 60 second pieces and assets/waves.js. Requires FFmpeg |
| tools/server.mjs | Optional loopback-only HTTP server with range support |
| tools/build.mjs | Copies HTML, CSS, JS and assets into dist. Check for obsolete files after renaming assets |
| tools/site.test.mjs | Node test doubles for DOM, audio, search, animation and layout geometry |

The six columns begin 36 ms apart, finishing by 1305 ms. The slot aperture narrows from 470 to 1130 ms. TM appears at 1210 ms. Type and photo move together from 1290 to 2200 ms. Only the header fades in from 1740 to 2160 ms. The caption has been removed from both markup and animation code. The photo settles at 2670 ms. Scrolling, Tab, Escape, deep links and reduced motion skip or finish the animation.

The same scene is cropped with object-fit. The centered upright player allows a full-height image on standard phones. The tallest phones limit photo height to 219vw. At 37:20 and wider the image is capped at 199svh to preserve the mountain peaks and player base. Photo key coordinates include the image offset. Recheck the crop model and actual taps if changing the image or layout.

## Music behavior and service decision

The local list is Window Seat, After Hours and Soft Focus. Their MP3s, initial HTML title, JS metadata and offline waveforms must stay in sync. Pressing a row begins playback. Pressing the selected row toggles pause. The orange key, header toggle and photo keys control the same audio element. The header icon changes from still black bars to animated orange bars during playback. Its accessible name indicates the next action. Previous and next wrap. When a recording ends the next one starts.

Files appends user-selected audio to an in-memory list using browser object URLs. Closing or reloading clears the session. No file uploads. A new list replaces the current queue only on song selection.

Opening Audius first loads the [Audius API](https://docs.audius.co/api/) tracks/trending feed. Submitting a query uses tracks/search. Clearing and submitting returns to trending. Both use app_name=Lition and a limit of 20. Only listener actions start these requests. The app filters unavailable, gated and unlisted results and uses tracks/{id}/stream for playback. It keeps the current queue until a track is chosen. Returning to Mixtape cancels an outstanding search. Choose a local title to resume offline listening. No queries, credentials or recordings are persisted by the website.

[Apple’s Search API terms](https://performance-partners.apple.com/search-api) restrict sample use to store promotion. [Spotify playback](https://developer.spotify.com/personal/documentation/web-api/tutorials/control-playback) involves user authorization and Premium. Audius fits the no-login brief but has a different catalog. Track availability depends on the service.

## Checks and remaining review

The static build and 16 Node tests passed. Checks include the three-source restriction, absence of video code, icon-only header, file selection, simulated trending and search, keyboard isolation, reduced motion and swipe cancellation. The tests cover assets and links, six-column cleanup and replay, reduced motion and keyboard interruption, playback and seeking, editorial exclusions, all three photo control positions, track selection and volume, simulated online results and queue changes, offline fallback and late-response cancellation. The crop checks cover 320×568, 390×844, 430×932, 768×1024, 844×390, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1080, 3440×1440 and 412×1050. The built asset tree matched the source including both pocket sheets. During the previous revision, a public Audius search for lofi returned a track with streaming allowed without credentials. No audio was played through the live website during verification.

The execution sandbox still blocks a local listener on 127.0.0.1:5173 with EPERM. A direct request for api.audius.co could not resolve the host in this environment. The connected browser disallows direct file URLs. The automated tests simulate events and calculate geometry. Visual review and end-to-end playback in an ordinary browser remain open.

1. Open the homepage on mobile and desktop. Check the seven cover crops, swipe, focus and the pocket.html redirect. Verify playback continues while browsing. Check the icon-only header in both states.
2. Check the sky behind the black navigation, mountain visibility and the final wordmark on phone, standard desktop and ultrawide. Verify that all three photo targets match the actual hardware.
3. Play a local track, drag the timeline, adjust volume, then search and change tracks. Some mobile browsers reserve volume for system controls. The device shows Device vol when it detects this.
4. Check live Audius trending, search and streaming from a local file and from HTTP. Verify slow or blocked networks, long titles, focus outlines, keyboard search and returning to the local track list.

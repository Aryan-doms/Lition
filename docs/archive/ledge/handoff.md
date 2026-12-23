# Lition handoff · 23 December 2026 · train revision

The project is local in /Users/aryan/listen. Read [the rules](../RULES.md), [current design](../DESIGN.md) and [feedback log](../MISTAKES.md). The [first build notes](archive/first-handoff.md) are historical. The editable sources are at the project root. The dist folder is generated and has not been published.

## What changed

1. Kept the independent shuffle, logo replay and bottom wordmark. The second desk attempt still looked artificial to Aryan. He chose a warmer, more minimal train setting and later moved the player to a window ledge facing mountains. Product design and lighting were both explicitly called out. See the feedback IDs U01–U08.
2. Generated a reference chain for a single L-01 design. The rust-seat draft became the common reference for the mountain and in-hand shots. One 2061×763 photograph now supplies every hero crop. The 1254×1254 companion belongs to About. The [photo log](photography.md) records all prompts and source files. Two missing prompts in the first log were restored. Earlier project files and WebPs are kept in archive for comparison.
3. Replaced the full-width playback strip with a working L-01. The list, search field, play state, volume and clock are in the device. The adjacent track sleeve has a seekable waveform derived from the local recordings. Online tracks use a simple timeline because no sample amplitudes are bundled for them.
4. Kept the existing audio element, tracks and offline behavior. Added Audius search as a user-initiated online option. The three local recordings still work without an internet connection. No server credentials, account setup, or external UI libraries are used.
5. Added the rules, design record and source-labelled mistake log and linked them from AGENTS.md. Update the log with new feedback in later sessions. Do not record a draft as user-approved.

## Source map

| Path | Purpose |
| --- | --- |
| index.html | Sections, original letter paths, story, physical player controls and single audio element |
| style.css | Responsive crop, hero mask, device materials, readable display, key feedback and reduced motion |
| main.js | Intro, playback queue, search and cancellation, selection and photo key alignment |
| assets/window-seat.webp | Hero. Key row centered at 930,610 in the 2061×763 image. Width 294, height 43, clockwise 11.5 degrees and CSS perspective skew of −25 degrees |
| assets/carriage.webp | About. A passenger holds the L-01 by the window |
| tools/score.mjs | Optional offline renderer for the original 48, 56 and 60 second pieces and assets/waves.js. Requires FFmpeg |
| tools/server.mjs | Optional loopback-only HTTP server with range support |
| tools/build.mjs | Copies HTML, CSS, JS and assets into dist. Check for obsolete files after renaming assets |
| tools/site.test.mjs | Node test doubles for DOM, audio, search, animation and layout geometry |

The six columns begin 36 ms apart, finishing by 1305 ms. The slot aperture narrows from 470 to 1130 ms. TM appears at 1210 ms. Type and photo move together from 1290 to 2200 ms. Navigation and caption appear from 1740 to 2160 ms. The photo settles at 2670 ms. Scrolling, Tab, Escape, deep links and reduced motion skip or finish the animation.

The same scene is cropped with object-fit. Tall phones use an ink header and caption rail to keep the image within 128vw in height. Very wide screens center the image between dark side margins. Photo key coordinates include the image container offset. Recheck all ten viewport calculations and actual taps if changing the photograph, cropping or angle.

## Music behavior and service decision

The local list is Window Seat, After Hours and Soft Focus. Their MP3s, initial HTML title, JS metadata and offline waveforms must stay in sync. Pressing a row begins playback. Pressing the selected row toggles pause. The orange key, header toggle and photo keys share the same audio element. Previous and next wrap. When a recording ends the next one starts.

Selecting Audius opens a search form. Only a submitted query contacts the [Audius API](https://docs.audius.co/api/). The request uses the public tracks/search endpoint with app_name=Lition and a limit of 20. The app filters unavailable, gated and unlisted results and uses tracks/{id}/stream for playback. It keeps the current queue until a track is chosen. Returning to Mixtape cancels an outstanding search. Choose a local title to resume offline listening. No queries, credentials or recordings are persisted by the website.

[Apple’s Search API terms](https://performance-partners.apple.com/search-api) restrict sample use to store promotion. [Spotify playback](https://developer.spotify.com/personal/documentation/web-api/tutorials/control-playback) involves user authorization and Premium. Audius fits the no-login brief but has a different catalog. Track availability depends on the service.

## Checks and remaining review

The static build and nine Node tests passed. The tests cover assets and links, six-column cleanup and replay, reduced motion and keyboard interruption, playback and seeking, photo control positions, track selection and volume, simulated online results and queue changes, offline fallback and late-response cancellation. The crop checks cover 320×568, 390×844, 430×932, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1080 and 3440×1440. The built asset tree matched the source after retiring the prior WebPs. A public Audius search for lofi returned a track with streaming allowed without credentials. No audio was played through the live website during verification.

The execution sandbox still blocks a local listener on 127.0.0.1:5173 with EPERM. The connected browser disallows direct file URLs. The automated tests simulate events and calculate geometry. Visual review and end-to-end playback in an ordinary browser remain open.

1. Check mountain visibility, nav contrast and the final wordmark on phone, standard desktop and ultrawide. Verify that all three photo targets match the actual hardware.
2. Play a local track, drag the timeline, adjust volume, then search and change tracks. Some mobile browsers reserve volume for system controls. The device shows Device vol when it detects this.
3. Check live Audius streaming from a local file and from HTTP. Verify slow or blocked networks, long titles, focus outlines, keyboard search and returning to the local track list.

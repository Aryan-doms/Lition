# Lition handoff · 23 December 2026 · scrolling navigation and one-click Search

Local demo in /Users/aryan/listen. Start with [README](../README.md), [rules](../RULES.md), [design](../DESIGN.md) and [feedback](../MISTAKES.md). The pre-removal snapshot is in docs/archive/inline-search. An older handoff, markup, CSS and shop script are in docs/archive/clock. The inline-album.js file there is an intermediate Apple embed experiment. Older collection work is in docs/archive/collection. No checkout or payment. Source is on GitHub; Vercel project connection is pending account authorization.

## What changed

1. The seven items below the wordmark now drive a compact purchase strip. Select a cover, follow its details link or use the bag icon. The image compresses and flies to the fixed header bars. Reduced motion updates the count without the flight.
2. The bars are the cart button at all times. They animate with the native audio state, never toggle playback, and display total units. The drawer supports adding, reducing or removing a line. Prices are sample Indian rupee values in shop.js. Only item IDs and quantities are stored under lition.cart.v1, with a session fallback if storage is blocked. The origin may differ between file and HTTP.
3. Open [product.html](../product.html) for the L–01, or follow an item on the homepage. Product detail uses #product- plus the selected item ID in index.html to avoid unloading the active audio. The L–01 has Front, In hand and Up close views. The three face buttons and ridged wheel are usable on Front. The seven small images link to all seven details.
4. About uses a stacked wheel with 07:12, 13:40 and 23:08. Removed captions and time-of-day labels. On wide screens the photo owns a fixed square grid track on the right. The portrait layout places it below. Sticky travel is the section height minus the composition height. The computed top offset sets the scroll origin. Each third selects a different scene. Clicking or using Up, Down, Home or End selects immediately and aligns to the middle of that third. Reduced motion disables pinning and scroll-driven selection. Single shared gaps replace compounded section padding.
5. Light is the default. Home and product switches live inside their scrolling navigation. Only the cart stays fixed. The half circle saves lition.theme separately from the cart. An early script restores it before paint. The base switches from ivory to warm charcoal across home, details, cart, waveform and footer. The sky retains dark controls. Existing photographs, music and the opening composition are unchanged.
6. The three device tabs are now Mixtape, Files and Search. Search uses Audius on file and HTTP. The preview region, provider menu and Apple code are removed. No video links. Read the behavior below before changing provider logic.

## Fast scroll and replacement tape · 23 December 2026

- About previously gave the three scenes 88svh of travel combined. It now uses 165svh clamped to 660–2400px, with the same sticky composition. Three invisible snap positions at 1/6, 1/2 and 5/6 of the travel line up with direct selection. CSS proximity snapping with always stops applies to the homepage when motion is enabled. No extra padding or visible controls were added.
- In shop.js the passive wheel listener groups same-direction events less than 145ms apart for up to 620ms. If a burst would pass the first scene it reaches, correct the scroll to its center. A new direction or gesture is free to continue. Pointer and keyboard actions clear the limit. No wheel event is canceled. The cart, song list, zoom gestures and reduced motion skip it.
- The latest three user links supersede the earlier Taylor Swift list. Import [first](https://music.youtube.com/watch?v=L4FZjlxtNtE), [second](https://music.youtube.com/watch?v=iX_TFkut1PM) and [third](https://music.youtube.com/watch?v=6InmFjIVAv0) in that order. Ignore sharing and radio parameters. Derive the title and artist from FFprobe tags. Never use the previous hardcoded titles.
- Local Mixtape active. Aryan downloaded the recordings. The three named MP3s were preserved and copied under the ID filenames expected by playlist.js. Rebuilt waveforms and metadata with npm run mixtape. Verified all three playheads advanced in local Safari and paused Last Kiss. The working folder uses Gone, Gone, Gone (3:30), American Pie (8:37) and Last Kiss (6:07). The static build retains the demo songs.
- tools/mixtape.mjs is the optional npm run mixtape command. It checks for existing MP3s under local-mixtape, can take three audio paths, or tries yt-dlp when download access is available. The manifest is generated only after successful decoding and waveform calculation. main.js reads it on reload. The loopback server permits the four local filenames, and tools/build.mjs writes an empty override in dist so the demo originals stay portable. Private MP3s, staging files and the virtual environment are ignored by Git.

## Source map

| Path | Purpose |
| --- | --- |
| index.html | Homepage and product markup, cart dialog, theme switches, cart icon and physical controls |
| style.css | Hero, theme palettes, wheel and three prints, cover transforms, drawer, product image crop and button positions |
| main.js | Slot intro, hero alignment, native player and queues, Audius search, selection and gestures |
| shop.js | Product IDs and sample prices in cover order, cart persistence, image flight, product routes, theme and daily sequence. Loaded after main.js |
| assets/upright.webp | Original 2061×763 train window image. Hero keys span x 907–1148 and y 547–602, split at 78, 86 and 77 pixels |
| assets/front.webp | 1024×1536 product front. Clipped to an outline in a square stage. Check the key row and wheel after any crop changes |
| assets/kitchen.webp and assets/daily.webp | Morning, record shop and bedside images. Daily contains two adjacent squares |
| assets/pocket.webp and assets/side-b.webp | The original accessory contact sheets. See [photography notes](photography.md) for all prompts, references and exports |
| product.html and pocket.html | Direct-entry links to the product and collection routes |
| tools/score.mjs | Optional offline FFmpeg renderer for the original tracks and matching waves.js |
| tools/build.mjs and tools/server.mjs | Static build and local loopback server including product.html and shop.js. Edit sources before building |
| tools/site.test.mjs | Node simulation of DOM, audio, API calls, animations, storage, gestures and viewport geometry |

Do not reorder products independently of the seven covers. The cover code emits pocketchange. shop.js reads the selected cover and updates the purchase strip. The route keeps the selected cover, product, cart and native playback in the same document. The receipt count and prices are calculated from quantities, with a limit of 99 per line in this demo.

## Playback

Window Seat, After Hours and Soft Focus are local MP3s of 48, 56 and 60 seconds. Adjust initial HTML, metadata and envelopes together if they change. Files uses object URLs until reload. Audius can play available full streams via tracks/{id}/stream. Open Search with a blank query to see trending tracks. Requests start after user interaction. New searches cancel outstanding work. Choosing an actual song changes the queue. Clicking a selected row pauses or resumes it.

Apple required a second player and frequently showed only a grey note in local Safari. U34 supersedes U25 and U30. Search now requests streamable Audius results only. Selecting a row plays through the same native audio element as Files and Mixtape. Do not reintroduce separate preview flows.

## Verification and remaining review

- Desktop Safari on the local file selected 07:12 at About, then 13:40 and 23:08 on successive Page Down presses. Another press left the sticky area. The direct first time and Listen link both worked. Native scroll simulation returned noWindowsAvailable. High-speed forward/reverse wheel bursts, momentum tails, exits and reduced motion were exercised in tests. Physical trackpad and phone flicks remain unverified.
- A temporary copy exercised FFmpeg conversion with the three demo MP3s. The resulting durations matched 48, 56 and 60 seconds with 512 points per waveform. A missing second input left the prior manifest unchanged. Test files were removed. Real network downloads remain unverified. The simulated replacement tape test checks silence on load, titles, paths and queue wrap.
- All 27 offline tests passed under Node 22.11.0. Coverage includes 12 simulated hero crops, store routes, audio and search events, cart persistence, the time wheel with sticky offset, reduced motion, keyboard wrap, palette persistence, navigation placement, shared theme state and direct Audius playback on file and HTTP. npm run build succeeded. Compared the six root runtime files and all assets against dist, with no differences.
- Desktop Safari opened the project directly from disk. Visually checked the full square kitchen image beside the time wheel in light and dark themes. The cart remains visible in dark mode after the header leaves. Safari reported the correct pressed buttons and image descriptions for all three selections. A screenshot still showed the earlier photo while the accessibility tree reported 23:08. The final code skips transitions in hidden tabs. Verify foreground animation timing and portrait layout on a real phone.
- On the updated local Safari page the Listen screenshot showed the cart alone, the full search field and the waveform. A single click on Fly by Ljazz changed Play to Pause. The native playhead reached 3.5 seconds before the test was paused. Returned to Pocket and restored the selected train sticker. No cart changes.
- Repeated the local import test in a temporary folder with tagged demo audio. Verified metadata, all three new file IDs, durations, 512-sample waveforms and preservation of the active manifest on a failed second input. The temporary files were removed.
- The environment denied npm run dev on 127.0.0.1 port 5173 with EPERM. Compare the same song in an HTTP preview when loopback is available. Confirm the timer advances and check seeking, system volume, product face clipping, cart focus and the animation endpoint on narrow and ultrawide screens. Keep the direct local file option.

## Relative volume wheels · 23 December 2026

Both the Listen and product front wheels use bindDial in main.js. A pointer press captures the starting volume and Y coordinate. Every two CSS pixels up or down changes volume by one point. At either extreme the origin resets for immediate reversal. The ranges remain available for keyboard and accessibility input. The new automated test covers both wheels, clicks, horizontal motion, returning to the origin, limits, cancellation and capture loss. Physical touch and trackpad drags remain unverified.

## Pocket, cutaway and playable photographs · 23 December 2026

- The latest homepage order is hero, Get this for your pocket, Inside the L–01, About and Listen. The Pocket link and pocket.html redirect remain. A source snapshot from before the cutaway is in docs/archive/cutaway. See U37–U39 and DESIGN.md for the reasoning and assumptions.
- The #inside section uses assets/cutaway.svg and the existing front.webp crop. The SVG viewBox spans 540 × 820 units. The background fits the same bounds at x 238–778 and y 85–905 on the 1000-unit product square. A native range in index.html and shop.js adjusts --split on #scanner. Zero reveals the internals and 100 shows the front. No new scroll interception or dependencies.
- Each clock scene maps to the corresponding entry in the loaded Mixtape. The three private songs are Gone, Gone, Gone at 07:12, American Pie at 13:40 and Last Kiss at 23:08. The portable build picks up the three original demo recordings automatically. The record button shares the existing audio element. Selection of a time only updates the label and photo. Playback requires an explicit action. The proposal has not yet received design feedback.
- Automated checks passed 30 of 30, including the new cutaway, scene queuing, reduced motion and local tape checks. The static build matched source and assets. The distribution has the three original MP3s and an empty override only. SVG XML and local references validated.
- Desktop Safari opened the local file. Checked section order, dragged the divider and tested both presets. Verified record playback advanced, the clock changed scenes without changing the track, the afternoon record switched to American Pie and the same button paused it. The revised 48% split showed the complete display and the copper cable. Left the preview on the cutaway with audio stopped. Mobile touch, narrow layout and the new section in dark mode still need visual review.

## Hardware section review · 23 December 2026

Aryan rejected the X-ray visual and requested suggestions. See U40 and the three pending alternatives at the end of DESIGN.md. The cassette insert is a recommendation only. Keep the section between Pocket and About, the requested specifications and the one shared player. The homepage and build are unchanged during this review. Only project notes were updated.

## Current comparison build · 23 December 2026

The X-ray section was replaced after U40 and U41. Open compare.html in the project root for the three choices and the personal Mixtape. The homepage at index.html#inside contains the folding guide. Earlier source is archived in docs/archive/xray. Keep the active variant as Manual pending feedback. DESIGN.md records the hardware assumptions, asset map and interactions.

- index.html, style.css and shop.js contain the sheet, folding and play-count logic. On desktop the fold opens once past the 72% viewport threshold. Its layout space stays reserved. The illustration, grain and two-sided cover are local. At 760px and below it becomes a vertical sheet. Reduced motion skips automatic folding.
- The comparison links use #manual, #details and #charge. Each choice reloads an iframe pointing to index.html with the study query and #inside. studies.js leaves the normal homepage alone and loads studies.css only for reviews. tools/server.mjs and tools/build.mjs include the review paths. The frame does not need access to the parent DOM. Browser storage can differ in file-mode frames. Each switch resets the frame’s audio and scroll. Song selection inside the estimate preserves playback.
- All 33 Node tests passed. Covered section order, folding, estimate math, independent playback, three preview modes and three- and four-digit counts. npm run build completed with matching assets and source files. Only the three demo recordings are in dist.
- Desktop Safari checks covered the jacket, open spread, track selections, all three navigation choices, hardware buttons and the 390px width toggle. Checked the corrected close-up crop in the fresh portable build. Safari retained some older local styles in the embedded view, so the revised assets have versioned URLs. Physical mobile touch, real hardware and battery performance remain untested. All hardware features are concept specifications.

## Current homepage · 23 December 2026 · U42

- Replaces the manual-only homepage described above. In index.html, #inside holds #connections and #manual between Pocket and About. The root stylesheets style.css and studies.css load together. shop.js now handles connection selection, folding and the working Mixtape screen and keys. They share the main player. The 36-hour estimate stays in Charge. See DESIGN.md for component references and assumptions.
- studies.js isolates the requested study in compare.html and supplies the One charge calculator. The previous studies are archived as text in docs/archive/three-studies. Keep the versioned static URLs in sync when editing styles or scripts for local Safari.
- Node checks passed 34/34 including the combined layout and simulated controls. The static build succeeded. Desktop Safari opened the local homepage at #inside, showed Listen first and unfolded the three-panel guide on scroll. Selecting American Pie changed the main duration to 8:37. The illustrated pause button stopped the shared playback at 0:03. Left paused. Physical phone touch, real hardware and battery life remain untested. No deployment.

## Clock scenes · 23 December 2026 · U43

- index.html adds a decorative light layer and nine stickers to About. shop.js mirrors the selected button time on #about and changes the cart contrast at night. style.css handles placement, transitions, reduced motion and each theme. The scroll stops, song queue and photographs are unchanged. tools/server.mjs now serves PNG assets. See docs/photography.md for the source sheet and prompt.
- The local HTTP preview showed the three scenes at 1280 × 720 and a simulated 390 × 844. Checked light and dark palettes, direct selection, record labels, and the final night cart treatment. Native Safari timed out. Direct file access was unavailable in the in-app browser. Physical phone touch remains unverified.
- All 35 Node tests passed, including simulated scrolling, cart contrast reset, audio preservation and reduced motion. Static build completed and asset, index, CSS and shop script comparisons matched. Only the three demo MP3s are in dist. No deployment.

## Latest changes · 23 December 2026 · U44–45

- Morning colours and crossiont.png in style.css supersede the yellow toast treatment. main.js handles horizontal wheel gestures over the deck with a 32 pixel threshold and 150 ms momentum gap. GET IT RN below the device uses the existing add and cart flight in shop.js.
- Local tape and clock order now Your Fav, Gone, Gone, Gone, American Pie. tools/mixtape.mjs converts your fav.m4a to your-fav.mp3 and generates the waveform. No artist tag. The original Last Kiss files remain untouched and are absent from the active playlist and server allowlist. Distribution still uses the original demo tape.
- iPhone Safari lacks navigator.vibrate. Skipped optional feedback. No site copy. Source https://web-platform-dx.github.io/web-features-explorer/features/vibration/
- Ran the tape importer and static build. Aryan requested skipping tests for this revision. Browser, hardware gestures and playback remain unverified for this change.
U46 · 23 December 2026. Replaced morning peach with sage and ivory in style.css and updated the stylesheet URL in index.html. Afternoon and night remain unchanged. Rebuilt locally without tests or visual review.
U47 · 23 December 2026. Added a CSS contour on .croissant::before in style.css, bumped the stylesheet URL to day5 and kept assets/crossiont.png intact. No tests or visual review.
U48 · 23 December 2026. Desktop Listen in style.css reserves the footer height and centres the grid with equal vertical padding. index.html uses day6. Build only, no test or browser pass.

## Vercel static hosting · 23 December 2026

- Added `vercel.json` to run `npm run build` and serve `dist`. The site remains static; no application code was changed. The private local Mixtape files and generated playlist are excluded from Git.
- Initialized the Git repository and pushed all tracked source to `https://github.com/Aryan-doms/Lition` on `main` (initial commit `07b095628dfed3dad3fb6d01305e44281626beba`). The working tree is clean and the branch tracks `origin/main`.
- `npm run build` completed and wrote `dist`. `npm test` has one failing existing guide-layout assertion in `tools/site.test.mjs:782`; the remaining tests passed. No code was changed to address this unrelated assertion.
- The Vercel project has not yet been created or connected. No Vercel MCP tools were exposed in this session, and the dashboard opened signed out. Computer Use could not be enabled while this chat was unattended. To finish, enable it with `/computer on`, sign into GitHub/Vercel and grant Vercel access to `Aryan-doms/Lition`.

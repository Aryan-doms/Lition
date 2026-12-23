# Lition design record

## What Aryan chose

The hero layout and shuffle stay. Look straight out of the train window at the mountains. Stand the player vertically on its bottom edge facing the viewer. Keep the ledge level and the hardware centered. Leave the wired earphones out of this shot. Keep the visual treatment minimal and warm, with clear colors and a little stylization. The product should be recognizable wherever it appears. The small screen in Listen contains the selectable songs and physical keys operate the music.

## Current interpretation

Show how a player fits daily life. Follow the window scene with the pocket collection, a cutaway of the same player, then three everyday scenes with a playable record on each photo. The next section lets the visitor listen. Leave captions, scroll prompts, decorative dots and navigation arrows out. The half-circle theme switch scrolls away with the home or product navigation. Only the seven cart bars stay fixed. They respond to playback and respect reduced motion. The bars always open the cart. Their accessible name includes the cart count. Keep the finish and key proportions unchanged.

| Element | Direction |
| --- | --- |
| Hero | One mountain panorama across all sizes, original six rolling letters, bottom-aligned LITION wordmark |
| Pocket | Seven square covers, a serif title and a compact purchase strip beneath the selection |
| About | Three tilted time buttons beside one square photograph. Breakfast, a record shop and bedtime |
| Listen | A track sleeve beside an operable L-01 on the same paper. Stack the two on small screens |
| L-01 | Matte silver plate, charcoal chassis, dark inset display, volume wheel on right, printed Lition and L-01 |
| Controls | Graphite previous and next keys, orange center key, an amber selection bar and track clock. Recessed keys and shadows belong to the hardware |
| Type | Custom SVG lettering, Helvetica Neue with system fallbacks, a Times serif lead and monospaced text inside the device |
| Palette | Ink #10100f on paper #f5f3ea, ivory #f4efe4 on charcoal #191816 in dark mode, signal orange #ff5a1c, amber #ffb34d |

## Editorial changes · 23 December 2026

- [Details, Editorial collection](https://www.details.so/inspo/category/editorial) informed the choice to keep a single uninterrupted photograph with the navigation in the open sky. The masthead is the only oversized type in the first viewport.
- [MaxiBestOf, Erwin Olaf Magazine](https://maxibestof.one/websites/82500-erwin-olaf-magazine) pairs serif and grotesk type. The serif Pocket heading leads into sans-serif times and the track title.
- [MaxiBestOf, music and sound](https://maxibestof.one/websites/music-sound) informed the division between publication typography and functional player readouts. Track title, source and position use plain text outside the device. Keep the amber display and physical buttons on the device itself.
- The editorial references guide the layout. No external fonts, assets or component libraries were added.

## Get this for your pocket · homepage

[Wensity Cover Flow](https://ui.wensity.com/components/cover-flow) inspired the way neighboring covers swing around the selected one. The section in index.html uses original CSS, native buttons and seven objects. The original player sits between wired earbuds and a translucent No. 28 mountain charm. The other objects are a knit sleeve, a train sticker, a record cat sticker and a cassette charm. The number 28 refers to the hero timer. The existing accessory artwork stays even as the brand broadens beyond travel.

The collection follows the rolling wordmark. The [Rabbit r1 page](https://www.rabbit.tech/rabbit-r1) pairs a prominent object or moving image with brief descriptions. Lition uses one centered object with its name, price and detail link. The paper background, serif heading, existing device finish and sticker art remain Lition’s own. The bag and plus mark is an actionable control. The alternate two-listener idea remains unselected.

Keyboard control is scoped to the collection to avoid changing objects when seeking, adjusting volume or editing a query. Swipes and mouse drags move the covers with the pointer. Reduced motion snaps directly to the selected cover. The original prototype is preserved in docs/archive/pocket-study/pocket.html.txt.

## Shopping and editorial direction · 23 December 2026

- [Wensity](https://ui.wensity.com/components/cover-flow) couples the selected cover to a small controller. The controller here pairs a detail link with a price and bag action. The image compresses into the same seven bars used for music status. The count is plain type, with no status dot.
- [Details editorial collection](https://www.details.so/inspo/category/editorial) lists NRG’s pinned scroll and Daylight’s stacked scroll. [Osmo](https://www.osmo.supply/collection) includes scaling sticky media and queued reveals. The About sequence centers the active time in a stack and swaps three prints with native scroll. The [Smooothy](https://smooothy.federic.ooo/) parallax studies informed the offset of the outgoing print. No external animation package is needed.
- [Rabbit r1](https://www.rabbit.tech/rabbit-r1) informed the product focus. A front elevation sits above oversized type. The orange key, two graphite keys and side dial operate the same audio as the miniature player. Alternate views show the scale in hand and a close crop of the buttons.
- The paper and ink palette continues from the opening wordmark to the footer. The old grey and brown section fills were removed. Images, orange play controls and the dark LCD provide contrast.
- Prices in shop.js are design assumptions. Aryan has not confirmed pricing. The item photos and price strip are a local demonstration.

## Time, color and spacing · 23 December 2026

One warm base connects the objects, everyday photos and listening device. Too much identical empty space makes section boundaries hard to find. Use one shared gap at each join. The sequence moves from small covers to large numbers and a full square image, then a title and a device. Preserve the orange key, amber display and original photo colors across themes. Light is the default. One base per theme is a design recommendation, open for feedback.

The current time is upright with full contrast. Its neighbors recede in opposite directions and stay selectable. On portrait screens the image moves below the wheel. Each time has a native snap stop at the middle of its scroll range. The wheel stays visible through the longer scroll distance. The surrounding section gaps keep their existing size. A fast trackpad gesture has a short limit to stop it crossing multiple photos. The time buttons and navigation links remain direct. No captions or duplicate labels. The half circle changes the palette independently of the photo.

Search uses the device display for Audius results and leaves the waveform on the page. One click starts the chosen recording in the same player. Keep the title and waveform unobstructed.

Unconfirmed idea for Pocket only. Let the existing sticker peek from behind a selected cover and tuck back when the selection changes. No decorative objects were added.

## Reference trail

- [Severn](https://www.behance.net/gallery/258444449/Severn/modules/1511524749) informed the independent reel movement. The final resting position and lettering are specific to Lition.
- [Osmo collection](https://www.osmo.supply/collection) listed a Howler.js audio player. The public thumbnail could not be opened. Lition uses original markup, styling, and a single native audio element. No paid code was copied.
- [Details](https://www.details.so/inspo), [Smooothy](https://smooothy.federic.ooo/) and [MaxiBestOf](https://maxibestof.one/websites/music-sound) were reviewed as discovery resources. No carousel or UI dependency was added.
- For approved constraints and issues to avoid, see [MISTAKES.md](MISTAKES.md). The current photo masters and full prompt history are in [docs/photography.md](docs/photography.md).

The volume wheels use relative vertical drag. Pressing the wheel leaves the level unchanged. Drag up to raise it or down to lower it.

## Inside the L–01 and playable scenes · 23 December 2026

The [Osmo collection](https://www.osmo.supply/collection) lists a Before/After Split Slider. Here a native range reveals two aligned views of one player. The front photo stays unchanged. The hand-drawn SVG uses the front view’s proportions, graphite circuit traces and a copper flex cable that echoes the play key. A 48% exterior split keeps the entire timer legible. The six labels stay visible while the divider moves. Below 801 CSS pixels they become a two-column list under the device.

The 128 GB capacity, expansion slot, touchscreen, top audio jack, bottom USB-C port, Bluetooth with LDAC and roughly 36 hours of playback describe the concept. The 3.5 mm size matches the existing wired earphones. microSD is an interpretation of the card request. Internal placement and battery construction are illustrative.

Keep the [Details editorial](https://www.details.so/inspo/category/editorial) stacked-scroll treatment. Borrow the idea of pairing a cover with its controls from [Wensity Cover Flow](https://ui.wensity.com/components/cover-flow). Treat the square print as a record sleeve. A vinyl control straddles its lower left edge, with the track and artist around the grooves. The label turns only while that scene’s song plays. This is a design proposal in response to the empty space, pending Aryan’s feedback.

## Alternatives to the cutaway · 23 December 2026

U40 supersedes the X-ray treatment. The section is still installed for comparison. The following proposals have not been approved.

1. Cassette insert. A warm, creased three-panel leaflet opens once on entry. A closely cropped screen and memory card illustrate the library, a cable and the top edge show the wired and wireless choices, and a base view pairs the battery estimate with USB-C. Use a flat layout on narrow screens or with reduced motion. See [Wensity Paper Fold](https://ui.wensity.com/components/paper-fold-animation), [Wensity book](https://ui.wensity.com/components/dimensional-book-cover) and [MaxiBestOf’s music collection](https://maxibestof.one/websites/music-sound).
2. Edge to edge. One oversized hardware close-up, three selectable actions for loading, listening and charging. Each selection changes the crop and demonstrates the action. Avoid a second horizontal collection or pinned scroll. See [Details editorial](https://www.details.so/inspo/category/editorial), [Smooothy](https://smooothy.federic.ooo/examples), [Osmo Glass Lens Zoom](https://www.osmo.supply/collection), [rabbit r1](https://www.rabbit.tech/rabbit-r1) and [Teenage Engineering TP–7](https://teenage.engineering/products/tp-7).
3. One charge. Use the loaded Mixtape durations to express 36 hours in complete plays. This direction prioritizes one feature and keeps the others in a short printed spec line. See [Rare UI Step Player](https://www.rareui.com/components/stepplayer) and [Daylight](https://daylightcomputer.com/). Never interrupt the listening queue to demonstrate capacity.

Additional discovery via [mkdir](https://mkdir.directory/). The Best Designs on X websites page did not load. No external assets or component code imported.

## Three local studies · 23 December 2026

The manual is the working direction. The #inside anchor stays in place between the pocket carousel and clock. Its orange cover opens once as the guide enters view. Fold and Unfold let a reader repeat it. The three-panel sheet uses black line drawings, orange spot ink, halftone shadows, paper grain and the same three front keys and side wheel as the player. On phones the paper runs vertically. Reduced motion removes rotation transitions. The printed surface stays light in both themes.

The battery panel divides 129,600 seconds by the selected recording length and rounds down. The estimate assumes continuous playback at the proposed 36-hour rating. It uses the three songs loaded by main.js, including demo substitutions. Neither calculator changes the audio queue.

[Compare](compare.html) loads the same home page in an independent preview, with the hardware section selected. [Close-ups](compare.html#details) reuses front.webp with a CSS model of the edges, microSD card and cables. [One charge](compare.html#charge) expands the estimate into a typographic poster. The orange reels move after a song selection. The comparison controls only appear in the review page. The switcher also supports a 390px frame on desktop. Original vector drawings are assets/guide-player.svg, assets/guide-audio.svg and assets/grain.svg. No new photography or generated bitmap assets.

## Homepage pairing · 23 December 2026 · U42

This decision supersedes the single-study homepage above. Pocket leads to the connection close-ups, the printed listening guide and then the everyday clock. The two hardware sections scroll normally. The cover peeks into view after the close-up, and the next photo follows the open sheet. Keep the photo finish unchanged.

Load shows the microSD slot alongside 128 GB of internal storage. Listen opens first with the headphone plug at the top. Charge pairs USB-C at the base with an estimated 36 hours. The guide covers Sound, Li-OS and By feel. Its centre screen and right-hand keys demonstrate the same queue as the working player. One charge remains in the comparison page.

Proposed concept hardware includes Snapdragon 680 for Li-OS and a Cirrus Logic CS43198 DAC for wired audio. Both parts appear in the [FiiO JM21](https://www.fiio.com/JM21_parameters) and [FiiO M21](https://www.fiio.com/m21_parameters). See also the [Cirrus Logic DAC](https://www.cirrus.com/products/cs43198). LDAC, AAC and SBC refer to Bluetooth playback. The codecs, satin aluminium enclosure and battery estimate are design assumptions. No physical Lition hardware has been tested.

## The changing light in About · 23 December 2026 · U43

Keep the three original photos and the rolling clock. The selected time sets the local light, clock ink and a trio of illustrated die-cut stickers. The first sits above the clock, the second meets the left edge of the photo, and the third sits below the clock. On phones the two smaller objects move to the right of the photograph. These placements are a trial.

- 07:12 pairs butter yellow with a sun, egg on toast and a coffee cup.
- 13:40 pairs sky blue with a swallow, cassette and lemon soda.
- 23:08 pairs deep navy with a moon, headphone cat and open book.

The whole section fades into the surrounding page at both ends. Dark mode uses muted amber and petrol for the first two stops. Scene selection follows scrolling or a time button and never changes the stored theme. Keep the decals clear of digits, the player and the vinyl button. They accept no clicks.

## U44–45 · 23 December 2026

Dawn now uses peach and cream with a muted rose dark variant. The supplied croissant occupies the previous toast position. GET IT RN borrows the raised orange transport key finish, adding the L–01 regardless of the selected Pocket accessory. Each horizontal trackpad gesture moves one cover. Vertical scrolling remains native.
U46 · 23 December 2026. Morning uses pale sage with ivory window light and pine ink. Dark mode uses a deep green base. Retain the croissant and other stickers.
U47 · 23 December 2026. The croissant uses a responsive ivory contour under the same shadow as the other stickers.
U48 · Desktop Listen centres both rows in the viewport space above the footer. Keep track details aligned with the device and retain the stacked phone layout.

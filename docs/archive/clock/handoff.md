# Lition handoff · 23 December 2026 · cart and product views

Local demo in /Users/aryan/listen. Start with [README](../README.md), [rules](../RULES.md), [design](../DESIGN.md) and [feedback](../MISTAKES.md). Previous state and homepage markup are in docs/archive/collection. Keep work local. No checkout, payment or deployment.

## What changed

1. The seven items below the wordmark now drive a compact purchase strip. Select a cover, follow its details link or use the bag icon. The image compresses and flies to the fixed header bars. Reduced motion updates the count without the flight.
2. The bars are the cart button at all times. They animate with the native audio state, never toggle playback, and display total units. The drawer supports adding, reducing or removing a line. Prices are sample Indian rupee values in shop.js. Only item IDs and quantities are stored under lition.cart.v1, with a session fallback if storage is blocked. The origin may differ between file and HTTP.
3. Open [product.html](../product.html) for the L–01, or follow an item on the homepage. Product detail uses #product- plus the selected item ID in index.html to avoid unloading the active audio. The L–01 has Front, In hand and Up close views. The three face buttons and ridged wheel are usable on Front. The seven small images link to all seven details.
4. About replaces the former split text and kitchen image with a sticky clock and three prints for morning, afternoon and night. The time buttons also work with reduced motion. Kept the hero composition and bottom wordmark. The page uses cream paper with ink type through Listen and the footer.
5. The three device tabs are now Mixtape, Files and Search. Search offers Apple and Audius. No video links. Read the behavior below before changing provider logic.

## Source map

| Path | Purpose |
| --- | --- |
| index.html | Homepage and product markup, cart and preview dialogs, sound icon and physical controls |
| style.css | Hero, paper palette, three prints, cover transforms, drawer, product image crop and button positions |
| main.js | Slot intro, hero alignment, native player and queues, search, preview dialog, selection and gestures |
| shop.js | Product IDs and sample prices in cover order, cart persistence, image flight, product routes and daily sequence. Loaded after main.js |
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

Window Seat, After Hours and Soft Focus are local MP3s of 48, 56 and 60 seconds. Adjust initial HTML, metadata and envelopes together if they change. Files uses object URLs until reload. Audius can play available full streams via tracks/{id}/stream. Select Audius in Search with a blank query to see trending tracks. Requests start after user interaction. New searches cancel outstanding work. Choosing an actual song changes the queue. Clicking a selected row pauses or resumes it.

Apple is the default in Search. A submitted query requests song metadata through the [iTunes Search API](https://performance-partners.apple.com/search-api) with the IN storefront. There is a callback fallback for cross-origin fetch errors. Only Apple Music album addresses are used for the [embeddable player](https://artists.apple.com/support/1117-apple-music-marketing-tools). Selecting a match pauses local audio and opens the Apple player on the site. Press play inside Apple’s frame for a preview. Closing it removes the frame. The native queue is preserved and stays paused. The meter and physical controls reflect native playback only. No raw Apple preview files are downloaded, cached or mixed into the device queue. Availability and duration depend on Apple and the listener’s account. No credentials or API keys are included.

## Verification and remaining review

21 automated tests passed, including the native audio controls, inventory of assets and links, 12 simulated hero crops, the intro, reduced motion, keyboard scope, swipes, cart math, local storage, flight keyframes, all product routes, alternate views, scroll states, search cancellation and mock provider responses. npm run build passed and output files matched the source tree. The new source images were inspected directly.

The execution sandbox denied binding the dev server to 127.0.0.1:5173 with EPERM. No local preview tab was available and direct file URLs were previously blocked. A direct itunes.apple.com check failed DNS resolution. The test doubles cannot validate rendered CSS, an audible stream or an Apple frame. The following checks remain for a browser with access to this project.

1. Inspect the first viewport, fixed icon contrast, cover crops and flight endpoint on narrow, landscape and ultrawide screens. Check reduced motion and keyboard focus in the drawer.
2. Review the clock and picture transitions. Check product face clipping and tap positions, then return using browser Back. Test changing tracks while shopping.
3. Search Apple for a known song, play a preview, close it, switch to Audius and check streaming and volume. Check local file launch and HTTP separately. Some browsers reserve volume for system controls.

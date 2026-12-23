# Lition

A local design concept for a pocket music player. It opens with six rolling letters, the L-01 standing upright at a train window, and a wordmark across the bottom. The “Get this for your pocket” collection leads into three close-ups and a folding L–01 listening guide. About pairs three everyday photographs with playable records. Listen has a working miniature L-01. The product views and cart share the page with the music queue.

## Open locally

Double-click **index.html** in this folder. Keep **assets**, **style.css**, **studies.css**, **studies.js**, **main.js**, **shop.js**, and **local-mixtape** beside it. The fonts are system fonts, and the images and three original tracks are local. Audius searches require an internet connection. No installation, credentials or network connection are needed to open the page.

For an optional HTTP preview, run these commands in a terminal with Node.js installed.

```sh
cd /Users/aryan/listen
npm run dev
```

Open [127.0.0.1 on port 5173](http://127.0.0.1:5173/). Stop the server with Ctrl+C. To use another port, run `PORT=4173 npm run dev`. The server binds to loopback only. A sandbox that prohibits listening on a port will return EPERM.

## Try it

- Click the wave logo at the top to replay the opening sequence. Escape, Tab or scrolling ends it early.
- The half circle scrolls with the homepage or product navigation and switches between light and dark across the site. The browser remembers the last choice when local storage is available.
- The seven bars in the upper right open the cart. They animate when Lition audio plays. A number beside them shows the quantity in the cart. The orange key in the hero controls playback.
- Choose Pocket to swipe, drag or scroll sideways on a trackpad. The centre object sets the photo, price, detail link and add button. With a cover focused use Left, Right, Home or End. The old [pocket.html](pocket.html) link still works.
- Choose **L–01** or open [product.html](product.html) for the product page. Test the front keys and wheel. Switch to In hand or Up close, then choose another item from the image strip. Prices are editable demo amounts in INR. The local cart has no checkout or payments.
- In the [close-ups](index.html#inside), select Load for microSD, Listen for the 3.5 mm jack and Charge for USB-C.
- The [listening guide](index.html#manual) opens once as you approach it on desktop. Use Fold and Unfold to replay it. Phones show a vertical insert. Tap a title on the Li-OS screen to play a Mixtape track, then use the illustrated keys to control the same player.
- Open [compare.html](compare.html) to switch between Manual, Close-ups and One charge in the same homepage position. Phone width shows a 390px viewport on desktop. Each switch reloads the preview, so any music running inside the preview stops. The homepage pairs Close-ups with Manual. The song count estimate stays in One charge. Keep studies.js and studies.css next to the other site files.
- Scroll through About or select a time to change the light, stickers and photo together. Each time has a scroll stop. The Listen link goes directly to the player. Up, Down, Home and End work with the time buttons focused. Reduced motion removes the pinned scroll and record rotation. Click the vinyl to play or pause the matching Mixtape song. Changing the scene alone never switches the audio.
- Under Listen, select a local Mixtape track or use Files to pick your own audio for this session. The device buttons operate the active queue. The waveform is seekable. GET IT RN under the player adds the L–01 to the cart.
- Search uses Audius. Type a song or artist and press Go. Empty searches show trending tracks. Select a result once to play it through the device. The same keys, waveform and volume control work across sources. Available recordings may include covers and remixes.
- With reduced motion enabled in your OS, the page opens directly on the finished composition.

## Local Mixtape

The current personal tape runs Your Fav, Gone, Gone, Gone and American Pie. The first source is local-mixtape/your fav.m4a. Run `npm run mixtape` to rebuild with FFmpeg and FFprobe. Only missing second or third recordings need yt-dlp and a network connection. To import another local tape pass three paths in order after `npm run mixtape --`.

The importer converts to MP3, measures each track, computes waveform data and writes local-mixtape/playlist.js after decoding the full set. Reload index.html after success. The distribution build keeps the original music. The local recordings and tool environment stay outside dist.

## Check and build

Node 22.11.0 was used for the development scripts. They have no package dependencies.

| Command | Result |
| --- | --- |
| `npm test` | Run the offline tests for links, animation lifecycle, player events, and key placement |
| `npm run build` | Copy the static website and its assets into dist |
| `npm run preview` | Serve dist on the same loopback address after stopping the dev server |
| `node tools/score.mjs` | Optional. Re-render the music and matching waveforms using FFmpeg with libmp3lame. Overwrites the three MP3s and waves.js |

Vercel builds the static site with `npm run build` and serves **dist**. The project is connected to the GitHub `main` branch, so pushes deploy automatically. Open the live [Lition site](https://lition.vercel.app/).

## Continue with another model

Start with [AGENTS.md](AGENTS.md). The [handoff](docs/handoff.md) covers decisions, code locations, limitations and a browser checklist. The [photography notes](docs/photography.md) include the complete image prompt history and compression settings. [RULES.md](RULES.md), [DESIGN.md](DESIGN.md) and [MISTAKES.md](MISTAKES.md) preserve decisions and corrections.

# Lition

A pocket music player concept.

Live site: https://lition.vercel.app/

Build locally with `npm run build`, then open `dist/index.html`.

Replace the shared Mixtape with three local audio files, in playback order:

```sh
npm run mixtape -- "/path/to/track-one.mp3" "/path/to/track-two.mp3" "/path/to/track-three.mp3"
```

The importer writes the three tracks and generated playlist to `assets/mixtape/`. Reload `index.html` to check them locally. Add those files to Git only if you have permission to redistribute the recordings.

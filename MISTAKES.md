# Lition feedback and mistakes

Keep each new correction here as a dated entry with its source, affected area, and a concrete check for future work. Supersede an older choice explicitly if Aryan changes direction.

## Feedback from Aryan · 23 December 2026

| ID | Area | What to avoid | What to preserve or check |
| --- | --- | --- | --- |
| U01 | Hero | Changing the opening layout while reworking imagery | Aryan liked the hero. Preserve the shuffle, wide single photograph and bottom wordmark. |
| U02 | Device | The product itself looked artificially generated | Make the same player recognizable from its silvery face, recessed screen, side dial and real key proportions. Compare each image and working model before shipping. |
| U03 | Lighting | The original lighting looked artificial | Use soft window light and a warm setting. Avoid staged bands of sunlight and theatrical highlights. |
| U04 | Composition | The revised desk still looked generated | Leave the tabletop setup behind. Aryan chose a quiet train seat beside a window over street and flash directions. |
| U05 | Consistency | Letting the product drift between shots | Source every responsive crop from the same image and keep the model, label, controls and earphones consistent across the story. |
| U06 | Tone | Faded color and excessive realism | Keep a warm minimal composition, strong colors and slight stylization. No washed-out film treatment. |
| U07 | Player | Leaving the music list outside the device or implying controls that do nothing | The little screen must contain selectable music. Test each physical control and keep access free of sign-in or key setup. |

## Implementation observations · 23 December 2026

These are findings from the files, separate from Aryan’s opinions.

| ID | Observation | Prevention |
| --- | --- | --- |
| O01 | Two original image prompt entries contained placeholder values. | Restore them from the generation calls. Check the saved file for missing prompt text after every update. |
| O02 | The original screen read 02:14, longer than any of the three pieces. | Use a credible elapsed time and drive the interactive timer from the audio element. |
| O03 | The original player used a fixed total of three tracks. | Derive the total and wrap point from the playing queue. Keep search results separate until the listener chooses one. |
| O04 | Three independent hero images needed different device coordinates. | Use object-fit on a single master and map the physical keys from source pixels. |

## Later feedback and changes · 23 December 2026

| ID | Source | Decision | Follow-up check |
| --- | --- | --- | --- |
| U08 | Aryan | Refined U04 to the train window ledge with a mountain view. Earphones may be removed. | Frame the mountain ridge and player together. Keep the seat as context. No cable in the hero. |
| O05 | Implementation | A search test assumed its simulated DOM already contained the initial track title. | Initialize the test value from the actual HTML and verify that searching leaves it unchanged. |
| O06 | Implementation | The copy-only build retained four unused desk-era WebPs when the hero changed. | Compare assets and dist/assets after removing or renaming artwork. Archive the retired images outside dist. |

## Front window and editorial cleanup · 23 December 2026

| ID | Source | Correction | Check on each pass |
| --- | --- | --- | --- |
| U09 | Aryan | The last shot looked across the sill and showed the L-01 lying flat. | Face the window directly. Keep the sill level, stand the player on its bottom edge like a phone and show the keys straight on. |
| U10 | Aryan | The red or orange dots, including the one beside Home, felt generic. | Omit decorative dots from the whole site, including navigation, About and Listen. The real play key can stay orange. |
| U11 | Aryan | Remove the entire L–01 Portable Music Player caption. | Do not replace it with another model badge, small product label or divider. The printed model designation belongs on the hardware. |
| U12 | Aryan | Remove the arrows and the scroll-down prompt. | Check the hero, inline links, search form and footer. Playback symbols still operate the device. |
| U13 | Aryan | Use the supplied editorial references in the page itself. | Review type, whitespace and hierarchy beyond just the photography. Connect the reference to a specific choice in DESIGN.md. |
| O07 | Implementation | The earlier About copy invented a personal history for the product. | Ground the copy in the visible device. Use its wider middle key to explain why it works by touch. |
| O08 | Implementation | The old entrance targeted a caption that no longer exists. Removing its markup alone could stop player setup. | Remove obsolete animation targets and check the intro, replay and audio controls together. |

## Everyday listening · 23 December 2026

| ID | Source | Correction | Check on each pass |
| --- | --- | --- | --- |
| U14 | Aryan | The animation beside Play music was worth keeping. | Restore the seven bars and animate only during playback. Keep decorative dots out. |
| U15 | Aryan | Audius alone missed familiar pop releases. | Superseded by U20. Surface trending tracks within Audius. |
| U16 | Aryan | The current finish works. | Keep the player texture intact. Do not add shiny metal effects or claim magnetic compatibility. |
| U17 | Aryan | Too much emphasis on rail travel. | Mix everyday situations across the page. Keep the window hero and show a different daily activity in About. |
| U18 | Aryan | Keep the train sticker and mountain accessory. | The change in positioning does not remove these two designs. |
| O09 | Implementation | An earlier regression test prohibited the functional meter along with decorative markers. | Check the meter separately and preserve exclusions for dots and prompts. |

## Integrated pocket collection · 23 December 2026

| ID | Source | Decision | Check on each pass |
| --- | --- | --- | --- |
| U19 | Aryan | Put the first concept, In my pocket, on the homepage. Look at Rabbit for inspiration. | Keep the seven covers directly after the hero and the Pocket anchor working. |
| U20 | Aryan | Retire the Pop tab, YouTube video and external watch link. Supersedes the earlier Pop implementation. | No external video or watch links. U25 updates the search options and keeps native playback for full streams. |
| U21 | Aryan | The navigation should show just the animated icon. | Keep the seven bars and no visible playback label. U23 changes the action to opening the cart. |
| O10 | Implementation | The prototype listened for keys on the whole document. | Keep carousel key handling inside the deck so player controls keep their native keys. |
| O11 | Implementation | A fresh search could show a selected track but restart it on click. | Compare the same Audius ID for the selection highlight and pause action. |

## Shopping and listening · 23 December 2026

| ID | Source | Correction | Check on each pass |
| --- | --- | --- | --- |
| U22 | Aryan | Cover Flow needs a compact control below it, like the reference mini player. | The image, name, price, detail destination and add action all follow the selection. |
| U23 | Aryan | The music icon itself opens the cart. | Keep seven bars, animation while playing and a quantity indicator. Adding an item compresses its image and sends it to the bars. Opening the cart never toggles audio. |
| U24 | Aryan | The two-column About layout felt basic and the background colors divided the page. | Use one continuous paper surface. Check the three time-of-day prints and direct navigation in reduced motion. |
| U25 | Aryan | Search should find original releases, including short iTunes previews. | Default to Apple lookup, use the official Apple player and retain Audius for full streams. No YouTube link or Pop tab. |
| U26 | Aryan | Give the product a dedicated page. | Check each item URL, added quantities, the L–01 views and the physical controls. |
| O12 | Implementation | The prior header control depended on play and pause state for its accessible action. | Keep its name tied to cart quantity and check that selecting a song never changes the action. |
| O13 | Implementation | A test expected the song name alone in a tooltip that also identifies its artist. | Verify the full tooltip when checking stale requests. |

## Time wheel and music · 23 December 2026

### Aryan’s feedback

| ID | Correction | Check on each pass |
| --- | --- | --- |
| U27 | Add a small dark mode switch. | Keep its target separate from the cart. Check contrast in both themes after leaving the hero. |
| U28 | Stack the times with a slight tilt and faded neighbors. Highlight the selected time. Remove the caption and Morning, Afternoon and Night labels. | Keep the photograph fully visible on the right on wide screens. Verify scrolling, direct selection and reduced motion. |
| U29 | The space between sections feels empty. Explain the color decision. | Review the joins between Pocket, About and Listen. Use a single gap and changes in composition. The exact palette is still open to feedback. |
| U30 | Apple search opened a grey popup instead of playing a song like Audius. | Keep results and previews on the page. Test the actual Apple controls, provide a direct listening option and distinguish original tracks from covers. The file-mode default supersedes U25 for that launch method. |

### Implementation findings

| ID | Observation | Guard against recurrence |
| --- | --- | --- |
| O14 | The About content shared one flexible row. The time crowded out the image. | Reserve one square column for the image and size the wheel from the same measurement. |
| O15 | Safari could retain the initial time and dark-on-dark cart controls after navigation when animation frames were delayed. | Update selection and header contrast on scroll and navigation. Apply direct choices immediately and check the active image and control colors. |
| O16 | Both Apple frame URLs showed a note without playback controls in local Safari. Metadata success and iframe load did not establish playback. | Test the control inside the frame. Keep Find on Audius available. Do not claim an Apple stream worked from a successful search. |
| O17 | The local Play key could start the suspended track while an Apple title was visible. | Keep native audio paused and direct Play to the preview while that result is displayed. Check next and previous within the Apple list. |

## Fast scroll and Mixtape · 23 December 2026

| ID | Source | Correction | Check on each pass |
| --- | --- | --- | --- |
| U31 | Aryan | A fast scroll skipped the entire timer. | Check a large flick in each direction, its momentum, the next intentional gesture, release at both ends, direct anchors and reduced motion. |
| U32 | Aryan | Replace Mixtape with the three requested Taylor Swift recordings in order, locally. | Confirm the recordings actually decode before changing visible titles. Verify durations, waveform and physical keys. |
| O18 | Implementation | The shell could not resolve the download or package hosts. | Check audio files and playlist contents separately from source lookup and mocked playback. Keep the existing tape until the full set is usable. |

## Navigation and one-click playback · 23 December 2026

| ID | Source | Correction | Check on each pass |
| --- | --- | --- | --- |
| U33 | Aryan | The floating dark mode control distracted from lower sections. | Put the switch inside each navigation. Only the cart stays fixed. Verify the saved theme on both routes. |
| U34 | Aryan | Remove Apple unless results play normally on one click. Supersedes the preview behavior in U25 and U30. | Verify Search uses the native player immediately. No provider dropdown, iframe, grey placeholder or extra Play step. |
| U35 | Aryan | Use the three newly supplied YouTube Music URLs for the local Mixtape. Supersedes the earlier U32 titles. | Preserve URL order and use metadata from the actual files. Verify decoding before changing the active playlist. |
| O19 | Implementation | yt-dlp is installed now. The shell still cannot resolve www.youtube.com. | Treat network and tool availability separately. Verify MP3s and the active playlist before reporting a successful replacement. |

Aryan asked about adding scattered objects. This is an open design question. No new decoration was requested or applied.

O20 · 23 December 2026 · Implementation. Renamed MP3 files no longer matched the playlist IDs. Check the actual paths and confirm playback advances for every local recording. Keep original downloads intact.

| U36 | Aryan | The first press on either volume dial must preserve volume. | Test tap, vertical drag from the current level and horizontal movement on both players. |

## Pocket, hardware and time · 23 December 2026

| ID | From | Feedback | Future check |
| --- | --- | --- | --- |
| U37 | Aryan | Replace “In my pocket” with “Get this for your pocket” or similar. | Keep Pocket as the short navigation link and check the full heading on the homepage and legacy route. |
| U38 | Aryan | The time section felt empty. Give it life. | Preserve the tilted times and full photos. Test the playable record experiment with each song. Keep captions and random decorations out. |
| U39 | Aryan | Show the specs in a cutaway after Pocket and before the time section. | Check the component positions, storage expansion, audio, touch and charging labels. Preserve the same exterior as the product page. |

### Implementation observations

The original split clipped a digit and the battery repeated part of the exterior logo. Review the starting split for legible text on both sides. The first SVG also inherited a dark stroke on all ribbon layers in Safari. Keep the shared path geometry separate from the stroke styling and inspect the rendered result.

## Hardware section feedback · 23 December 2026

| ID | From | Feedback | Future check |
| --- | --- | --- | --- |
| U40 | Aryan | The X-ray treatment does not feel right for Lition. Review the previous design references and suggest alternatives. | Keep the hardware brief and position from U39. Treat the circuit diagram and split slider as rejected. No replacement has been chosen. |

### Design observation

The current split reveals more artwork while the same six labels remain visible. The new direction should give the interaction a purpose and leave the visitor free to scroll into the clock.

## Design review · 23 December 2026

| ID | From | Request | Future check |
| --- | --- | --- | --- |
| U41 | Aryan | Build the proposed folded manual first. Provide the other strong directions separately for review. | Keep the review controls out of the regular homepage. The choice is still open. |

### Implementation observations

- Keep halftone shadows clear of the instruction rules. Check both ends of the headphone cable, including the fork.
- Changing preview width can leave an iframe at the previous scroll offset. Give each preview a fresh URL and align to #inside.
- Background Safari tabs can suspend animation frames. Keep the initial play count static, start and end subsequent rolls on the correct number, and offer a direct fold control. Check the build separately from cached local resources.

## Homepage selection · 23 December 2026

### User decision

| ID | Source | Feedback | Keep |
| --- | --- | --- | --- |
| U42 | Aryan | Combine Close-ups and Manual on the homepage. Show microSD, USB-C and 3.5 mm in the close-ups. Give the guide three topics covering sound, the Li-OS touchscreen and physical controls with materials. | Supersedes the open choice in U41. Keep the x-ray retired. |

### Implementation observations

- Keep the connection details in the close-ups. Repeating all three in the guide would lengthen the path to About.
- Check the illustrated playback keys against the actual player after changing the queue. A title selection now starts playback. The separate One charge calculator still leaves audio alone.

## Time section · 23 December 2026

| ID | Source | Request | Future check |
| --- | --- | --- | --- |
| U43 | Aryan | Give the whole screen a morning, daytime and night atmosphere with matching stickers or objects, including sun and breakfast ideas. | Keep this local to the clock section. The exact colours and stickers are awaiting review. |

### Implementation observations

- The fixed cart had a white halo on navy. Use cream ink with a dark shadow while the night scene passes behind it, restoring the usual ink on exit.
- The first desktop arrangement crowded the neighbouring times. Check sticker edges against all three times and preserve gaps above and below the numbers.

## Pocket and player · 23 December 2026

| ID | Source | Request | Future check |
| --- | --- | --- | --- |
| U44 | Aryan | Replace the yellow morning colour and toast. | Use the supplied crossiont.png. Peach is a trial. Preserve the afternoon and night. |
| U45 | Aryan | Sideways trackpad browsing, GET IT RN by the player and Your Fav first in place of Last Kiss. | Keep vertical scrolling available. No visible haptics promotion. |
| U46 | Aryan | Peach still missed the morning mood after yellow. | Leave both behind. Sage is a trial pending feedback. |
| U47 | Aryan | Give the croissant the same border as the other stickers. | Follow the silhouette with a warm ivory edge. |
| U48 | Aryan | The desktop player view sits too high. | Balance space above the device and below GET IT RN, accounting for the footer. |

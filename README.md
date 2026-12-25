# Prachi & Divyam

This portrait wedding invitation runs in a phone browser. All six cards, the sealed envelope, the fonts and the background song (`dist/assets/Aaj Sajeya Goldie Sohel 128 Kbps.mp3`) are included. The animations run in JavaScript and CSS. No video, external libraries, API keys or server are required.

## Deploy to Render

1. Extract the ZIP. Upload the **dist** folder, **render.yaml** and this README to the root of a GitHub repository. Keep the folder structure. A private repository keeps the source files out of public searches.
2. In the [Render Dashboard](https://dashboard.render.com/), select **New** and then **Static Site**. Connect the repository.
3. Choose the branch you uploaded, use a unique site name, and enter the settings below.
4. Select **Deploy Static Site**. Open the resulting link on a phone in portrait mode.

| Setting | Value |
| --- | --- |
| Root Directory | Leave empty |
| Build Command | `test -f dist/index.html` |
| Publish Directory | `dist` |

If you prefer to use [Render Blueprints](https://render.com/docs/blueprint-spec), create a Blueprint from the repository. The included `render.yaml` sets the same options.

The published invitation displays the original RSVP numbers to anyone who can open the site. Its search indexing preferences do not restrict access. Share the link with your intended guests.

## Preview and use

Open `dist/index.html` in a browser with the other files in place. Tap the P & D seal to open. The cards advance automatically with the music, and stop on the Locations page. Swipe up or down (or scroll / use the arrow keys) to move between pages manually and stop auto-advance. Scratch or tap the gold panels to reveal the wedding date and countdown (it also reveals automatically during autoplay). Press Escape to return to the sealed envelope.

The page respects the device's reduced motion preference. With that preference enabled, the envelope opens immediately and you can advance the cards at your own pace.

## Where to edit

- `dist/js/invitation.js` starts with the wedding date in India time, autoplay option, reading times, scroll speed, and music settings. Times are in seconds. The countdown targets 10 February 2027 at 7 PM IST.
- `dist/assets/1.webp` through `5.webp` are the original cards in order. `dist/assets/6.webp` is the background for the venue locations page after RSVP, with Google Maps links and copy-address buttons overlaid in `dist/index.html`. The date reveal is an animated interlude between cards 1 and 2. If you change the art, update the matching image description in `dist/index.html`.
- `dist/js/animation.js` draws the water, lights, petals, seal and scratch effect. Their coordinates match the original 756 × 1344 artwork.
- `dist/style.css` controls phone sizing, safe areas, type and the envelope folds.
- Cormorant Garamond is included under the SIL Open Font License in `dist/assets/FONT-LICENSE.txt`.

[Render static site instructions](https://render.com/docs/static-sites)


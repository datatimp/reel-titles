# Reel titles

A small browser tool for making title cards for Instagram Reels. Type a title (emoji welcome), style and place it, then export a transparent PNG to drop on the track above your footage.

**Live:** https://datatimp.github.io/reel-titles/

## What it does

- Live 9:16, 4:5, or square preview. Drag the text to move it, or nudge it with the arrow keys (Shift for bigger steps).
- Fonts from Google Fonts, or any font installed on your computer.
- Size, line height, tracking, wrapping, color, alignment, and opacity.
- Legibility options: outline, text shadow, and a rounded background pill.
- Instagram safe-zone and center guides, plus your own clip or still behind the title for placement. None of these are exported.
- Export a transparent PNG, or copy it to the clipboard.

Settings are remembered in your browser between visits.

## Running it

It's plain HTML, CSS, and JavaScript with no build step. Open `index.html` in a browser, or serve the folder with any static server.

## GitHub Pages

The site is served from the root of the `main` branch. In the repo's **Settings → Pages**, set **Source** to **Deploy from a branch**, then choose `main` and `/ (root)`. The empty `.nojekyll` file tells Pages to serve the files as is.

## License

[MIT](LICENSE)

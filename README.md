# the miserable experience of being a woman

A scrollytelling essay by Helen Cai about period pain, a tumor I named Greta, and medical misogyny.

Live site: (add your GitHub Pages link here)

## Running it

Open `index.html` in a browser. Nothing needs to be installed.

## Files

- `index.html` has the essay text and page structure
- `style.css` has the layout, type and animations
- `script.js` has the scroll interactions
- `scrollama.min.js` is the Scrollama library
- `fonts/` has Istok Web and IBM Plex Mono
- `images/` has the legend scribbles, the report, the ultrasounds and the texts/scans collage
- `images/body-scans/` has `body-scan-1.png` (the blank drawing) through `body-scan-30.png` (one per day in November)

## How it works

The scroll interactions use [Scrollama](https://github.com/russellsamora/scrollama), which tells the page when you scroll past certain points.

- The navy "part one" screen shrinks into an ellipse as you scroll.
- "just deal with it" sticks to the top while the November body scans get layered on one day at a time. Only the newest date shows.
- The imaging report shows up first, then the line about Greta.
- The texts and ultrasounds scroll over the paragraph about getting taken seriously.
- "My pain was left invisible..." fills in one word at a time.
- The title comes back at the end as a staircase and then snaps back together.

All text stays within a 900px column. Sizes follow a scale where each step is 1.333x the last, and body text is 24px on a laptop.

## Credits

- Scrollama by Russell Samora
- Istok Web and IBM Plex Mono from Google Fonts
- Designed in Figma
# the miserable experience of being a woman

A scrollytelling essay by Helen Cai about period pain, a tumor I named Greta, and medical misogyny. It also includes a month of my own pain tracking from November 2026.

Live site:(https://helcai.github.io/greta-scrollytelling/)

## Running it

Open `index.html` in a browser. Nothing needs to be installed, and everything (libraries and fonts included) is in this folder.

## Files

- `index.html` has the essay text and page structure
- `style.css` has the layout, type, colors, spacing and animations
- `script.js` has my pain log data and the scroll interactions
- `charts.js` draws the data visualizations with D3
- `d3.min.js` is the D3 library (v7)
- `scrollama.min.js` is the Scrollama library
- `pain-log.csv` is my original pain log, kept for reference
- `fonts/` has Istok Web and IBM Plex Mono
- `images/` has:
  - `body-scans/body-scan-1.png`, the body outline drawing
  - `report.png`, the imaging report
  - `ultrasound-5.png`, the ultrasound
  - `texts-scans-overlay-computer.png` and `texts-scans-overlay-phone.png`, the collage of texts, calendar invites and scans (the phone one is used on screens 760px wide or less)
  - `paper-texture.png`, the paper texture used on images and charts

## How it works

The scroll interactions use [Scrollama](https://github.com/russellsamora/scrollama), and the charts use [D3](https://d3js.org/).

- The navy "part one" screen turns into a soft glowing ellipse and fades away.
- "just deal with it" sticks to the top while my November body scans build up one day at a time. The pain spots come from my pain log, and their color shows how bad the pain was. Only the current date shows.
- The imaging report fades in as it locks into place, then the line about Greta appears.
- The texts and scans scroll over the paragraph about finally being taken seriously.
- "My pain was left invisible..." shows up as you move your cursor over it, then bleeds and glows until the screen turns white.
- The data section has stat cards and three charts: pain over time, a calendar of each day, and how I responded to my pain. Hovering shows the details for each day, and there's a table with all the numbers.
- The title comes back at the end as a staircase and then snaps back together.

## Changing the data

The charts and body scans read from the list at the top of `script.js`, not from the CSV. To change a day, edit its line there:

```js
[19, 0, 0, "", "yes", "no", "no"],
// day, emotional pain, physical pain, location, felt pain, did something, stopped me
```

Locations the body scan understands: `head`, `throat`, `breast`, `abdomen`, `hives`, `tooth`, `lymph node`. Update `pain-log.csv` too so they match.

## Design

- Colors: navy `#21375d`, blue `#4f7cc6`, pale blue `#c9dbfb`
- Type: Istok Web for the essay, IBM Plex Mono for data and labels. Sizes follow a scale where each step is 1.333x the last, and body text is 24px on a laptop.
- All text stays within a 900px column.
- Spacing follows a scale of multiples of 8 (set at the top of `style.css`).
- The paper texture only goes on images, backgrounds and chart shapes, never on text.

## Credits

- Scrollama by Russell Samora
- D3 by Mike Bostock and contributors
- Istok Web and IBM Plex Mono from Google Fonts
- Designed in Figma
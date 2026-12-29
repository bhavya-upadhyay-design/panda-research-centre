# Panda Research Centre

A slightly sarcastic field journal in which Professor Owl studies one very round panda.

Open `index.html` in a browser. There is no build step and nothing to install.

## Changing things

| I want to change… | Edit |
| --- | --- |
| Words in the field observations or the comics | `js/content.js` |
| Words on the cover, specimen and fin pages | `index.html` |
| Colours, fonts, sizes | the `:root` block at the top of `css/style.css` |
| The furry drawings (poses, snacks, plants) | `tools/draw.js`, then run `node tools/draw.js` |

## Adding a page

Copy a `<section class="page">` in `index.html`, give it a new `id` and `data-tab`, and place it where it belongs in the order.
The tabs, arrows, swipes and page flips pick it up by themselves.

## Fonts

The Figma file uses Bold Marker and Uber Move. Neither can be bundled freely, so the site ships Lilita One and Figtree.
If you have the licensed files, add matching `@font-face` rules in `css/style.css`; they are already first in the font stacks.

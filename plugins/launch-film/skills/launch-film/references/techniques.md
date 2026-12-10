# Optional techniques

Two touches from the reference film's second version. Both are optional; the template ships
without them, so add them only when they serve the product.

## Integration marks in the end line slot

Instead of names, the slot of line 2 cycles the marks of what the product works with. A mark
reads faster than a name in the 10 frames it is on screen.

- Only real, verified integrations, and only when the product's owner asks for marks. Otherwise
  keep plain names.
- Source: monochrome SVGs from Lobe Icons (`@lobehub/icons-static-svg`, MIT), recoloured to the
  ink (`fill="currentColor"` replaced by `#1E1D1A`). Keep a `SOURCE.md` next to the files with the
  package, version, license and a note that the marks are their owners' trademarks.
- Size: 76 px for a 62 px serif line, centred on the line's cap height, so the mark sits like a
  word. The slot becomes `ICON + 56` px wide.
- Motion: each mark cuts in on its beat with a small settle, scale 0.86 to 1 and opacity 0.4 to 1
  over 3 frames, eased out.
- Plumbing: one `<img class="icon">` per mark in the card text layer, decoded with
  `img.decode()` in the same `Promise.all` that loads the fonts, and the icons folder copied into
  the overlay mount by `overlay.mjs`.

## The turning letter (a letter that becomes the product's icon)

If the product's name has a letter that can become its icon (an O that becomes a browser globe),
that letter turns like a coin on its vertical axis and comes back round as the icon.

- Turn: over one beat, with `p` eased in and out, `c = cos(pi * p)`; draw the letter scaled
  horizontally by `max(0, c)` and the icon by `max(0, -c)`, both centred on the letter's ink box.
- Timing: in both wordmarks, half a beat after the last letter settles, as `globe: [from, to]` in
  `scenes.wordmarkIn` and `scenes.wordmarkOut`; in the content only where a word holds that letter
  (for example a word with an "o" in one language), as `globe` on that word.
- Weight: measure the letter's stroke from its pixels (the run of ink along the middle row and the
  middle column of the glyph drawn on an offscreen canvas). Draw the icon lighter than the letter,
  the ring at 0.6 and the inner lines at 0.4 of that stroke: at the letter's own weight a heavy
  grotesque leaves no room inside for the lines, and the icon reads as a filled disc.
- Hold the readable pose: after landing, let the icon sway around its landed pose (at most 0.22
  rad, about 0.9 rad/s) rather than spin. A spinning globe passes through a pose where a meridian
  is edge on, becomes a straight line, and the icon reads as a crosshair.

A globe in the manner of the browser icon, seen from the equator (canvas 2D):

```js
function globe(ctx, cx, cy, R, ring, inner, color, phi, sx) {
  if (sx < 0.015) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = ring;
  ctx.beginPath();
  ctx.arc(0, 0, R - ring / 2, 0, Math.PI * 2);
  ctx.stroke();
  const rm = R - ring / 2;
  ctx.beginPath();
  ctx.arc(0, 0, R - ring * 0.3, 0, Math.PI * 2);
  ctx.clip();
  ctx.lineWidth = inner;
  ctx.beginPath();
  ctx.moveTo(-rm, 0);
  ctx.lineTo(rm, 0);
  ctx.stroke();
  for (let k = 0; k < 6; k++) {
    const lam = phi + Math.PI / 6 + (k * Math.PI) / 3;
    if (Math.cos(lam) <= 0) continue;
    const rx = Math.abs(Math.sin(lam)) * rm;
    ctx.beginPath();
    if (rx < 0.5) {
      ctx.moveTo(0, -rm);
      ctx.lineTo(0, rm);
    } else {
      ctx.ellipse(0, 0, rx, rm, 0, -Math.PI / 2, Math.PI / 2, Math.sin(lam) < 0);
    }
    ctx.stroke();
  }
  ctx.restore();
}
```

At `phi = 0` the two front meridians form the icon's lens; the sway keeps `|phi|` well under
`pi / 6`, where a meridian goes edge on.

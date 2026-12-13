# F. Junior Photography — photography, film & studio booking mockup

A single-page concept site for a Nairobi photographer / videographer who also hires
out a physical studio. It pairs an interactive 3D studio scene with a working
multi-step booking flow, real photography and KSh pricing.

## Run it

Open `index.html` in a browser, or serve the folder locally:

```bash
npx serve .
# or
python -m http.server
```

No build step, no dependencies to install. Three.js and the fonts load from CDNs,
and the photographs load from Unsplash, so the page needs a network connection for
those extras. If WebGL is unavailable the hero falls back to a styled card.

## What's inside

- **Interactive 3D studio** (`studio3d.js`, Three.js): infinity cove, softboxes,
  a camera on sticks, seamless paper, LED tube, C-stands, sandbags and floating dust.
  Drag to orbit, reset the view, and switch between **Blackout** and **Daylight**
  lighting. Auto-rotation pauses as soon as you touch the scene.
- **Booking flow** (`app.js`): session choice → live calendar and time slots →
  extras and contact details → review → confirmation with a reference code and an
  `.ics` calendar download. Starting prices, deposit and summary update live in
  Kenyan shillings; extra hours and add-ons flex the quote.
- **Studio hire** with an hourly rate, a hours stepper and KSh totals.
- **Real photography** across the session cards, studio gallery, portfolio and
  founder section, with Kenyan and African portrait subjects.
- **Motion pass**: scroll progress, hero entrance, animated stat counters, staggered
  reveals, image wipes, pointer parallax, hover zooms, a floating hero frame and
  button sheen. All of it steps aside for `prefers-reduced-motion`.
- **Responsive layout** with a mobile menu, reveal-on-scroll sections and a
  reduced-motion fallback.
- **Portfolio grid**, session pricing, studio specs, opening hours and contact.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and copy |
| `styles.css` | Design system, layout, components, motion, responsive rules |
| `app.js` | Booking state machine, calendar, validation, modal, `.ics` export, scroll effects |
| `studio3d.js` | Three.js scene, lighting modes, orbit controls |
| `robots.txt` | Crawler permissions |

## Notes

- The booking system is front-end only. Confirming writes no data and sends no email;
  it shows a demo reference code. Wire `openModal()` in `app.js` to your backend to
  make it real. Deposit copy mentions M-Pesa or card, but no payment is taken.
- Photographs are stock images from Unsplash, used as placeholders. Swap the
  `img src` values for the studio's real work. The founder portrait is a placeholder
  too.
- Palette, type and spacing live in CSS variables at the top of `styles.css`.
  Session prices and extras are defined in `SESSIONS` and `ADDONS` at the top of
  `app.js`, and all prices use `money()` (KSh, `en-KE`). The 3D lighting mix is in
  `applyLightMix()` in `studio3d.js`.

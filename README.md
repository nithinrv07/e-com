# Picture Rail

A photo frame shop where customers see their photo framed in 3D before they buy. This is the frontend only.

## Run it

It is plain HTML, CSS and JavaScript with no build step. Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

three.js and the fonts load from a CDN, so you need to be online.

## Pages

| Address | What it is |
|---|---|
| `/` | Hanging frame rail, 3D frame builder, finishes, delivery |
| `#shop` | Framed prints with filters |
| `#checkout`, `#order`, `#track` | Checkout, confirmation and order tracking |
| `#help` | Size guide and common questions |
| `#admin`, `#admin-replacements`, `#admin-prices` | Orders, damage claims, prices and stock |
| `#supplier` | Jobs for the framer, without prices or payments |

## Files

- `index.html`: page structure and shop styles
- `app.js`: catalogue, 3D scenes, builder, bag, checkout and tracking
- `admin.js`, `admin.css`: admin and supplier screens

Sizes, finishes and prices are at the top of `app.js`. Prices changed in the admin are saved in the browser and override them.

## Not ready for real orders

- The admin and supplier screens have **no login**. Anyone with the address can open them.
- Orders, prices and stock are saved in one browser's `localStorage`. Nothing reaches a server.
- No payment is taken and no messages are sent.
- The shop name, prices, policies, customers and supplier costs are samples.

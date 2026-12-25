# Lenzen Creations

A shop with ten categories. Photo Frames and Clothing & Apparel can be bought, with every piece shown in 3D. The other eight take quote requests until their products are added. This is the frontend only.

## Run it

It is plain HTML, CSS and JavaScript with no build step. Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

three.js and the fonts load from a CDN, so you need to be online.

## Pages

| Address | What it is |
|---|---|
| `/` | Entrance, hanging rail, sections, 3D frame builder |
| `#clothing`, `#kurtis`, `#boys` | Clothing lists |
| `#resin-art`, `#printing`, `#bulk-printing`, `#gifts`, `#decorations`, `#handmade`, `#merchandise`, `#celebrations` | Category pages with a quote form |
| `#item-<id>` | Clothing product page, for example `#item-gulab-kurti` |
| `#shop` | Framed prints with filters |
| `#checkout`, `#order`, `#track` | Checkout, confirmation and order tracking |
| `#help` | Size guide and common questions |
| `#admin`, `#admin-quotes`, `#admin-replacements`, `#admin-prices` | Orders, quote requests, damage claims, prices and stock |
| `#supplier` | Jobs for the framer, without prices or payments |

## Files

- `index.html`, `style.css`: page structure and shop styles
- `gate.js`: the carved door entrance, shown once per visit
- `garment.js`: the 3D clothing, and the clothing range (names, prices, colours, sizes) at the end of the file
- `goods.js`: the category list and the 3D picture for each one
- `art/`: logo and paintings
- `app.js`: catalogue, 3D scenes, builder, bag, checkout and tracking
- `admin.js`, `admin.css`: admin and supplier screens

Frame sizes, finishes and prices are at the top of `app.js`. Prices changed in the admin are saved in the browser and override them.

## Not ready for real orders

- The admin and supplier screens have **no login**. Anyone with the address can open them.
- Orders, prices and stock are saved in one browser's `localStorage`. Nothing reaches a server.
- No payment is taken and no messages are sent.
- Products, clothing sizes, prices, policies, customers and supplier costs are samples.

## Credits

The paintings are public domain images from The Metropolitan Museum of Art, Open Access (object numbers 72720, 38027, 37881, 73149, 37895, 54184, 64892).

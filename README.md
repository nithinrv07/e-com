# Lenzen Creations

An online shop with ten categories. Photo frames and clothing can be bought; the other eight take quote requests until their products are added. Live at https://lenzen-creations.vercel.app.

Pages are plain HTML, CSS and JavaScript with no build step. Orders, customer photos, prices and staff sign-in run on one Vercel function (`api/index.js`) with a Postgres database.

## Turn on real orders

Until a database is connected the shop works as a preview: orders stay in the visitor's own browser and the staff pages show samples.

1. In the Vercel project open **Storage**, create a **Supabase** database (Mumbai region) and connect it to this project. That adds `POSTGRES_URL`. The tables are created on first use.
2. In **Settings > Environment Variables** add `ADMIN_PASSWORD`, at least 10 characters. Add `SUPPLIER_PASSWORD` too if the supplier should have their own sign-in.
3. Redeploy, open `/#admin` and sign in.
4. Set your real prices, delete the test orders, then switch the shop from preview to open.

For online payment (UPI, cards, net banking) add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. In Razorpay point a webhook for `payment.captured` and `order.paid` at `/api/pay/webhook`. Without these, customers order and you collect payment yourself.

| Setting | Needed | What it does |
|---|---|---|
| `POSTGRES_URL` or `DATABASE_URL` | for real orders | the database |
| `POSTGRES_CA` | no | the database's CA certificate. Without it the connection is encrypted but the certificate is not checked |
| `ADMIN_PASSWORD` | for real orders | shop sign-in. Changing it signs everyone out |
| `SUPPLIER_PASSWORD` | no | supplier sign-in: jobs and addresses only, no prices, payments or emails |
| `RAZORPAY_*` | no | online payment |

## Good to know

- Customer photos are saved in the database, up to 4 MB each. They are deleted 30 days after delivery, the next time someone uploads a photo.
- No emails or messages are sent. Customers follow orders on the Track order page with their order number and mobile number.
- A photo of the customer's own wall is only shown on their screen and is never uploaded.
- Products, prices, delivery times and policies are samples until you change them.

## Run it on a computer

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. Set the same variables as above to use a database.

The server tests need an empty Postgres database, because they wipe its `shop` schema:

```bash
TEST_POSTGRES_URL=postgres://user@localhost:5432/test npm test
```

## Files

- `index.html`, `style.css`, `app.js`: the shop
- `catalog.js`: products, sizes, prices and categories, used by both the shop and the server
- `photo.js`: photo cropping
- `scene.js`, `garment.js`, `vendor/`: the 3D views, loaded only when needed
- `admin.js`, `admin.css`: staff screens, `/#admin` and `/#supplier`
- `api/`, `db/schema.sql`: the server and its tables
- `img/`: pictures made by `node tools/shoot.js`. Run it again after changing clothes, frames or categories
- `tools/`, `art/`: the picture studio and the original paintings and logo

## Credits

Paintings: public domain images from The Metropolitan Museum of Art, Open Access (object numbers 72720, 38027, 37881, 73149, 37895, 54184, 64892). Font: Figtree, SIL Open Font License. 3D: three.js, MIT License.

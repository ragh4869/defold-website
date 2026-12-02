# DÈFOLD website

Showcase site for DÈFOLD the label: a static site (HTML, CSS, JS) hosted on GitHub Pages.

- `index.html`: page content
- `styles.css`: black and white styling
- `script.js`: the product list (`PRODUCTS`) and latest Instagram posts (`INSTAGRAM_POSTS`)
- `images/`: photos from @defoldthelabel

To add a new Instagram post: save the photo in `images/` and add a line at the top of `INSTAGRAM_POSTS` in `script.js`.

## Order tracking
- `track/` lets customers look up an order (order number plus email or phone) and follow it at `track/view.html?t=<private link>`, including messaging the shop.
- `owner/` is the shop owner's dashboard for creating orders, updating status and replying. Only the owner's Supabase login works there.
- Orders are stored in Supabase. Fill in `track/config.js` with the project URL and anon key, then set `TRACK_URL = "track/"` in `script.js` to show the Track links.

## Things you can switch on in script.js
- `REVIEWS`: add real customer quotes and a "From our customers" section appears.
- `BOOK_PAYMENT_URL`: put a Razorpay/Instamojo payment link here and "Buy the book" goes straight to payment.
- `GOATCOUNTER_CODE`: your free GoatCounter code (goatcounter.com) to count visitors, no cookies.
- `PRODUCTS`: add a `price` like "₹4,500" to show it; add pieces with `category: "men"` to replace the men's made-to-order card.

When you change CSS or JS, bump the `?v=` number on the script and stylesheet tags in every page so visitors get the new files.

## Daily reminder
`.github/workflows/daily-reminder.yml` opens an issue assigned to the owner each morning when requests or messages are waiting. It does nothing until the `DIGEST_KEY` secret is set (see SUPABASE-SETUP.md in the project files and `004_digest.sql`).

## Photos
Photos in `images/` are 512px wide. For sharp pictures on laptops, replace them with originals around 1600px wide (JPEG, under 400 KB each), keeping the same file names.

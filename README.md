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

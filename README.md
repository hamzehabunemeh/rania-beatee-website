# Rania Beauté website

Static website for **Rania Beauté**, Rania Abualrub's permanent makeup and tattoo removal studio in Amman (Hamdan Centre), with guest dates in Lebanon and the USA.

Plain HTML, CSS and JavaScript. No build step, so it runs on GitHub Pages straight from the repository root.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: hero video, About Rania, services, Beauty Mark feature, before/after, survivors programme, locations, contact and map |
| `booking.html` | Full booking request form, sent by email through [FormSubmit](https://formsubmit.co) |
| `thanks.html` | Page shown after a booking is sent |
| `services.html` | Every service group with a general description and a description for each treatment |
| `gallery.html` | Studio photos with a lightbox (`assets/img/gallery/`) |
| `closet.html` | Rania Beauté Closet (ready-to-wear boutique, Abdoun) |
| `unseen.html` | Unseen Hair keratin extensions, ordered on WhatsApp. Uses the Unseen colours (`body.theme-unseen` in `css/style.css`) |
| `mark.html` | Map of a client's chosen beauty mark spot, linked from booking emails |

## Languages

English is the default. The **عربي / English** button switches the whole site to Arabic with right-to-left layout and remembers the choice. Arabic text lives in `js/i18n.js`; English text lives in the HTML.

## Booking form (FormSubmit)

The form posts to `https://formsubmit.co/raniabeaute2023@outlook.com`.

1. The **first** time someone submits the form on the live site, FormSubmit sends an activation email to that address. Click the link in it once.
2. After activating, FormSubmit shows a random alias for the address. You can replace the email in the `action` of `booking.html` with that alias so the address isn't visible in the page source.

## Editing content

- **Before & after photos:** in `index.html`, inside each `.ba` block, put an `<img>` inside `.ba__side--before` and `.ba__side--after`, and delete the `.ba__soon` line.
- **Bio:** `about.text` in `index.html` (English) and `js/i18n.js` (Arabic).
- **Colours:** variables at the top of `css/style.css`.
- **Unseen photos:** in `unseen.html`, put an `<img>` inside each `.unseen-frame` and delete its "Coming soon" text.
- **Beauty mark spots:** the dots on the model photo are the `.mark-hints` groups in `index.html` (coordinates out of 300 x 375); spot names are in `js/markzone.js`.
- **Media:** `assets/video/hero.mp4`, `assets/video/beauty-mark.mp4`, `assets/img/rania.jpg`.

## Publishing

The site is hosted on **Cloudflare Workers** (static assets), deployed automatically by Workers Builds on every push to `main`.

- `wrangler.jsonc` holds the Worker settings (name, compatibility date, assets folder). The deploy command in Cloudflare can be just `npx wrangler deploy`.
- `.assetsignore` lists files that must **not** be published (`.git`, Wrangler cache, config, README). Add any new non-site file or folder there.

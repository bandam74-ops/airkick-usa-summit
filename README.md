# 2027 AIRKICK USA T.K.D DEMO SUMMIT — Website

SHIN'S TAEKWONDO × AIRKICK · February 5–7, 2027 · Arizona, USA

A static marketing and registration site with English as the default language and a Korean toggle. It needs no build step and can be hosted on GitHub Pages, Netlify, Vercel or any other static host.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Main page: Hero → Vision → Program → Tracks → Legends → Benefits → Venue → Register → Directors |
| `admin.html` | Admin dashboard: totals by dojang, type and level; venue capacity bars; payment status; CSV export |
| `assets/js/config.js` | **Edit here:** registration endpoint, prices, capacity, director contacts |
| `assets/js/legends.js` | **Edit here:** profiles for the 7 legends (photo, video, specialty, awards) |
| `assets/css/style.css` | Design (Midnight Navy / Royal Blue / USA Red) |
| `backend/google-apps-script.gs` | Free registration backend (Google Sheets) |

## Preview locally

```
npx serve .        # or: python -m http.server
```
You can also open `index.html` directly in a browser.

## Connect registrations (Google Sheets)

1. Follow the setup comment at the top of `backend/google-apps-script.gs` to deploy it as a Web App.
2. Paste the Web App URL into `registrationEndpoint` in `assets/js/config.js`.
3. Sign-ups are written to the "Registrations" sheet. To mark a payment, change `paymentStatus` to `paid` in the sheet.
4. To see live totals, open `admin.html` and enter the `ADMIN_KEY`.

Until an endpoint is set, the form runs in preview mode and sends nothing.

## Content to replace before launch

- Hero video: uncomment the `<video>` tag in `index.html` and add `assets/video/hero.mp4`.
- Photos: replace the `.ph` placeholders (Day 1–3 cards, director photos) with real AIRKICK photos.
- `legends.js`: each legend's specialty, awards, teaching area, photo and video. Check the English spellings of the names.
- `config.js`: prices (shown as "TBA" until set) and director email, phone and Instagram.

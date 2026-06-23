# Happy Feet Kids — Website

Multi-page static site (plain HTML / CSS / JS). No build step. Host anywhere.

## Folder structure
```
happy-feet-site/
├── index.html               Home / landing page
├── assets/
│   ├── css/styles.css        All styles (shared by every page)
│   ├── js/
│   │   ├── components.js      Shared NAV + FOOTER (edit once, applies everywhere)
│   │   └── main.js            Interactions (flip cards, lightbox, FAQ, hero, reveals)
│   └── img/
│       ├── logo.png           Happy Feet logo
│       └── hero/ educators/ gallery/ about/   (drop real photos here)
├── robots.txt
├── sitemap.xml
└── README.md
```

## Run locally
The nav/footer are injected by JavaScript, so open it through a tiny server
(not by double-clicking the file in some browsers):
```
cd happy-feet-site
python3 -m http.server 8000
```
then visit http://localhost:8000

## Edit the nav or footer
Edit `assets/js/components.js` once — it updates wherever it's used.

## Add real photos
Drop files into the matching `assets/img/...` folder, then in the HTML replace
the placeholder `<div class="imgph">...</div>` with
`<img src="assets/img/educators/your-photo.jpg" alt="...">`.

## Social links
In `assets/js/components.js`, set the real WhatsApp / Instagram / YouTube URLs
(replace the `href="#"` values).

## Address / contact
Address is set to:
No. 1, Opp Kausalya Colony Park, Maa Villas Road, Kousalya Colony Rd,
Bachupally, Hyderabad, Telangana 500118
(appears in index.html contact + map, and the footer in components.js)

## Notes
- GSAP (hero cloud/plane animation) loads from a CDN — needs internet (any live site has it).
- The production contact form lives at `contact.html` and posts to the Vercel serverless route at `api/contact.js`.

## Contact form and Google Sheets setup

1. Create a Google Sheet, then open **Extensions → Apps Script** from that Sheet.
2. Replace the Apps Script editor contents with `google-apps-script/Code.gs` from this project.
3. In Apps Script, open **Project Settings → Script Properties** and add `WEBHOOK_SECRET` with a long random value.
4. Choose **Deploy → New deployment → Web app**. Execute as yourself and allow access to **Anyone**. Copy the `/exec` deployment URL.
5. Copy `.env.example` to `.env.local`. Set `GOOGLE_SHEETS_WEBHOOK_URL` to the deployment URL and `GOOGLE_SHEETS_WEBHOOK_SECRET` to the same secret from step 3.
6. Run `npm install`, then `npm run dev`. On Vercel, add both variables under Project Settings → Environment Variables.
7. Set `SCHOOL_PHONE` in `assets/js/contact.js` to the full international phone number. This enables the phone and WhatsApp links.

Every valid submission is appended to an **Admission Enquiries** tab with the parent name, child name, mobile number, email address, selected program, message, and server-generated submission time. The Sheet URL and webhook secret remain server-side and must never be committed.

# Outlet QR Manager PWA

## Run / install
This is a Progressive Web App. Service workers require HTTPS or localhost; opening `index.html` directly from the Files app (`file://`) will not enable PWA/offline behavior.
Upload the contents of this folder to an HTTPS static host, open the URL in Chrome on Android, then use the browser menu → **Install app** / **Add to Home screen**.

For local computer testing: `python -m http.server 8000` inside this folder, then open `http://localhost:8000`.

## Features
- Search by outlet name or Master QRCode.
- Add (+), edit, view QR, download QR PNG, delete.
- Settings: import JSON/CSV (merge or replace), export JSON/CSV, load starter records, clear local data.
- Starter records are kept separately in `data/outlets.json`; app code does not contain the outlet list.
- Local browser storage; export backups before clearing browser data or changing device.

## Import format
JSON: `{"version":1,"outlets":[{"name":"Outlet name","masterQRCode":"VALUE"}]}`
CSV: headers `name,masterQRCode` (also accepts common aliases).

## QR library
QRCode.js is loaded from cdnjs. The app needs internet on first load to fetch it; the service worker attempts to cache it for later use. Offline QR generation depends on that cache succeeding.


## GitHub Pages deployment (project site)
This build is configured specifically for `https://ashishkasaudhan32.github.io/QR/`.
Keep the folder structure intact and copy/replace the contents of this ZIP into the
`QR` repository's published branch/root (or the configured Pages publishing folder).
The manifest and service worker deliberately use `/QR/` paths and scope `/QR/`.
After committing, wait for GitHub Pages to publish, then open the site in Chrome,
clear the old site data/service worker if you tested an older build, and reload twice.
Check these URLs return files (not a GitHub 404 page):
- https://ashishkasaudhan32.github.io/QR/manifest.webmanifest
- https://ashishkasaudhan32.github.io/QR/sw.js
- https://ashishkasaudhan32.github.io/QR/icons/icon-192.png
- https://ashishkasaudhan32.github.io/QR/icons/icon-512.png

Install on Android: open the site in Chrome (not an in-app browser), wait for page
load, then Chrome menu (⋮) -> Install app / Add to Home screen. The browser controls
whether the install prompt is available; a website cannot force installation.


## PWA v3 deployment checklist
This project is configured for the GitHub Pages project URL:
`https://ashishkasaudhan32.github.io/QR/`.

Upload **the contents of this `QR` folder** to the repository's published root (or its configured Pages folder), preserving `icons/` and `data/`. Do not upload the outer ZIP folder itself as an extra nested directory.

After the Pages deployment completes, verify these exact URLs:
- `/QR/manifest.webmanifest` must show JSON, not a GitHub 404 page.
- `/QR/sw.js` must show JavaScript, not HTML.
- `/QR/icons/icon-192.png` and `/QR/icons/icon-512.png` must show PNG images.
- `/QR/` must load the app.

Then on Android, open the site in **Chrome** (not an in-app browser), clear the site's old storage/service worker if a previous build was tested, reload, wait a few seconds, and use Chrome menu → Install app / Add to Home screen. Installation availability is decided by the browser and device; a page cannot force the native install prompt.

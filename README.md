# Prism Digital Store

A mobile-first PWA prototype for selling digital products such as templates, guides, and creative assets.

## Features

- Responsive product grid
- Category filtering
- Persistent cart using local storage
- Mobile cart drawer
- Demo checkout dialog
- PWA manifest

## Important

This prototype does not process real payments or generate revenue automatically. To sell products, connect Stripe or another licensed payment provider and add real product files, authentication, and server-side order handling.

## Install on a phone

The app includes a web app manifest and service worker.

1. Deploy the `digital-store-app` folder to a public HTTPS host.
2. Open the HTTPS address in Chrome or Safari.
3. Use **Install app**, **Add to Home Screen**, or the install button shown inside Prism.

Chromium browsers typically require HTTPS before offering PWA installation. The current `10.11.193.64` LAN address is for local testing and may not support installation.

## Run

Open `index.html` directly, or serve it locally:

```powershell
cd "C:\Users\HP PROBOOK 430 G8\my first code\digital-store-app"
python -m http.server 5501
```

Visit `http://localhost:5501`.

## Deploy

The folder includes `netlify.toml` for deployment headers and PWA cache behavior.

For Netlify:

1. Drag this folder into https://app.netlify.com/drop
2. Open the generated `https://*.netlify.app` address
3. Verify `manifest.json` and `service-worker.js` load successfully
4. Install the app from the browser menu

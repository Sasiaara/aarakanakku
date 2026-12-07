# ஆரா கணக்கு / Aara Kanakku (working name)

A private ledger for what you gave and what you got. Runs in Chrome (or any modern browser), works offline, and can be installed as an app.
All data stays in the browser. No server, no accounts, no network calls.

## Run it

The offline and install features need the files served over http, not opened as a plain file.

**On your computer, to try it:**

```
cd aara-kanakku-web
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome. (On Windows use `python -m http.server 8000`.)

**To use it on your phone or share it:** upload this folder to any static host (GitHub Pages, Netlify, Cloudflare Pages). It needs HTTPS, which those give you. Then open the address in Chrome and choose menu → "Install app" (or "Add to Home screen").

Opening `index.html` by double-click also works for basic use, but without offline support or installing.

## What it does

- People: customers and suppliers, with an optional phone number.
- Entries: "you gave" adds to what a person owes you; "you got" reduces it. Amount, date (backdating allowed), note.
- Balance per person and totals (you'll get, you'll give), with running balance on every entry.
- Edit and delete entries, with undo.
- Reminder: opens WhatsApp or the SMS app with a ready message (10-digit numbers get +91).
- Statement: print or save as PDF from the browser's print dialog.
- Backup: download a JSON file; restore it later or on another device.
- Tamil and English.

## Important

- **Your records live only in this browser.** Clearing site data, a different browser, or a different device means an empty app. Download a backup often.
- It does not send SMS or WhatsApp by itself. It opens your own apps with the message filled in.
- It has no PIN lock. Anyone who can open this browser profile can see the data.

## Files

`index.html`, `styles.css`, `app.js` (the app), `sw.js` (offline cache), `manifest.webmanifest` and `icon*` (install). To ship a new version, change `CACHE` in `sw.js`.

Colours and sizes come from `replica/design/tokens.json` (blue background, red text, checked for contrast).

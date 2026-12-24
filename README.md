# 🏔️ Yosemite Winter Run — Dec 2026

An interactive, phone-friendly trip site for a four-person winter weekend in Yosemite National Park, built around catching **Tunnel View at first light**.

**Crew:** Praneeth · Gandhi · Sreshta · Saikrishna
**Dates:** Fri Dec 25 → Sun Dec 27, 2026 · **Base:** Oakhurst (Hwy 41 south entrance)

## What's inside
- **Interactive map** (Leaflet + OpenStreetMap) of every stop, with the Saturday route, clickable photos, and one-tap "open in Google / Apple Maps" for each.
- **Day-by-day timeline** (Fri drive up → Sat Valley photo day → Sun drive home) with "show on map" jumps.
- **Winter photo gallery** with a full-screen lightbox.
- **Live conditions panel** linking to the official NPS conditions page, Caltrans QuickMap, Yosemite webcams, and the road/chain phone line — check these the morning you drive.
- **Offline tips** — download the area in the Google Maps app and the NPS app before you lose signal.
- Light / dark theme.

## The one rule
Leave Fremont **Friday evening** and sleep in Oakhurst. It's the only way to make an early-Saturday Tunnel View.

## Tech
Plain static site — `index.html`, `css/styles.css`, `js/app.js`. No build step. Hosted on GitHub Pages.

- Map tiles © OpenStreetMap contributors.
- Photos via Wikimedia Commons (CC / public domain), loaded at runtime.
- Itinerary facts from official NPS Yosemite sources. **Always verify live conditions day-of.**

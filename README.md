# Sharjah bus finder

Unofficial web app for Sharjah city buses and the buses to Dubai Metro. It is a static PWA with no backend and no build step.

- **Plan trip:** walk, bus and walk between any two places, worked out on the phone. The simplest trip comes first, and a change of bus has to save at least 10 minutes
- **City routes:** 13 routes with timetables, stops and a live map
- **Al Jubail:** buses that start at Al Jubail Bus Station
- **Dubai Metro:** buses from Sharjah to the nearest metro stations

## Put it online with GitHub Pages

1. Open **Settings**, then **Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose **main** and **/ (root)**, then **Save**.
4. After a minute or two, open the address shown there.

## Install on an iPhone

Open the address in Safari, tap **Share**, then **Add to Home Screen**. Location and offline use need the `https` address.

## Accuracy

- Route 8 and E303 use real paths and stops from OpenStreetMap.
- Other routes are approximate. Stops marked "approximate spot" are points near the route, not confirmed stops.
- City times are departures from the first terminal, collected on 26 December 2026. Times along the way are estimates.
- Al Jubail and Dubai bus times come from DubaiRead.com (checked November and December 2026) and were not checked with the operators. Route 203 times were announced by Sharjah RTA in June 2026.

- Some confirmed stops were matched to a route because the route line passes within 75 m. The app marks these "check the sign".

## Development

- Tests: `node --test`
- Terms used in the app: [CONTEXT.md](CONTEXT.md). Decisions: [docs/adr](docs/adr).
- `tools/merge-stops.js` is the script that merged the two stop lists into `plan_data.js` for version 11.

## Privacy

Trips are worked out on the phone. Typed place searches and a rough position (about 1 km) go to Photon (photon.komoot.io). Map tiles come from OpenFreeMap, or OpenStreetMap if that fails. Google Maps links send the points you open.

## Credits

Timetables and network map: mowasalat.ae. Map data: © OpenStreetMap contributors (ODbL). Street map: OpenFreeMap, © OpenMapTiles. Libraries: Leaflet, MapLibre GL and maplibre-gl-leaflet (see the LICENSE files).

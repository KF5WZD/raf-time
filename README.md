# raf-time

Metric or imperial units throughout. Zulu and local time, Julian date, location in MGRS and other formats, plus a map tab with satellite, topo and street views, a multi-station radio planner (link checks between every pair of stations, coverage maps with overlap views) a cell phone signal estimator, a survey tab that ranks spots within a radius for setting up a station, routing to a dropped pin (drive, walk, bike or straight line), a flights tab with live aircraft in and out of an area, and a compass tab with a mils and degrees dial.

## Files to upload
`index.html`, `sw.js`, `manifest.webmanifest`, `leaflet.js`, `leaflet.css`, `borders.json`, `aircraft-types.json`, and the four icons.
Change the `CACHE` version in `sw.js` every time you update files.

## Radio model
Terrain from AWS Terrain Tiles (SRTM-based, about 30 m). Path loss is the larger of free space and two-ray ground reflection, plus Deygout knife-edge diffraction (three edges), with a 4/3 earth radius. Ground cover adds a fixed loss. It is a planning estimate, not a substitute for a radio check.

## Cell signal
Tower locations from OpenStreetMap via the Overpass API (often incomplete; carriers rarely tagged). Signal is an estimated LTE RSRP for a typical macro site (30 dBm EIRP per resource element) and a phone at 1.5 m, using the same terrain model.

## Survey
Candidate spots within the survey radius are shortlisted from terrain (high points, highest ground, an even spread), then scored for coverage and/or links to the Map tab stations. OpenStreetMap woods, scrub, built-up areas and (for surveys of 2 km or less) buildings are added on top of the terrain as clutter heights; water and buildings are never chosen, and slope is limited.

## Compass
The dial shows mils (6400) on the outer ring and degrees on the inner ring, with the heading under the line at the top. The centre shows your MGRS grid, GPS accuracy, ground elevation (from the terrain tiles), antenna AGL (the station that follows your GPS, or the coverage radio) and GPS altitude. Headings and bearings can be magnetic, true or grid. Declination comes from the World Magnetic Model 2025 (NOAA/NCEI and BGS, valid to 2030), built into the app so it works offline; grid convergence and the G-M angle come from the UTM zone. Pick a station, the route pin or a typed grid to show a bearing marker, back azimuth, distance and which way to turn. On iPhone and iPad, tap **Start compass** to allow compass access. Phone compasses can be off by 10° or more near vehicles, metal and power lines.

**Compass on the map:** on the Map tab, tap the compass button (under the locate button) to turn a see-through compass on or off. It sits on your GPS position with the map north-up, and the pointer turns with the phone. While it's on, tapping the map picks a spot to go to, with a line, bearing, distance and which way to turn; the same target shows on the Compass tab. Waypoints and the recorded trail are drawn on the map too; tap a waypoint to go to it. The line is straight, not a road route (use **Route to** for that).

**Waypoints:** mark your GPS position or type a grid to save a named waypoint (up to 100). Each row shows live distance and bearing; tap **Go to** to put it on the dial, or tap the name to rename or delete it.

**Trail:** tap **Start trail** on the Compass tab to record where you go (a point about every 10 m, with time and height). Waypoints drop by themselves at 100 m, 250 m, then every 250 m, plus one where you stop. You're warned at 80, 90, 95 and 100 of the 100 waypoints. **Save trail** keeps the trail on the phone, moves every waypoint in the list into it and leaves the list empty for the next trail. An open saved trail can copy its waypoints back to the list, take in listed waypoints, or have the distance waypoints added if it was recorded without them. **Export GPX** shares or downloads a plain GPX 1.1 file for CalTopo and other apps. Heights are the phone's GPS heights.

**Backtrack:** works while recording or from a saved trail. The dial marker leads you back to the start, skipping loops and legs already walked twice. Stretches with nothing recorded are flagged.

**Battery saver screen:** phones stop GPS for web apps when they are locked or another app is open. This turns the screen black and switches the compass sensor off while the trail keeps recording. To leave, hold the circle for a second, then slide the same finger to the spot that appears and let go there.

## Offline map
On the Map tab, **Offline map** saves the USGS topo map (public domain, United States only) and terrain heights around you or the map centre. Choose **USGS** on the map to use it. OpenStreetMap's rules forbid offline copies, and the OpenTopoMap and Esri terms aren't clearly open to it, so those maps are not saved. Saved maps are kept when the app updates.

## Routing
Road and path routes from the FOSSGIS OSRM servers (routing.openstreetmap.de), with router.project-osrm.org as a backup for driving. Straight line gives bearing, distance, climb and Naismith walking time.

## Flights
Live ADS-B positions from adsb.lol (ODbL), adsb.fi, airplanes.live and OpenSky Network, tried in turn. Routes from the adsb.lol callsign database.

**Find a flight** searches the whole network (not just the area) by airline flight number (AA 1234 becomes callsign AAL1234), callsign, tail number or aircraft hex code. For AA, DL, UA, AS and AC flight numbers it also tries the regional partners that fly under those brands (Envoy, PSA, Piedmont, SkyWest, Republic, Mesa, Endeavor, CommutAir, GoJet, Air Wisconsin, Horizon, Jazz). A found flight is followed every 15 seconds; a flight not yet airborne is checked again every minute.

## Flight data relay (needed for the Flights tab)
Browsers block web pages from reading the flight services directly, so the Flights tab fetches through a small Cloudflare Worker. The code is in `flight-relay-worker.js` (keep it out of the GitHub site folder; it runs on Cloudflare).

1. Sign in at dash.cloudflare.com (the free plan is fine).
2. Go to **Workers & Pages** > **Create** > **Create Worker**. Name it, for example, `raf-flights`, and tap **Deploy** to create it with the starter code.
3. Tap **Edit code**, delete everything in the editor, paste the whole of `flight-relay-worker.js`, and tap **Deploy**.
4. Copy the worker's address, for example `https://raf-flights.yourname.workers.dev`. Opening it in a browser should say "RAF TIME flight relay is running."
5. Put the address in `FLIGHT_RELAY` near the start of the Flights code in `index.html` (search for `FLIGHT_RELAY`), change the `CACHE` version in `sw.js`, and upload. Users never see or set the relay.

Optional: to stop other websites using your relay, put your site's address (for example `https://yourname.github.io`) in `ALLOWED_ORIGINS` in the worker code and deploy again. The relay only ever fetches from the four flight services, so it can't be used to reach other sites. Because the relay address is visible to anyone who views the page source, setting `ALLOWED_ORIGINS` is recommended. Cloudflare's free plan allows 100,000 relay requests a day; each person watching the Flights tab uses about 240 an hour.

## Aircraft types
`aircraft-types.json` maps ICAO aircraft type codes (Doc 8643) to make and model, engine layout and wake category, from tar1090-db (database maintained by Mictronics). The app combines it with each aircraft's ADS-B category, callsign and registered operator to describe the kind and size of aircraft. Private individuals' names from aircraft registers are not shown.

## Map data
The Simple map is drawn from `borders.json` (country borders and coastlines from Natural Earth via world-atlas, US states via us-atlas), so it works offline.
Esri World Imagery, OpenTopoMap and OpenStreetMap. Maps, terrain and tower lookups need an internet connection.

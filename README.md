# raf-time

Metric or imperial units throughout. Zulu and local time, Julian date, location in MGRS and other formats, plus a map tab with satellite, topo and street views, a multi-station radio planner (link checks between every pair of stations, coverage maps with overlap views) a cell phone signal estimator, a survey tab that ranks spots within a radius for setting up a station, routing to a dropped pin (drive, walk, bike or straight line), and a flights tab with live aircraft in and out of an area.

## Files to upload
`index.html`, `sw.js`, `manifest.webmanifest`, `leaflet.js`, `leaflet.css`, and the four icons.
Change the `CACHE` version in `sw.js` every time you update files.

## Radio model
Terrain from AWS Terrain Tiles (SRTM-based, about 30 m). Path loss is the larger of free space and two-ray ground reflection, plus Deygout knife-edge diffraction (three edges), with a 4/3 earth radius. Ground cover adds a fixed loss. It is a planning estimate, not a substitute for a radio check.

## Cell signal
Tower locations from OpenStreetMap via the Overpass API (often incomplete; carriers rarely tagged). Signal is an estimated LTE RSRP for a typical macro site (30 dBm EIRP per resource element) and a phone at 1.5 m, using the same terrain model.

## Survey
Candidate spots within the survey radius are shortlisted from terrain (high points, highest ground, an even spread), then scored for coverage and/or links to the Map tab stations. OpenStreetMap woods, scrub, built-up areas and (for surveys of 2 km or less) buildings are added on top of the terrain as clutter heights; water and buildings are never chosen, and slope is limited.

## Routing
Road and path routes from the FOSSGIS OSRM servers (routing.openstreetmap.de), with router.project-osrm.org as a backup for driving. Straight line gives bearing, distance, climb and Naismith walking time.

## Flights
Live ADS-B positions from adsb.lol (ODbL), adsb.fi, airplanes.live and OpenSky Network, tried in turn. Routes from the adsb.lol callsign database.

## Map data
Esri World Imagery, OpenTopoMap and OpenStreetMap. Maps, terrain and tower lookups need an internet connection.

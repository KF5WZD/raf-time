# raf-time

Zulu and local time, Julian date, location in MGRS and other formats, plus a map tab with satellite, topo and street views and a multi-station radio planner: link checks between every pair of stations and coverage (viewshed) maps with overlap views.

## Files to upload
`index.html`, `sw.js`, `manifest.webmanifest`, `leaflet.js`, `leaflet.css`, and the four icons.
Change the `CACHE` version in `sw.js` every time you update files.

## Radio coverage model
Terrain from AWS Terrain Tiles (SRTM-based, about 30 m). Path loss is the larger of free space and two-ray ground reflection, plus Deygout knife-edge diffraction (three edges), with a 4/3 earth radius. Ground cover adds a fixed loss. It is a planning estimate, not a substitute for a radio check.

## Map data
Esri World Imagery, OpenTopoMap and OpenStreetMap. Maps and terrain need an internet connection.

# MAPSS II · Wilson House pilot

From the repository root run `npm ci --prefix v2` and `npm run build --prefix v2`. Serve the root over HTTP and open `/v2.html`. Commit the generated page alongside the source for static GitHub Pages hosting. The classic entry points stay intact.

React controls the header and archive. The build adapts the existing Three.js street renderer and navigation, so edits to the shared scene may require updating the hooks in build.mjs. Test both pages after rebuilding.

The 1924 photographs document the funeral at Wilson House. The 1926 front is an architectural interpretation. Window spacing, masonry, colour, hardware, glass reflections and dimensions are approximate. Only the Wilson front has the new treatment. The other buildings retain their panorama-based materials.

# MAPSS II · Wilson House pilot

From the repository root run `npm ci --prefix v2` and `npm run build --prefix v2`. Serve the root over HTTP and open `/v2.html`. Commit the generated page alongside the source for static GitHub Pages hosting. The classic entry points stay intact.

React controls the header and archive. The build adapts the existing Three.js street renderer and navigation, so edits to the shared scene may require updating the hooks in build.mjs. Test both pages after rebuilding.

## Walking the frontage

Choose **Explore the block → Walk past Wilson tree** for a 14 m pass along the road. Select the same option at the end to walk back. The [tree walk](../v2.html?promenade=tree), [close-up](../v2.html?detail=wilson-bark) and [canopy view](../v2.html?detail=wilson-canopy) also open directly.

Choose **Explore the block → Walk past Wilson House** for a 19 m sidewalk walk. Drag to look around. An arrow takes over movement. The front steps lead to the closed doors. The other buildings retain their panorama-based materials.

- [Walk from the east](../v2.html?promenade=1)
- [Study the entrance](../v2.html?detail=wilson-door)
- [Look back from the garden side](../v2.html?detail=wilson-west)

After rebuilding, run `node v2/test.mjs` from the repository root. This exercises the published navigation, steps, collision limits and both directions of the walk at three frame rates. Check the WebGL rendering on a wide and a narrow viewport as well.

## Evidence and interpretation

The [Blender tree](../assets/wilson-tree.glb) at 2340 follows the trunk and visible forks in the [1924 photograph](../studies/Sources/LOC-2016836632.jpg). Height, depth, upper branches, exact planting location and bark colour are estimates. The model uses metres, with the origin at the soil line and the front facing +Z. Only the roots follow the crossfall. The loader shares Three.js r160 with the street. It keeps the full twigs up close and reduces fine detail beyond 33 metres. If loading fails, the original procedural tree remains and the walk menu identifies the fallback.

The [National Photo Company funeral view](https://www.loc.gov/item/2016836632/) documents the entrance and street on 6 February 1924. The upper façade draws on [Jack E. Boucher’s 1964 HABS photograph](../Wilson-Front.jpg) ([Library of Congress record](https://www.loc.gov/item/dc0104/)) and the project’s [colour study](../Street-Photos/wilson.png). The colour study is a reconstruction.

The 1926 model estimates dimensions, side walls, finishes and planting. Winter daylight and branch shadows are illustrative. The renderer uses a single view across S Street at load time to approximate window reflections as the viewer moves. The curtains suggest depth behind the glass. There is no surveyed interior or rear access.

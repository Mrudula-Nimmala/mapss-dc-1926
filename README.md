# S Street NW, Washington, DC · 1926

[Explore the block in 360°](https://mrudula-nimmala.github.io/mapss-dc-1926/) · [Free walk](https://mrudula-nimmala.github.io/mapss-dc-1926/walk.html) · [Photo archive](https://mrudula-nimmala.github.io/mapss-dc-1926/studies/)

This MAPSS project explores eight buildings on the 2300 block of S Street NW. The main viewer pairs ten AI panorama images into eight linked viewpoints. Drag to turn, tap the road or use the street arrows to move. Choose a number for records, an archival source and a colour interpretation. At any stop, **Free walk** carries the viewing direction into a continuous WebGL reconstruction near that house.

![AI panorama of Wilson House](panoramas/2340.jpg)

*Imagined winter street view at 2340. Each reconstructed panorama joins two directions at the road. Some stops share parts of the opposite view. Building details, tree and car placement, lighting and apparent distances may change between views. These are artistic studies for 1926. No exact 1926 street photograph has been verified in the gallery.*

## Walking without stops

[Start at the east end](https://mrudula-nimmala.github.io/mapss-dc-1926/walk.html) and choose **Walk west**. Drag to turn while moving. Select a house or click the street to follow a path. The pace button cycles between a stroll, a walk and a brisk walk. **Map** shows the distance along the block. At the far end, choose **Walk east** to return.

The same ten panorama images are mapped onto fixed surfaces in a single 3D scene. Doors, window surrounds, steps, roofs, boundary walls and vegetation sit at different depths. The road and horizon sample the same views. Walking moves one camera through the scene with bounded speed and turns, including when frames are delayed. It never swaps to a different panorama as you pass a house.

This technique approximates geometry from AI illustrations. It cannot recover accurate depth from 1926. Some window bays repeat on side walls, details can look softer close up, and the 3D perspective differs from the original panoramic artwork. Slow devices may render movement at a lower resolution or speed. The **360°** link returns to the separate stop-by-stop viewer.

## Run locally

Clone or download the repository. From its root, start a static server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the walk](http://127.0.0.1:8000/) in a browser. Only the continuous 3D mode requires WebGL. The 3D assets and Three.js are included. The walk loads its model over HTTP. External archive links need internet access.

| Control | Action |
| --- | --- |
| Drag, left and right keys, A / D or Q / E | Look around |
| Tap the road, W / S or up / down | Move between panorama viewpoints |
| Walk west / Walk east | Tour all the stops in sequence |
| Map or dots | Go directly to an address. The link updates with the stop, e.g. [#2340](https://mrudula-nimmala.github.io/mapss-dc-1926/#2340) |
| House number or house file | Read records or walk to the entrance |
| 2300 S Street | Enter the separate Hoover House interior study |
| Photos | Compare archive images and colour studies |
| Free walk | Click a path, use WASD or hold arrow controls for unrestricted movement along the modelled street. Choose 360° to return. |

## How to read the evidence

The [16 gallery records](studies/Sources.csv), [street evidence](studies/Street-evidence.md) and [panorama prompts](panoramas/Prompts.txt) document the new work. The [visual source index](S-Street-photo-sources.csv) gives the reference dates, credits and limitations. The [residence and ownership notes](S-Street-revised-evidence.csv) distinguish documented occupancy, architectural commissions and unverified household or title claims.

The reconstruction covers roughly 160 model metres. The Hoover reference is from 1920–21. The Wilson panorama draws on c. 1922 Armistice Day and 1924 funeral views matched to the earlier address photograph. The 3D model includes a later 1964 Wilson reference. The shared Myers and Textile Museum photograph is from 1973. Four other street fronts are estimates informed by a neighbourhood aerial, a rear drawing or architectural descriptions. The viewer follows the National Register numbering for the museum pair and flags alternate addresses.

AI-generated colour, interiors, people, vehicles, landscaping and some architectural details are illustrative. Consult the linked records for research. The [street image notes](Street-Photos/Prompts.txt), [material notes](Street-Photos/360-material-prompts.txt) and [Hoover studies](Hoover-Views/Prompts.txt) document the image generation process. Check the source collections' rights statements before reusing archival materials.

## Project layout

- The panorama viewer opens at the root. The continuous street is available at `walk.html`. The viewer files in `src/` contain the current viewer, historical records, 3D scene and navigation.
- `assets/street.glb` provides the street base. `src/relief.js` places the house and garden textures from `panoramas/` on 3D surfaces. `Street-Photos/` and `Hoover-Views/` supply images and textures.
- `S-Street-Earth.html` opens the gallery. `Hoover-Earth.html` opens the house study. Earlier standalone viewers remain available for context.
- `S-Street-Photo-Earth.glb`, `Hoover-1926.glb` and `Hoover-1926.kmz` are separate exports. Google Earth is optional.
- Three.js is distributed under the [MIT licence](vendor/LICENSE).

Run `node tests/panoramas.cjs` to check panorama order, address and asset links. Run `node tests/routes.cjs` to check the 342 routes between the street endpoints, starting position, eight viewpoints and eight approaches. Run `node tests/free-walk.cjs` to check all ten panorama textures, house targets and full-length camera travel in both directions. The tests use Node.js and the included Three.js library.

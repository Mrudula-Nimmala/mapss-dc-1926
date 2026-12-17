# S Street NW, Washington, DC · 1926

A MAPSS research project exploring the 2300 block of S Street NW in an interactive 3D reconstruction. Walk the block, look around in 360°, and open a house file to compare a colour interpretation with archival material.

![AI-generated view looking west from the Hoover end of S Street](Street-Photos/west.png)

*AI-generated winter street study. The illustration above is a still from the gallery. The interactive walk renders the street in WebGL.*

## Run locally

Clone or download the repository. From its root, start a static server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the walk](http://127.0.0.1:8000/) in a browser with WebGL enabled. The 3D assets and Three.js are included. The walk loads its model over HTTP. External archive links need internet access.

| Control | Action |
| --- | --- |
| Drag or use Q / E | Look around |
| Click a path, use WASD or hold the on-screen arrows | Walk |
| Walk west / Walk east | Follow the street automatically |
| Map or Visit a house | Approach any of the eight buildings |
| House number or façade | Open records, view the front or approach the steps |
| 2300 S Street | Enter the separate Hoover House interior study |
| Photos | Browse the colour studies and archival comparisons |

## How to read the evidence

The [visual source index](S-Street-photo-sources.csv) gives the reference dates, credits and limitations. The [residence and ownership notes](S-Street-revised-evidence.csv) distinguish documented occupancy, architectural commissions and unverified household or title claims.

The reconstruction covers roughly 160 model metres. The Hoover reference is from 1920–21. The Wilson reference is from 1964 and the shared Myers and Textile Museum photograph is from 1973. Four other street fronts are estimates informed by a neighbourhood aerial, a rear drawing or architectural descriptions. The viewer follows the National Register numbering for the museum pair and flags alternate addresses.

AI-generated colour, interiors, people, vehicles, landscaping and some architectural details are illustrative. Consult the linked records for research. The [street image notes](Street-Photos/Prompts.txt), [material notes](Street-Photos/360-material-prompts.txt) and [Hoover studies](Hoover-Views/Prompts.txt) document the image generation process. Check the source collections' rights statements before reusing archival materials.

## Project layout

- `index.html` and `src/` contain the current viewer, historical records, 3D scene and navigation.
- `assets/street.glb` is the walking model. `Street-Photos/` and `Hoover-Views/` supply images and textures.
- `S-Street-Earth.html` opens the gallery. `Hoover-Earth.html` opens the house study. Earlier standalone viewers remain available for context.
- `S-Street-Photo-Earth.glb`, `Hoover-1926.glb` and `Hoover-1926.kmz` are separate exports. Google Earth is optional.
- Three.js is distributed under the [MIT licence](vendor/LICENSE).

Run `node tests/routes.cjs` to check the 342 routes between the street endpoints, starting position, eight viewpoints and eight approaches. The tests use Node.js built-ins.

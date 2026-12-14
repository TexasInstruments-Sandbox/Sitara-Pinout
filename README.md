# Sitara Pinout Explorer

Choose a board, open an expansion header and select a contact to see its board signal, GPIO, processor ball and available mux modes. The catalog covers the ten [Texas Instruments](https://armbian.com/vendors/ti) and five [BeagleBoard](https://armbian.com/vendors/beagleboard) models listed by Armbian at the time of the initial release. It contains 66 connector maps and 1,238 contact positions.

## Using the explorer

* Filter the catalog by vendor or search by board name or SoC. Armbian calls the SK-AM62P-LP the SK-AM62P.
* Use the header menu to switch connectors. The red outline locates the connector on the board. Zoom for a closer look and drag to pan. Some headers on the SK-AM68 are hidden by the fan, so the photograph marks the CAN group.
* The diagram uses connector numbering. Read the orientation note for the selected header before matching it to the photo. Select a signal group to highlight the primary labels. Search checks every header on the board, including mux functions. Try `J3.3`, `GPIO0_44`, `K24` or `UART4_TXD` on the SK-AM62B.
* Select a pin, use the arrow keys to move spatially or use Previous and Next for connector order. Share copies a direct link such as `#sk-am62b/J3/3`. Print formats the selected header for landscape printing. Board documentation links to a printable SVG locator and the underlying sources.
* On the BeagleY-AI, HAT aliases correspond to the numbering in the [reference tool](https://pinout.beagley.ai). The GPIO field shows the actual Sitara line.

## Hardware scope

The catalog maps the expansion and auxiliary headers identified in each board file. It does not cover every connector or test point. The site is a static reference and cannot read the active Linux pin configuration. Processor mux functions depend on software, board routing, switches, buffers, shared pads and the fitted components. Check the schematic and voltage limits for your exact revision before connecting hardware. Photos can show earlier revisions. No physical boards were used for electrical validation.

The per-board files in [src/data](src/data) cite the relevant TI or BeagleBoard guides, schematics, PCB data and processor datasheets. Notes flag discrepancies such as SK-AM62B J3 pin 15 and the optional routing on SK-AM62-LP. Use the revision in the linked source when reconciling a difference. The diagram includes the extended P9 positions on BeagleBone AI-64 and the 5 × 30 matrix on TMDS64EVM J2.

## Development and deployment

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The site has relative asset paths and hash routes, so it works under a GitHub Pages project path or at the root of a Pages host. The [workflow](.github/workflows/pages.yml) builds and tests pushes to main, then deploys only `dist/` using GitHub Pages. The deployment environment records the current URL.

The source of truth for each board is one JSON file named with its Armbian slug. Header layouts are `odd-even` (consecutive pairs), `sequential` (down one side and up the other), `single` or `matrix`. Pin identifiers are numbers or literal contact IDs. Update [the catalog order](src/model.js), the board data tests and the image records when adding hardware.

## Graphics and credits

Catalog thumbnails are local WebP versions of [Armbian board images](https://github.com/armbian/armbian.github.io/tree/851a055501e8c82b694e725ae2a9620ec50bf5da/board-images) served by Armbian at `/api/v1/images/boards/480/<slug>.png`. The board view uses TI and BeagleBoard product photography and Armbian photos of SK-AM68 and SK-AM69. The BeagleBadge rear view is a rendering of the v1.0 PCB silkscreen and mask from [BeagleBoard’s Gerber files](https://github.com/beagleboard/BeagleBadge/tree/913d7402e97a5b6f7b6fb2332bcc9b7b52c6a5e1/design/gerber). Image credits, source sizes, SHA-256 hashes and normalized connector rectangles are in [src/photos.json](src/photos.json). Source images and trademarks remain the property of their respective owners.

Board maps and the chip mark use [Sitara Graphics Skill](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/sitara-board-explorer). To regenerate the standalone SVGs, install Python 3.11+ and libwebp's `dwebp`, then run the following with the skill repository checkout.

```sh
python3 scripts/guides.py ../Sitara-Graphics-Skill
```

The script checks the image identities, runs the skill's manifest validator and SVG renderer, then embeds the corresponding WebP in each map. The generated maps are committed, so deployment requires neither the skill nor the image tools.

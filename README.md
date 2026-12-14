# Sitara Pinout Explorer

[Open the public explorer](https://texasinstruments-sandbox.github.io/Sitara-Pinout/). Choose a board, open an expansion header and select a contact to see its board signal, GPIO, processor ball and available mux modes.

The catalog lists **88 products**. Of these, **42 have published pinouts** spanning 52 board, module and carrier configurations. The 221 connector maps cover 7,362 contact positions, counting a shared carrier once per configuration.

* The original set includes ten [Texas Instruments](https://armbian.com/vendors/ti) boards and five [BeagleBoard](https://armbian.com/vendors/beagleboard) boards from Armbian.
* The [SOM Explorer catalog](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/data/soms.json) contributes 78 products from 28 partners, including those same five BeagleBoard boards. Of the 78, 32 have published pinouts. The new maps cover 21 of the 72 listed carrier combinations.
* [PLACEHOLDERS.md](PLACEHOLDERS.md) tracks all 46 products marked **Coming soon** and pending configurations for another 18 products. Each entry links to a starting reference for checking the hardware.

## Using the explorer

* With pending products included, the catalog shows Texas Instruments, BeagleBoard, PHYTEC, Toradex and TQ first. Other manufacturers appear alphabetically within the Registered, Preferred and Premium partner groups, in that order. The **SOM Explorer** tab opens [sitarasom.com](https://sitarasom.com/).
* Filter by manufacturer or search by board, processor or carrier. The catalog hides pending boards and carrier options by default. Use **Show coming soon** to include them and **Hide coming soon** to return to published pinouts. This setting also applies to the carrier menu inside a board. Armbian calls the SK-AM62P-LP the SK-AM62P.
* Choose a module or carrier on the product card. Use **Pinout** on the board page to change configurations. For example, switch between [Verdin AM62 with Yavia](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#verdin-am62-toradex-am62--yavia-carrier-board/J3/1) and [Verdin AM62 with Mallow](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#verdin-am62-toradex-am62--mallow-carrier-board/X10/7). Shared links include the selected configuration.
* Large connectors and some modules have a searchable contact list. Use the manufacturer's drawing to find the contact on the hardware. Only configurations with a useful connector photo or labeled layout and substantial pin coverage appear by default. This can be a single complete expansion header or module edge. Console-only, JTAG-only and sparse partial maps remain pending.
* On [PICO-AM62 CN13](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#pico-am62-aaeon-am62/CN13/1), the half-size slot faces left. Its key and pin 1 are near the bottom. The full-size CN12 faces the other way. The housings and contact order follow [AAEON’s manual](https://newdata.aaeon.com.tw/download/MANUAL/PICO-AM62%20Manual%202nd%20Ed.pdf#page=21).
* Photos, connector outlines, alternate modes and boot controls depend on the documentation available for each assembly. A missing voltage or mode means it has yet to be verified. A carrier image can show an example assembly.
* When both sides are available, use **Front** and **Back** to flip the board without losing the selected pin. The pin diagram follows the connector side. The locator returns to that side. PocketBeagle 2 opens on the back for P1 and P2. The SK-AM68 and SK-AM69 backs use the TI bottom assembly drawings.
* Select **Boot modes** to set the primary source, backup and clock independently, or toggle the physical switches. The bit strings begin at switch 1. A full preset changes the entire bank configuration. The clock field shows the ROM setting. The oscillator on each board is fixed. Nonmatching settings show a warning. Compare the PCB revision with the linked sources before making changes with power disconnected.
* On SK-AM69 choose the PROC154 E4 or E2B revision. On TMDS62LEVM, four-pin mode selects a complete boot configuration from SW3, assuming default eFuses. The Beagle boards show the effect of holding their designated button at power-on, or the fixed order on BeagleY-AI. These controls simulate hardware and cannot read or program it.
* Use the header menu to switch connectors. The red outline locates the connector on the board. Zoom for a closer look and drag to pan. Some headers on the SK-AM68 are hidden by the fan, so the photograph marks the CAN group.
* Board orientation stays fixed when switching connectors. TMDS64EVM is shown with Ethernet on the left and the ADC header J3 horizontal. On a narrow display scroll across the 30 columns of J2. Each diagram follows the contact layout in the top-down view. The angled SK-AM68 and SK-AM69 views retain their original orientation. Read the pin 1 note for these two boards. The BeagleBadge GPIO bank runs left to right across the top edge, with J28 occupying positions 1–15 and J27 occupying 16–30. On smaller screens scroll horizontally to follow the row. Earlier J27 and J28 links still resolve to the corresponding contact.
* Search for `JTAG` or open a debug header from the header menu. The 19 debug maps in the original Armbian set include ten cTI headers with an absent post at position 6, five Tag-Connect footprints with alignment holes, the two faces of BeagleBadge J29 and three CPLD programming headers. Check the target and VTref before attaching a probe. BeaglePlay J19 is the 1.8 V AM62 connector and J11 is the 3.3 V wireless MCU connector.
* Select a signal family to show matching functions on the header, including alternate modes on either processor ball. The badges below the selected pin list its primary family first, followed by its alternate families. Selecting a badge applies the same filter to the diagram. The header menu shows how many contacts match on each header. A plus sign on a signal label counts the other matches on that pin. Selecting UART on SK-AM62B J3 highlights 16 candidate contacts, including UART4_TXD on pin 3. A switch can prevent this function from reaching the connector.
* Select **PRU** to see direct programmable real-time unit I/O, including alternate GPI/GPO and R30/R31 functions. Try [PocketBeagle 2 P2.2](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#pocketbeagle2/P2/2). A PRU label on a board net alone does not establish an available mux function. PRU subsystem UART and PWM peripherals retain their own filters.
* Search checks every header on the board. Try `J3.3`, `GPIO0_44`, `K24`, `VDDSHV1` or `UART4_TXD` on SK-AM62B. For the BeagleBadge GPIO bank use a position number or schematic contact such as `J27.1`.
* Compare header voltage with the SoC supply bank and nominal pad voltage. For example, [SK-AM62B J3.22](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#sk-am62b/J3/22) has a 3.3 V connector and a 1.8 V VDDSHV1 pad. These values describe the documented assembly. Voltage ranges describe analog inputs. Check the device specifications for limits.
* Open **Mux modes** to compare functions by mode number. Each ball on a shared contact gets a separate column, as on [PocketBeagle 2 P2.1](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#pocketbeagle2/P2/1). Only drive one output on a shared contact. Dedicated ADC inputs and input-only GPIOs selected outside MUXMODE have their own rows.
* Select a pin, use the arrow keys to move spatially or use Previous and Next for connector order. Share copies a direct link such as `#sk-am62b/J3/3`. Print formats the selected header for landscape printing. Board documentation links to the underlying sources and, for the original Armbian set, a printable SVG locator.
* On the BeagleY-AI, HAT aliases correspond to the numbering in the [reference tool](https://pinout.beagley.ai). The GPIO field shows the actual Sitara line.

## Hardware scope

The catalog maps the expansion and auxiliary headers identified in each board file. It does not cover every connector or test point. The site is a static reference and cannot read the active Linux pin configuration. Processor mux functions depend on software, board routing, switches, buffers, shared pads and the fitted components. Check the schematic and voltage limits for your exact revision before connecting hardware. Photos can show earlier revisions. No physical boards were used for electrical validation.

The catalog excludes PRG modes that [TI identifies as unavailable on TDA4VM](https://www.ti.com/lit/ds/symlink/tda4vm.pdf#page=12) and the unsupported HyperLink mode on [AM68A](https://www.ti.com/lit/ds/symlink/am68a.pdf#page=7). Schematic net names are preserved.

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

The boot maps in [src/boot](src/boot) list sources for the switch mappings and button behavior. Presets use strings in printed switch order. The decoder tests cover preset values, primary, backup and clock independence, reversed wiring and fixed source selections.

Each original board has one JSON file named with its Armbian slug. Header layouts are `odd-even` (consecutive pairs), `sequential` (down one side and up the other), `parallel` (two rows numbered in the same direction), `single` or `matrix`. Pin identifiers are numbers or literal contact IDs. An optional `contact` preserves the original schematic identifier in a combined bank. Photo `turn` sets one fixed rotation in degrees for the entire face. Header `view` describes row order, axis and connector style. The `mux` and `additionalModes` maps hold numbered assignments. The `pads` map associates each function with its package ball, including fixed analog and input-only signals. Shared voltage and supply values are listed once, with distinct values separated by slashes in ball order. Update [the catalog order](src/model.js), the board data tests and the image records when adding hardware.

### Adding partner pinouts

1. Update [the partner catalog](src/partners/catalog.json). Use `boardId` to reuse an existing board. For a new product, list the module and each confirmed carrier as separate variants with stable IDs and source links. Leave `count` out while a map is pending and document the gap in `reason`.
2. Add [a map](src/partners/maps) named after the variant ID, cite the exact source and revision, and set the variant's `count` to the number of headers. Vite loads this file when the user opens the variant. Set `index` on headers that use contact lists. A saved map that needs more coverage or a better photo uses `draftCount` in place of `count`, with `needs` set to `coverage` or `photo`. Promote it after review by replacing `draftCount` with `count` and removing the pending fields.
3. Record photo credits and marker positions in [photos.json](src/partners/photos.json), thumbnail sources in the catalog and manufacturer artwork in [brands.json](src/partners/brands.json).
4. Run `npm run placeholders` and commit the updated tracker. Run `npm run build` to check contact IDs, routes, photo hashes, marker bounds, availability and the tracker.

## Graphics and credits

Partner sections use the [manufacturer logos](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/assets/logos/sources.json) and [official Texas Instruments partner badge artwork](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/assets/partner-badges/sources.json) distributed with SOM Explorer. Program levels reflect the linked catalog snapshot.

The [partner cutout manifest](scripts/partner-cutouts/sources.json) lists source hashes, masks and full-frame options for the [Sitara product photography renderer](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/sitara-product-photography). Pass the source image and listed options to `render_product.mjs` from the manifest directory with a fresh output directory. For PDF sources use the indicated embedded image. For the two PHYTEC line drawings use the recorded ink mask formula. Keep the full frame so the connector positions stay aligned. Export WebP with Sharp at quality 91 within 1440 × 1200 without enlarging, and at quality 89 within a transparent 480 × 270 canvas for the catalog.

Original catalog thumbnails are local WebP versions of [Armbian board images](https://github.com/armbian/armbian.github.io/tree/851a055501e8c82b694e725ae2a9620ec50bf5da/board-images) served by Armbian at `/api/v1/images/boards/480/<slug>.png`. The board view uses TI and BeagleBoard product photography and Armbian photos of SK-AM68 and SK-AM69. The BeagleBadge rear view is a rendering of the v1.0 PCB silkscreen and mask from [BeagleBoard’s Gerber files](https://github.com/beagleboard/BeagleBadge/tree/913d7402e97a5b6f7b6fb2332bcc9b7b52c6a5e1/design/gerber). Connector close-ups use the same calibrated photos. BeagleBadge uses the matching BeaglePlay PHS-4A Grove and WY-4539 Qwiic housings over the corresponding contact order. Image credits, source sizes, SHA-256 hashes and normalized connector rectangles are in [src/photos.json](src/photos.json) and [src/faces.json](src/faces.json). Source images and trademarks remain the property of their respective owners.

The catalog links to the manufacturers using the [Texas Instruments header artwork](https://www.ti.com/assets/js/@ticom/header-content/1.latest/en/js/header-responsive.js) and [BeagleBoard.org logo](https://www.beagleboard.org/app/themes/beagleboard-theme/resources/images/beagleboard-logo.svg). The section rules use the red and orange from the respective logos.

The original [PocketBeagle 2 back photo](https://raw.githubusercontent.com/beagleboard/pocketbeagle-2/be5f0a4a84b8279968722a813887cf7cae3e22ff/images/pocketbeagle2-back.jpg) has an opaque studio backdrop. Its [full-resolution outline](scripts/pocketbeagle2.path) is registered to the source SHA-256 in `src/photos.json`. To reproduce the transparent cutout, use the [Sitara product photography skill](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/sitara-product-photography) with its dependencies installed and a fresh output directory.

```sh
node ../Sitara-Graphics-Skill/skills/sitara-product-photography/scripts/render_product.mjs pocketbeagle2-back.jpg --outline scripts/pocketbeagle2.path --detail 875,755,1762,1114 --look natural --output cutout
```

The site uses that PNG resized proportionally to 1,600 pixels wide with Sharp and encoded as WebP at quality 91. When replacing a photo, verify the marker positions, update its hash in `src/photos.json` and regenerate the guides.

Opposite-side images use the same vendor references and transparency where available. For PocketBeagle 2, use the [front image](https://raw.githubusercontent.com/beagleboard/pocketbeagle-2/be5f0a4a84b8279968722a813887cf7cae3e22ff/images/pocketbeagle2-front.jpg), `--outline scripts/pocketbeagle2-front.path` and `--detail 562,598,1908,1192` in the command above. The interactive DIP sliders use the [EVM graphics renderer](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/evm-graphics). Regenerate the two states with `python3 scripts/switches.py ../Sitara-Graphics-Skill`.

Board maps and the chip mark use [Sitara Graphics Skill](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/sitara-board-explorer). To regenerate the standalone SVGs, install Python 3.11+ and libwebp's `dwebp`, then run the following with the skill repository checkout.

```sh
python3 scripts/guides.py ../Sitara-Graphics-Skill
```

The script checks the image identities, runs the skill's manifest validator and SVG renderer, then embeds the corresponding WebP in each map. The generated maps are committed, so deployment requires neither the skill nor the image tools.

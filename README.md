# Sitara Pinout Explorer

[Open the public explorer](https://texasinstruments-sandbox.github.io/Sitara-Pinout/). Choose a board, open an expansion header and select a contact to see its board signal, GPIO, processor ball and available mux modes.

The catalog lists **90 products**. The **21 published pinouts** cover 100 connectors and 2,002 contacts. BeagleBone Black and Black Industrial share a pinout, giving 22 selectable board versions.

* The original set includes ten [Texas Instruments](https://armbian.com/vendors/ti) boards and five [BeagleBoard](https://armbian.com/vendors/beagleboard) boards from Armbian.
* [SK-AM62A-LP](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#sk-am62a/J3/22), the original [PocketBeagle](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#pocketbeagle/P1/2) and the original [BeagleBone AI](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#beaglebone-ai/P9/11) extend the Armbian list.
* The [SOM Explorer catalog](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/data/soms.json) covers 78 entries from 28 partners, including those same five BeagleBoard boards. The other published pinouts are BeagleBone Black, InHand Mo 62A and InHand Mo 68A.
* [PLACEHOLDERS.md](PLACEHOLDERS.md) tracks 69 products marked **Coming soon**. It lists the main blocker for each of 141 pending configurations, including all 72 carrier options.

## Using the explorer

* With pending products included, the catalog shows Texas Instruments, BeagleBoard, PHYTEC, Toradex and TQ first. Other manufacturers appear alphabetically within the Registered, Preferred and Premium partner groups, in that order. The **SOM Explorer** tab opens [sitarasom.com](https://sitarasom.com/).
* Filter by manufacturer or search by board, processor or carrier. The catalog hides pending boards and carrier options by default. Use **Show coming soon** to include them and **Hide coming soon** to return to published pinouts. This setting also applies to the carrier menu inside a board. Armbian calls the SK-AM62P-LP the SK-AM62P.
* With **Show coming soon** enabled, use the card menu to inspect individual module and carrier options. Gray cards have no pinout link. Old links to a deferred configuration show the reason it is pending.
* Each published board has an identifiable thumbnail, a useful board photo and physical diagrams for every mapped connector. A complete expansion header can qualify. A contact list, debug connector or serial console alone cannot.
* Photos, connector outlines, alternate modes and boot controls depend on the documentation available for each assembly. A missing voltage or mode means it has yet to be verified. A carrier image can show an example assembly.
* When both sides are available, use **Front** and **Back** to flip the board without losing the selected pin. The pin diagram follows the connector side. The locator returns to that side. PocketBeagle 2 opens on the back for P1 and P2. The SK-AM68 and SK-AM69 backs use the TI bottom assembly drawings.
* Select **Boot modes** to set the primary source, backup and clock independently, or toggle the physical switches. The bit strings begin at switch 1. A full preset changes the entire bank configuration. The clock field shows the ROM setting. The oscillator on each board is fixed. Nonmatching settings show a warning. Compare the PCB revision with the linked sources before making changes with power disconnected.
* On BeagleBone Black, choose **Standard** or **Industrial** to see the corresponding board photos, boot button and documentation. Switching versions keeps your header and contact selected. Existing Industrial URLs still work.
* On SK-AM69 choose the PROC154 E4 or E2B revision. On TMDS62LEVM, four-pin mode selects a complete boot configuration from SW3, assuming default eFuses. The Beagle boards show the effect of holding their designated button at power-on, or the fixed order on BeagleY-AI, BeagleBone AI and PocketBeagle. These controls simulate hardware and cannot read or program it.
* Use the header menu to switch connectors. The red outline locates the connector on the board. Zoom for a closer look and drag to pan. On [SK-AM68](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#sk-am68/J1) the fan partly obscures the CAN headers. The photo marks the group and the interactive top view identifies J1, J2, J5 and J6 using sheet 1 of PROC125E2_ASSY in [TI’s design files](https://www.ti.com/lit/zip/SPRR463).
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

On [SK-AM62A-LP](https://www.ti.com/tool/SK-AM62A-LP), the [PROC135A design package](https://www.ti.com/lit/zip/SPRR491) resolves two differences from the user guide. R52 is unpopulated, so J3.30 is isolated from GPIO0_32. R89 connects D7 to J8.10 while R88 leaves J8.5 on the wake circuit. SW2 and SW3 both start with switch 1 on the right and ON pointing down.

The [original PocketBeagle](https://docs.beagleboard.org/boards/pocketbeagle/ch07.html) uses two rows of plated holes per header and seven staggered JTAG pads on the back. P1.9 and P1.11 can carry UART3 through the USB PHY. The original [BeagleBone AI Rev A2](https://github.com/beagleboard/beaglebone-ai/blob/819b6268c33ed85f1030205eea24a68261d30681/BeagleBone-AI_RevA2_sch.pdf) has two cape headers, a buffered JST ZH console and an unpopulated P2 JTAG footprint. Its analog inputs connect to an external STMPE811.

## Processor mux coverage

Counting the shared Black pinout once, **1,273 signal contacts** have numbered processor functions. The remaining signal contacts include 18 dedicated connections and 107 board or auxiliary-device signals. Power, ground and disconnected contacts are excluded. A shared contact counts once, even if two balls reach it.

* On [Mo 62A J6 pin 7](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#mo-62a-inhand-am62a/J6/7), ball K17 provides GPIO0_39 in mode 7 and UART6_TXD in mode 3. On [Mo 68A J11 pin 7](https://texasinstruments-sandbox.github.io/Sitara-Pinout/#mo-68a-inhand-am68/J11/7), Y25 provides GPIO0_30 in mode 7 and UART3_TXD in mode 11.
* The signal row shows the setting for the named function when it can be identified. Mux modes highlights that function, or the functions matching the selected filter. Search results include the mode for a matching function. A mode number does not report the current pin configuration.
* [The pending-board tracker](PLACEHOLDERS.md) counts numbered contacts on draft maps. Missing numbers can indicate fixed signals, external devices, conflicting documentation or missing routing data. A count alone cannot qualify a map for publication.

### Verifying a new pinout

1. Trace the connector through any carrier and module to the processor ball using the board references. Check both the package and the fitted device variant. Keep the connector signal, contact number and processor ball separate. Retain routing constraints in the pin notes.
2. The [processor tables](src/processors) contain numbered functions from the linked TI pin attributes tables. The table key selects the package. For example, `am62` uses ALW and `am62-amc` uses AMC with PRU functions omitted. The SK-AM62-LP uses the AMC table. Octavo's AMC coordinates represent the equivalent discrete package. AM62x PRU availability depends on the fitted feature code.
3. For a partner map, set `processor` to the table filename without the extension. [The loader](src/processor.js) resolves documented single-ball contacts when the map is opened. The explorer never infers a ball from a connector name. Explicit assignments handle board-specific routing and shared balls. Use `muxSignal` when a verified function has a different name from its header label. Use `fixed` for a dedicated ball with no numbered function.
4. Check [the processor tests](test/processor.test.js) before publishing. They compare every listed mode, including duplicate mode numbers and both sides of a shared contact. Review board-level signals without a numbered mode separately. Run `npm run placeholders` after changing draft data.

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

Each TI and BeagleBoard file in `src/data` uses its stable URL identifier. Set `armbian` to `false` for boards without a corresponding Armbian page. Header layouts are `odd-even` (consecutive pairs), `sequential` (down one side and up the other), `parallel` (two rows numbered in the same direction), `single` or `matrix`. Pin identifiers are numbers or literal contact IDs. An optional `contact` preserves the original schematic identifier in a combined bank. Photo `turn` sets one fixed rotation in degrees for the entire face. Header `view` describes row order, axis and connector style. The `mux` and `additionalModes` maps hold numbered assignments. The optional `phyFunctions` list records USB PHY routes that have no separate pad mux number. The `pads` map associates each function with its package ball, including fixed analog and input-only signals. Shared voltage and supply values are listed once, with distinct values separated by slashes in ball order. Update [the catalog order](src/model.js), the board data tests and the image records when adding hardware.

### Adding partner pinouts

Include connectors intended for external signals or debugging. Exclude banks used primarily for routing or configuration jumpers, even if the schematic names signals on both sides. For an expansion header with shared jumper positions, keep the physical numbering intact and note which positions are shared. Check the designator against the specific carrier revision.

1. Update [the partner catalog](src/partners/catalog.json). Use `boardId` to reuse an existing board. For a new product, list the module and each confirmed carrier as separate variants with stable IDs and source links. Leave `count` out while a map is pending and document the gap in `reason`.
2. Add [a map](src/partners/maps) named after the variant ID and cite the exact source and revision. Set `draftCount` to the number of mapped connectors. Record the main blocker under `needs` (`coverage`, `diagram`, `photo` or `thumbnail`) and describe the remaining work in `reason`. Contact lists marked `index` stay in draft.
3. Record photo credits and marker positions in [photos.json](src/partners/photos.json), thumbnail sources in the catalog and manufacturer artwork in [brands.json](src/partners/brands.json). Review each carrier separately. Check that the thumbnail reads clearly at card size and that the full photo shows the correct assembly and connector faces. Reject blurry, distant, heavily annotated or obscured views.
4. To preview a candidate locally, replace `draftCount` with `count` and remove the pending fields. Check every locator, housing, key, pin 1 and row direction against the board documentation on desktop and mobile. Restore draft status if any connector fails.
5. Run `npm run placeholders` and `npm test`. The [visual review record](test/reviewed-visuals.json) tracks each published configuration by a hash of the thumbnail, board images, marker positions, diagram layout and contact order. After visual review, copy the changed entry from the test’s actual output into the record and update the coverage totals. Run `npm run build` before publishing.

## Graphics and credits

Partner sections use the [manufacturer logos](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/assets/logos/sources.json) and [official Texas Instruments partner badge artwork](https://github.com/TexasInstruments-Sandbox/SOM-Explorer/blob/3acd06622e9c97e84b804b6c3f848a3bf5cf95f0/assets/partner-badges/sources.json) distributed with SOM Explorer. Program levels reflect the linked catalog snapshot.

The [partner cutout manifest](scripts/partner-cutouts/sources.json) lists source hashes, masks and full-frame options for the [Sitara product photography renderer](https://github.com/TexasInstruments-Sandbox/Sitara-Graphics-Skill/tree/dfe7347568ab868f2486ed2b38b88b0e846c5c35/skills/sitara-product-photography). Pass the source image and listed options to `render_product.mjs` from the manifest directory with a fresh output directory. For PDF sources use the indicated embedded image. For the two PHYTEC line drawings use the recorded ink mask formula. Keep the full frame so the connector positions stay aligned. Export WebP with Sharp at quality 91 within 1440 × 1200 without enlarging, and at quality 89 within a transparent 480 × 270 canvas for the catalog.

Original catalog thumbnails are local WebP versions of [Armbian board images](https://github.com/armbian/armbian.github.io/tree/851a055501e8c82b694e725ae2a9620ec50bf5da/board-images) served by Armbian at `/api/v1/images/boards/480/<slug>.png`. The board view uses TI and BeagleBoard product photography and Armbian photos of SK-AM68 and SK-AM69. The BeagleBadge rear view is a rendering of the v1.0 PCB silkscreen and mask from [BeagleBoard’s Gerber files](https://github.com/beagleboard/BeagleBadge/tree/913d7402e97a5b6f7b6fb2332bcc9b7b52c6a5e1/design/gerber). Connector close-ups use the same calibrated photos. BeagleBadge uses the matching BeaglePlay PHS-4A Grove and WY-4539 Qwiic housings over the corresponding contact order. Image credits, source sizes, SHA-256 hashes and normalized connector rectangles are in [src/photos.json](src/photos.json) and [src/faces.json](src/faces.json). Source images and trademarks remain the property of their respective owners.

The catalog links to the manufacturers using the [Texas Instruments header artwork](https://www.ti.com/assets/js/@ticom/header-content/1.latest/en/js/header-responsive.js) and [BeagleBoard.org logo](https://www.beagleboard.org/app/themes/beagleboard-theme/resources/images/beagleboard-logo.svg). The section rules use the red and orange from the respective logos.

The original PocketBeagle and BeagleBone AI use the source photographs recorded in [photos.json](src/photos.json). The rear PocketBeagle outline in `scripts/pocketbeagle-rear.path` includes the expansion holes. BeagleBone AI uses the front, rear and angle outlines in `scripts/beaglebone-ai-*.path`. After masking, level the front clockwise by 24.9° and the rear by 13.45° and trim the transparent edges. The catalog uses [BeagleBoard’s angled AI photo](https://docs.beagleboard.org/_images/BB_AI_beautyangle.jpg) and [TI’s angled SK-AM62A-LP image](https://dam.ti.com/transform/1e6d6dbc-f9a3-4c03-a73c-47420a0565ee/sk-am62a-lp-angled-png).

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

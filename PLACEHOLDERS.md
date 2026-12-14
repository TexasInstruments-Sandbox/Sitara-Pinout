# Pinout coverage backlog

Generated from [the product catalog](src/partners/catalog.json) with `npm run placeholders`. Update the catalog first. The tests check that this list stays in sync.

25 products have only “Coming soon” entries. Another 16 have a working pinout alongside a pending module or carrier option. Each link opens a starting reference for verification.

A pending entry means this project has not verified the individual contacts. Additional documents may be available from the manufacturer.

## Products with no published maps

| Manufacturer | Product | Configuration | What still needs verification |
| --- | --- | --- | --- |
| BeagleBoard | BeagleMod-AM62 | [Board or module](<https://www.beagleboard.org/boards/beaglemod-am62>) | The AM62-MQ4-16 is a solder-down OSM Size-M module. Connector assignments depend on the carrier board. No verified carrier pin map is available. |
| Phytec | phyCORE-AM62x-DSC | [Board or module](<https://www.phytec.com/product/phycore-am62x/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCORE-AM68A | [Module only](<https://www.phytec.com/product/phycore-am68a/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCORE-AM68A | [phyBOARD-AM68Ax (PBA-C-27-001.A1)](<https://phytec.com/products/phyboard-am68ax-development-kit>) | Verify the connector numbers and signals for this carrier revision. |
| Phytec | PHYFLEX-AM62L | [Module only](<https://www.phytec.eu/en/produkte/system-on-modules/phyflex-am62lx-fpsc/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | PHYFLEX-AM62L | [phyFLEX-Libra](<https://www.phytec.de/produkte/development-kits/phyflex-am62l-fpsc-kit/>) | Verify the connector numbers and signals for this carrier revision. |
| Beacon Embedded | BEACON-AM62L | [Board or module](<https://beaconembedded.com/project/am62l-som/>) | Individual module contact assignments have not been verified. |
| BytesAtWork | byteENGINE AM62L OSM | [Module only](<https://bytewiki.readthedocs.io/en/latest/som/am62l_osm.html>) | The module pinout workbook requires vendor access. |
| BytesAtWork | byteENGINE AM62L OSM | [byteDEVKIT OSM AM62L](<https://bytewiki.readthedocs.io/en/latest/devkit/bytedevkit_osm_am62l.html>) | The AM62L OSM-S module is soldered to this board. Confirm header assignments in the carrier documentation. |
| BytesAtWork | byteENGINE AM62P54 | [Board or module](<https://bytesatwork.io/en/shop/produkte/700719-byteENGINE-AM62P54.php>) | Individual module contact assignments have not been verified. |
| Conclusive Engineering | RCHD-AM62 | [Board or module](<https://conclusive.atlassian.net/wiki/spaces/CW/pages/66879519/RCHD-AM62>) | Individual module contact assignments have not been verified. |
| Engicam | i.Core-AM62x | [C.Touch 3.0](<https://www.engicam.com/vis-prod/102905/ctouch-carrier-board-30>) | The vendor lists this carrier for i.Core AM62x. Header contacts have not been verified. |
| Engicam | i.Core-AM62x | [C.Touch 3.1](<https://www.engicam.com/vis-prod/103292/ctouch-31>) | The vendor lists this carrier for i.Core AM62x. Header contacts have not been verified. |
| Engicam | i.Core-AM62x | [EDIMM 2.0 Starter Kit](<https://www.engicam.com/vis-prod/101366/EDIMM-2-0-STARTER-KIT-EDIMM-2-0-Form-Factor-Capacitive-Evaluation-Board>) | The vendor lists this carrier for i.Core AM62x. Header contacts have not been verified. |
| Engicam | i.Core-AM62x | [Module only](<https://www.ti.com/tool/ENGCM-3P-ICORE-AM62X>) | Individual module contact assignments have not been verified. |
| HZHYTECH | HZ-CORE-AM62X | [Module only](<https://www.ti.com/tool/HZHYT-3P-HZ-CORE-AM62X>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| HZHYTECH | HZ-CORE-AM62X | [HZ-KIT-AM62X](<https://www.ti.com/tool/HZHYT-3P-HZ-CORE-AM62X>) | Verify the connector numbers and signals for this carrier revision. |
| Iesy | OSM-LF-AM62 | [Board or module](<https://www.ti.com/tool/IESY-3P-OSM-LF-AM62>) | Individual module contact assignments have not been verified. |
| Kontron | SMARC-sAM67 | [Board or module](<https://www.kontron.com/landingpages/cn/products/smarc-sam67/p186374>) | SMARC contact functions have not been confirmed for this module. |
| MYIR | MYC-YM62LX | [Module only](<https://www.myirtech.com/list.asp?id=844>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| MYIR | MYC-YM62LX | [MYD-YM62LX](<https://www.myirtech.com/list.asp?id=844>) | Verify the connector numbers and signals for this carrier revision. |
| Octavo | OSD62X | [Board or module](<https://octavosystems.com/octavo_products/osd62x/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Technexion | AXON-AM62X | [Board or module](<https://www.ti.com/tool/TECHN-3P-SOM-AXON-AM62>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Technexion | ROVY-4VM | [Module only](<https://www.ti.com/content/dam/videos/external-videos/en-us/10/3816841626001/build-cost-effective-robots-faster-rovy-4vm.mp4/subassets/build-cost-effective-robots-faster-rovy-4vm-presentation.pdf>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Technexion | ROVY-4VM | [ROVY-EVM](<https://www.ti.com/content/dam/videos/external-videos/en-us/10/3816841626001/build-cost-effective-robots-faster-rovy-4vm.mp4/subassets/build-cost-effective-robots-faster-rovy-4vm-presentation.pdf>) | Verify the connector numbers and signals for this carrier revision. |
| Tessolve | M2A-AM62XX | [Module only](<https://www.tessolve.com/wp-content/uploads/2023/01/TI-Module-Datasheet.pdf>) | SMARC 2.1 module. The product brief does not specify individual contacts. |
| Tessolve | M2A-AM62XX | [TI AM62x Application Board](<https://www.tessolve.com/wp-content/uploads/2023/01/TI-Module-Datasheet.pdf#page=3>) | Tessolve documents the carrier interfaces without individual pin assignments. |
| Tronlong | SOM-AM335 | [Module only](<https://www.tronlong.com/productinfo123.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Tronlong | SOM-AM335 | [TL335x-EVM-S](<https://www.tronlong.com/productinfo124.html>) | Verify the connector numbers and signals for this carrier revision. |
| Tronlong | SOM-AM437 | [Module only](<https://www.tronlong.com/productinfo117.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Tronlong | SOM-AM437 | [TL437x-EVM](<https://www.tronlong.com/productinfo117.html>) | Verify the connector numbers and signals for this carrier revision. |
| Tronlong | SOM-TL62Lx | [Module only](<https://www.tronlong.com/productinfo267.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Tronlong | SOM-TL62Lx | [TL62Lx-MiniEVM](<https://www.tronlong.com/upload/download/TL62Lx-MiniEVM%E5%B7%A5%E4%B8%9A%E8%AF%84%E4%BC%B0%E6%9D%BF%E8%A7%84%E6%A0%BC%E4%B9%A6.pdf>) | Verify the connector numbers and signals for this carrier revision. |
| Tronlong | SOM-TL62X | [Module only](<https://www.tronlong.com/index.php/productinfo174.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Tronlong | SOM-TL62X | [TL62x-EVM](<https://www.tronlong.com/upload/download/TL62x-EVM%E5%B7%A5%E4%B8%9A%E8%AF%84%E4%BC%B0%E6%9D%BF%E8%A7%84%E6%A0%BC%E4%B9%A6.pdf>) | Verify the connector numbers and signals for this carrier revision. |
| Tronlong | SOM-TL64x | [Module only](<https://www.tronlong.com/productinfo182.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Tronlong | SOM-TL64x | [TL64x-EVM](<https://www.tronlong.com/upload/download/TL64x-EVM%E5%B7%A5%E4%B8%9A%E8%AF%84%E4%BC%B0%E6%9D%BF%E8%A7%84%E6%A0%BC%E4%B9%A6.pdf>) | Verify the connector numbers and signals for this carrier revision. |
| Vanteon | VANWS-VGATEWAY | [Board or module](<https://vanteon.com/vgateway/>) | Individual module contact assignments have not been verified. |
| iWave | iG-G69M | [Module only](<https://iwave-global.com/product/ti-am62lx-size-sf-osm/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| iWave | iG-G69M | [AM62Lx SBC](<https://iwave-global.com/wp-content/uploads/2025/06/TI-AM62ALx-SBC_Brochure_R1.0.pdf>) | Verify the connector numbers and signals for this carrier revision. |
| iWave | iW-RainboW-G55M | [Module only](<https://www.iwavesystems.com/product/ti-am62ax-based-osm-lf-module/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| iWave | iW-RainboW-G55M | [TI AM62Ax OSM Development Kit](<https://www.iwavesystems.com/wp-content/uploads/2023/09/TI-AM62Ax-OSM-LF-Module_Brochure_R1.1.pdf>) | Verify the connector numbers and signals for this carrier revision. |

## Pending options on supported products

| Manufacturer | Product | Configuration | What still needs verification |
| --- | --- | --- | --- |
| Phytec | phyCore-AM335x | [PCM-953.A3](<https://phytec.com/products/phycore-am335x-development-kit>) | Verify the connector numbers and signals for this carrier revision. |
| Phytec | phyCore-AM57x | [PCM-948.A6](<https://phytec.com/products/phycore-am57x-development-kit>) | Verify the connector numbers and signals for this carrier revision. |
| Phytec | phyCore-AM62A | [Module only](<https://www.phytec.com/product/phycore-am62a/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCORE-AM62P | [Module only](<https://www.phytec.com/product/phycore-am62px/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCORE-AM62x | [Module only](<https://www.phytec.com/product/phycore-am62x/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCore-AM64x | [Module only](<https://www.phytec.com/product/phycore-am64x/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyCORE-AM67x | [Module only](<https://www.phytec.com/product/phycore-am67x/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Phytec | phyFLEX-AM62P | [Module only](<https://www.phytec.com/product/phyflex-am62px/>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Toradex | AQUILA-AM69 | [Lotus Carrier Board](<https://developer.toradex.com/hardware/aquila-som-family/carrier-boards/lotus-carrier-board/>) | Toradex identifies Lotus as an Aquila carrier. Its public block diagram does not assign individual header contacts. |
| Forlinx | FET6254-C | [Module only](<https://www.forlinx.net/product/am625x-system-on-module-127.html>) | Verify the contact assignments against a manufacturer pin table or schematic. |
| Kontron | OSM-S AM62L | [Module only](<https://www.kontron.com/en/products/som-osm-s-am62l/p189468>) | Individual module contact assignments have not been verified. |
| MYIR | MYC-YM62X | [MYD-YM62X](<https://www.myirtech.com/list.asp?id=730>) | Verify the connector numbers and signals for this carrier revision. |
| WEATHINK | WTC-AM6254S | [AM6254 Industrial Evaluation Kit](<https://www.weathink.cn/products/hexinban/11.html>) | Verify the connector numbers and signals for this carrier revision. |
| Ezurio | CarbonAM62 | [Module only](<https://www.ezurio.com/system-on-module/osm-som/carbon-am62-osm-mf-som>) | Module land assignment not verified. Choose the OSM evaluation kit to view carrier contacts. |
| Ezurio | CarbonAM62L | [Module only](<https://www.ezurio.com/product/carbon-am62l-osm-sf-som>) | Module land assignment not verified. Choose the OSM evaluation kit to view carrier contacts. |
| Ezurio | CarbonAM67 | [Module only](<https://www.ezurio.com/system-on-module/osm-som/carbon-am67-som>) | Module land assignment not verified. Choose the OSM evaluation kit to view carrier contacts. |

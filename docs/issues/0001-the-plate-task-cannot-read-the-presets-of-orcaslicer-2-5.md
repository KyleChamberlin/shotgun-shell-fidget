# 1. The plate task cannot read the presets of OrcaSlicer 2.5

**Where:** `presetReader` in `scripts/orca.ts`, used by `mise run print:plate`.

**Wrong:** OrcaSlicer 2.5 packs the presets of each maker into one binary `.opc` file. The reader looks for JSON files,
so every plate stops with "OrcaSlicer has no process preset called ...". Plates are made from the settings inside an
older project for now, with a script in `out/draft`.

**Wanted:** Read the `.opc` files; OrcaSlicer describes them in
[preset-cache.md](https://github.com/OrcaSlicer/OrcaSlicer/blob/main/docs/HLSD/preset-cache.md). Let a part ask for its
own infill too, because the shells need 100%.

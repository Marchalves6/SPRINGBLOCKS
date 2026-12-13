# Spring Blocks

A block editor for Spring (the iOS 4.1-style Android launcher) that exports `.sapp` apps.

    npm install
    npm run dev        # open the address Vite prints

* ~290 Spring blocks + the standard Blockly ones (logic, loops, math, text, lists, colour, variables, functions).
* `Export .sapp` builds the zip in the browser: `app.json`, `main.js`, `icon.png` (114x114), `launch.png` (640x960),
  your files in `assets/` and `scripts/`, and an optional `gamecenter.json`.
* The editor works out `minSpring`, permissions and network hosts from your blocks (same rules as `spring_pack.py`).
* Check an export with the SDK: `python tools/spring_pack.py check MyApp.sapp`.

Source layout: `src/blocks/*.js` hold the blocks (one `blk(...)` call each: layout + generator),
`src/toolbox.js` the categories, `src/export.js` the packaging, `src/main.js` the editor UI.

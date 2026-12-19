# Build and verification

[← Back to the project](../README.md) · [Installation](INSTALL.md) · [Gallery](GALLERY.md)

## Requirements

- Node.js **20.9 or newer**.
- PowerShell **7** for packaging, verification, and scripted deployment.
- `npm install` for repository dependencies, including the native Canvas development dependency.

These requirements apply to development and the scripted installer. Installing the prebuilt effect ZIPs in SignalRGB does not require them.

## Build sequence

```powershell
npm install
npm run build:effects
npm run validate
npm test
npm run test:render
npm run sync:effects
npm run build:preview
.\build_packs.ps1
.\tools\verify_packs.ps1
```

`npm run test:render` generates the contact sheet and render report, as well as the current Music Studio scene sheet and thumbnails for Music, Cosmic, Liquid, Kinetic, and SynthWave. Run it before syncing and packaging when visuals change. The metadata validator and instrumented simulation need no third-party modules.

To exercise deployment and duplicate cleanup in temporary fixture folders:

```powershell
.\tools\test_deployment.ps1
```

The test saves its own backup manifests under the ignored local `artifacts/deployment-backup-*/` directory. It checks verified copies, original content backups, retired aliases, unrelated-file preservation, and repeat installation.

## Source map

| Path | Purpose |
| --- | --- |
| `effects.json` | Ten active studio names used by builds, preview, packaging, and deployment. |
| `retired-effects.json` | Old aliases and installed legacy names to archive during cleanup. |
| `src/music.js` and `tools/build_music.js` | Music renderer and genre settings. The order of tracks matches the scene switch. |
| `src/preview-player.js` | Local Web Audio playback and test beat embedded by the preview builder. |
| `src/studio-runtime.js` | Shared authoring source for Cosmic, Liquid, and Kinetic. |
| `tools/build_studios.js` | Studio definitions and controls; embeds the runtime into standalone HTML. |
| `src/synthwave-scenes.js` | Highway, arcade portal, and skyline extension. |
| `tools/build_synthwave.js` | Embeds the retro extension and separates scene and palette selection. |
| Root studio HTML files | Standalone effect outputs; older studios retain their authored source here. |
| `public/effects/` | Generated copies used by the optional bridge preview. |
| `Shareable_Packs/` | Individual ZIPs, the complete pack, and `INSTALL.txt`. |
| `Preview.html` | Generated offline review harness; not a hosted webpage. |
| `artifacts/` | Test reports, real render sheet, and ignored local backups. |
| `docs/media/` | Generated README artwork, gallery cards, and animated previews. |

Edit authoring sources, then rebuild their standalone outputs. Each installed effect must remain self-contained: no runtime imports, remote assets, or network requests.

## SignalRGB and LED constraints

- Keep every metadata tag on one line, ending in ` />`. Avoid ampersands in metadata. Color controls need `min="0" max="360"`.
- Group child settings directly after their parent control.
- Use broad strokes, visible particle cores, and expanded halos so spatial averaging does not erase the effect on physical LEDs.
- Use pure black for inactive backgrounds. Screen shake is excluded from the active suite.
- Keep motion integrated over elapsed time. Cosmic/Liquid/Kinetic use the requested base velocity and cap bass tempo influence at 18 percent.
- Keep interaction pools bounded, normalize settings, and handle empty or disconnected audio buffers.
- Preserve all frozen `v1.0` reference files unchanged.

## Checks and their limits

The suite currently passes **3,873 instrumented frames** with no failures. Tests exercise controls, numeric extremes, string booleans, audio buffers, repeated readiness callbacks, taps, pauses, finite Canvas coordinates, and balanced state. Identical active scripts are rejected.

Actual Skia Canvas tests render ten defaults, 24 Music Studio scenes, eighteen Cosmic/Liquid/Kinetic scenes, and fifteen SynthWave scenes. They check new controls for pixel changes, isolate audio bands, verify zero-brightness black, and compare new default ambient rendering at 30 and 120 FPS. ZIP verification compares entries to source files using SHA-256.

Different hashes alone do not establish perceptual uniqueness after LED sampling. These are software and raster tests, not embedded SignalRGB profiling or physical hardware measurements. [Full recorded QA scope](../artifacts/QA.md).

## Regenerate presentation media

```powershell
npm run docs:media
npm run docs:check
```

`tools/build_readme_media.js` uses the real standalone effects, deterministic synthetic spectrum input where needed, Canvas composition, and Sharp GIF encoding. It generates the hero, installation diagram, ten gallery cards, and eight 48-frame animations. It does not modify installed effects or their release thumbnails. The Listening room screenshot is captured separately in a browser with Test audio enabled. The documentation checker verifies local links and anchors, gallery mode names, media dimensions, and animation frame counts.

Music Studio follows the [SignalRGB audio visualizer example](https://docs.signalrgb.com/developer/lightscripts/audio-visualizer/) for signed frequency buffers. The preview supplies unsigned typed arrays. Run the render checks from the repository root.

## Optional hardware bridge

`npm start` starts the existing bridge server. SignalRGB effect installation and the offline preview do not require it. USB/HID and OpenRGB bridge behavior are outside the effect-rendering tests.

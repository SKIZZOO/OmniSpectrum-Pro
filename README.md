# OmniSpectrum Pro — SignalRGB Lighting Suite

Nine curated standalone canvas effects for SignalRGB. Cosmic, Liquid and Kinetic contain eighteen procedural scenes; SynthWave includes fifteen distinct scenes and character engines, with palette variations selected separately. Open **Preview.html** directly in a browser to explore settings and an averaged 22×6 keyboard preview. It runs offline and includes optional synthetic test audio.

## Effects

| Studio | Engines |
| --- | --- |
| Cosmic Studio | Nebula Veils, Orbital Resonance, Solar Prominences, Meteor Tides, Accretion Lens, Pulsar Lighthouse |
| Liquid Studio | Chromatic Ink, Tidal Silk, Lava Lanterns, Prismatic Caustics, Marbling Vortex, Jellyfish Bloom |
| Kinetic Studio | Photon Lanes, Resonance Rings, Prism Loom, Magnetic Waves, Circuit Couriers, Chladni Resonator |
| Nature Studio | Twelve nature biomes with animated scenery and interactive particles |
| SynthWave Studio | Outrun, Neon Highway Pursuit, Retro Arcade Portal, Night City Skyline and eleven character engines |
| Sine Wave Studio | Harmonic ribbons, trailing echoes and tap patterns |
| Aetheria Ambient Studio | Twelve ambient engines |
| SpectraPulse Studio | Spectrum, wave, rain and energy visualizers |
| Nexus Spectrum | Four frequency spectrum layouts |

SpectraPulse is the canonical spectrum suite. The identical active OmniSpectrum alias and installed v1.0 entries are retired from the library and packages. Their repository source and frozen `releases/v1.0/` files remain historical references. `retired-effects.json` lists those retired names.

## Deeper environments and interaction

Cosmic scenes include a warped accretion disk with a dark core and rotating pulsar cones. Liquid uses deforming ink, layered water surfaces, moving caustic cells, swirling marble contours and animated jellyfish tentacles. Kinetic traces a magnetic dipole field, moves couriers along orthogonal circuit routes, and samples Chladni interference at keyboard scale.

Depth controls parallax and layer strength. Turbulence changes the fields and contours. Environmental Details adds drifting stars, bubbles or charged particles. Bass gently modulates pace and energy, mids influence deformation, and treble accents particles and highlights.

Scene Native key powers automatically choose gravity wells for Cosmic, fluid refraction for Liquid, and branching discharges for Kinetic. Gravity and refraction also deform nearby particles and paths. The Key Power selector can override the automatic choice; all interaction pools are bounded. New ambient motion remains integrated over elapsed time, with a maximum 18 percent bass tempo increase.

SynthWave's palette-only entries have moved to Color Palette Override. Its overlapping sine ribbon is served by the dedicated Sine Wave Studio. New retro scenes add curved perspective roads with cars and passing markers, octagonal arcade tunnels with chasing lights, and layered skylines with window animation and water reflections.

## Install

Extract `Shareable_Packs/SignalRGB_Studio_Effects_Pack.zip` into:

```text
%USERPROFILE%\Documents\WhirlwindFX\Effects\
```

Individual effect ZIPs contain one HTML file, its matching PNG, and installation instructions. Restart SignalRGB to refresh its effect library. New studios default to ambient motion; enable Audio Reactive Dynamics for music response. Start with balanced coverage and Matrix Blend at 10 for a fully sampled keyboard grid, or 100 for smooth rendering.

For a scripted install with backups, run PowerShell from the repository:

```powershell
.\deploy_effects.ps1 -Destination "$env:USERPROFILE\Documents\WhirlwindFX\Effects"
```

The destination must already exist. The script copies the nine active HTML/PNG pairs, verifies their SHA-256 hashes, and saves overwritten and retired files with an original-path manifest under `artifacts/deployment-backup-*/`. These local backups are ignored by Git. Installation does not require the separate hardware bridge server.

Use one effects folder to avoid duplicate library entries. To consolidate a previous built-in installation into the primary user folder:

```powershell
.\deploy_effects.ps1 -ConsolidateFrom "$env:LOCALAPPDATA\VortxEngine\app-2.5.74\Signal-x64\Effects\Dynamic"
```

Only filenames listed in the active or retired manifest are removed from a secondary folder, after their backups have been verified. Unrelated effects are preserved. Do not install the same pack into both locations again.

## Quality fixes

- Removed screen shake from active effects.
- Fixed Aetheria rain and ripple pool overruns at high density.
- Fixed Nexus invalid bass values with short audio buffers.
- Normalized numeric and boolean controls, including string inputs such as `"0"`.
- Added guards against repeated engine initialization spawning extra loops.
- Standardized existing matrix filters around an averaged 22×6 source. The slider blends matrix and smooth rendering.
- Increased thin strokes and small particle cores for physical LED visibility, and made Aetheria's default void pure black.
- Corrected frame timing for Nature particle motion, SynthWave embers, and tap ring expansion/lifetime in Nature, SynthWave and Sine Wave.
- Replaced old drive-specific build and validator paths with repository-relative paths.
- Synced all active effects to the existing bridge's `public/effects/` directory.

## Development and verification

Use Node.js 20 or newer and PowerShell 7. Install dependencies with `npm install`. Canvas rendering tests use the pinned `@napi-rs/canvas` development dependency; the instrumented simulation and metadata validation have no dependencies.

```powershell
npm run build:effects
npm run validate
npm test
npm run test:render
npm run sync:effects
npm run build:preview
.\build_packs.ps1
.\tools\verify_packs.ps1
.\tools\test_deployment.ps1
```

`effects.json` is the active release manifest. Edit `src/studio-runtime.js` and `tools/build_studios.js` for Cosmic, Liquid and Kinetic. Edit `src/synthwave-scenes.js` for the retro extension; `tools/build_synthwave.js` embeds it into SynthWave's standalone file. `npm run build:effects` rebuilds both. The embedded runtimes never import files or contact a server. Other studios retain their own standalone source files.

The tests reject identical active scripts and cover every listed combobox option, numeric extremes, boolean strings, short/empty audio buffers, audio removal/reconnection, sustained taps, long frame pauses, finite drawing coordinates and canvas save/restore balance. Actual Canvas raster tests render all nine defaults, all eighteen new-studio scenes and all fifteen SynthWave scenes. They check new controls for visible pixel changes under enabling conditions, isolate the three audio bands, verify black at zero brightness, and compare the new default ambient runtimes at 30 and 120 FPS. Pixel hashes identify exact rendered duplicates; they cannot prove that every scene looks different on every physical layout.

`artifacts/studio-contact-sheet.png` contains real rendered previews. `artifacts/render-report.json` records row brightness and frame-rate comparison results. See `artifacts/QA.md` for the checked scope and limitations. Rebuild render artifacts after visual changes.

The existing optional hardware bridge can still be started with `npm start`. Its USB/HID and OpenRGB behavior is outside the effect-rendering tests.

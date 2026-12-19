# Effect verification

## Results

- Metadata and JavaScript syntax: all ten active effects pass.
- Instrumented simulation: **4,623 frames, zero failures** across all ten effects. This run includes additional modes and powers, and excludes the retired identical OmniSpectrum runtime.
- Real raster rendering: all ten defaults, 24 Music Studio scenes, eighteen Cosmic/Liquid/Kinetic scenes, and fifteen SynthWave scenes render successfully in Skia Canvas through `@napi-rs/canvas`.
- Each tested studio's scene outputs have distinct hashes. Every exposed control in Cosmic, Liquid and Kinetic changes rendered pixels with its prerequisites enabled; audio release is checked after the signal falls. SynthWave's independent palette control also changes the rendered output.
- Isolated bass, mid and treble ranges each produce visible changes in the three new studio defaults.
- New studios produce pure black RGB at zero master brightness.
- New studio default ambient rendering at 30 and 120 FPS matches after equal simulated elapsed time; mean pixel difference is zero in the recorded run.
- Every individual ZIP and the combined archive have the expected entries and SHA-256-identical source contents. Public HTML/PNG copies match their source files.
- Frozen v1.0 files are unchanged.
- A repeated generation pass produces identical source hashes.
- Installer fixture tests pass for content verification, backup preservation, retired-name cleanup, preservation of unrelated effects, and repeat installation without duplicate regeneration.

## Music Studio

All 24 scenes were rendered with identical monochrome palettes to check for duplicate geometry. The test checks six keyboard rows, separate low, mid and high inputs, kick accents, idle animation and black output. A headless Chromium smoke test played a generated WAV through the offline preview and switched from House to Ambient during playback.

The keyboard check renders all 24 scenes with a steady synthetic input, verifies the output ceiling and measures RGB values after 22×6 resampling. With default settings the average channel values were 86.7 for PC Original, 30.0 for Keyboard Soft and 14.6 for Keyboard Night. These are digital values, not measured LED brightness. All 18 named presets produced distinct House renders.

## Exercised cases

Every combobox option is selected independently. Numeric controls are tested together at their lower and upper bounds. Boolean inputs include string `"0"` and `"1"`. Audio cases include empty, one-bin, loud and typed-array buffers, plain arrays, removal of the engine and fallback data. Tests include 200 rapid taps, tap-style selections, duplicate readiness callbacks, long frame pauses, finite numeric Canvas arguments, nonnegative radii and balanced canvas state.

These checks do not exhaust the Cartesian product of every setting. Static script references in metadata validation are a baseline check, not proof that every control in the older studios affects every mode. Full pixel-based control checks apply to Cosmic, Liquid and Kinetic defaults; scene-specific visuals are rendered independently. Source identity checks reject duplicated active scripts. Different image hashes do not prove that all scenes will appear perceptually distinct after hardware sampling.

## Practical limits

Raster tests use a real Canvas implementation, not SignalRGB's embedded Chromium. No physical keyboard measurements, live desktop audio capture, embedded-runtime performance profiling, or USB/HID bridge validation were performed. The keyboard preview uses a rectangular 22×6 matrix; actual layouts have missing keys, offsets and different sampling regions. The JSON row brightness measurements are diagnostics, not an assertion that every scene illuminates every row equally.

The contact sheet and generated thumbnails are actual effect renders, without AI-generated artwork.

## Earlier nine-studio installation

The original library was installed only in the user effects folder. Nine canonical HTML/PNG pairs were copied with verified hashes. Thirty redundant/retired suite files were removed from the two scanned folders after backup verification. The identical user copy of Screen Ambience (HTML and PNG) was also archived; its built-in copy remains.

The final installation was audited across both folders: there are no repeated HTML filenames, no retired suite entries, and each active suite effect exists in the primary user folder. This is a filesystem audit; SignalRGB must be restarted to refresh cached library entries.

Current consolidation backup and original-path manifest:

- `artifacts/deployment-backup-20261027-185734-160/`

Earlier pre-install backups also remain available:

- `artifacts/deployment-backup-20261027-183929-864/` — user effects folder.
- `artifacts/deployment-backup-20261027-183930-149/` — built-in Dynamic effects folder.

Each backup includes a manifest with original destination paths. Frozen repository references remain intact; installed legacy copies have been archived outside the scanned effects directories.

# SpectraPulse Studio for SignalRGB

> **Master Studio-Grade Audio Visualizer Suite** (`publisher="SpectraPulse"`)

**SpectraPulse Studio** is an all-in-one audio visualizer engineered specifically for **SignalRGB**. It combines 15 visual styles, full audio reactivity toggle, dynamic color themes with custom dual gradient tinting, an advanced bass beat flash suite, high-energy concert rave strobe customization, and full screen transform controls (zoom, pan, stretch, tilt, flip) into a single, master-optimized effect.

---

## 🌟 Key Features

### 1. 15 Visualizer Modes in One Unified Switcher
1. **Spectrum Bars** — Equalizer columns with floating gravity peak caps & floor reflection
2. **Center Wave** — Sinusoidal ribbon waveform with horizon laser beam & symmetrical audio mirroring
3. **Radial Pulse** — Circular core reactor with radiating frequency spokes & orbiting peak dots
4. **Cyber Rain** — Accelerating digital neon rain streaks with audio ground impact splash ripples
5. **Dual Mirror** — Ceiling-and-floor mirrored bars balanced outward from center
6. **Frequency Dots** — Floating energy beacon matrix with frequency stem filaments
7. **Bass Shockwave** — Expanding seismic concussion blast rings with radiating audio spikes
8. **Audio Starfield** — 3D perspective warp stars with bass drop close-proximity flares
9. **Matrix Stream** — Digital phosphor data columns with audio-reactive bursts & trailing glyphs
10. **Vortex 3D** — 3D rotating polygon tunnel with depth warping & singularity reactor core
11. **Electric Lightning** — Procedural jagged high-voltage arcs with sparks & sizzling ground current
12. **Plasma Firestorm** — Harmonic rising fluid solar flare layers with turbulence & floating embers
13. **Laser Rave Show** — Concert stage laser projector cannons with sweeping cones & floor impact flares
14. **Lava Metaballs** — Viscous morphing fluid orbs with central sub-bass sun
15. **Hexagon Hive** — Honeycomb cybernetic cellular grid with frequency breathing & reactive center fills

---

### 2. Studio Smart Controls (Applied to Every Mode)
- **`Mode Density and Scale`** (10% to 100%): Adjusts element density (bar count, ring count, beam count, star count, metaball count, raindrop count, hexagon lattice size).
- **`Mode Motion Speed`** (10% to 100%): Governs velocity, sweep frequencies, rotation rates, wave ripples, or fall speeds.
- **`Mode Detail and Thickness`** (10% to 100%): Modulates stroke width, beam scale, wave vertical amplitude, or element geometry.
- **`Mode Secondary FX Accent`** (Toggle): Activates mode-specific accents (peak topper caps, floor reflections, guide rails, sparks, embers, flares, or center fills).
- **`Mode Accent Variation`** (`Style A - Harmonic`, `Style B - High Energy`, `Style C - Deep Ambient`): Switches distinct aesthetic geometry, particle styles, and render curves.

---

### 3. Screen Geometry, Sides, Pan & Zoom Suite
- **`Screen Zoom Scale`** (25% to 300%): Zoom in or zoom out seamlessly.
- **`Screen Shift Horizontal X`** (-150px to +150px): Move visualizer sides left or right.
- **`Screen Shift Vertical Y`** (-100px to +100px): Move visualizer up or down.
- **`Screen Stretch Width X`** (25% to 250%): Horizontally stretch or compress canvas sides.
- **`Screen Stretch Height Y`** (25% to 250%): Vertically stretch or compress canvas sides.
- **`Screen Tilt Rotation`** (-180° to +180°): Rotate or tilt the visualizer at any angle.
- **`Screen Horizontal Flip`** & **`Screen Vertical Flip`**: Instant mirror inversion.

---

### 4. Bass Beat Flash & Screen Impact Engine
- **5 Flash Styles**:
  - `Ambient Screen Fill`
  - `Vignette Edge Pulse`
  - `Radial Wave Blast`
  - `Center Strobe Flare`
  - `Dual Horizon Burst`
- **5 Color Sources**: `Custom Color`, `Primary Color`, `Secondary Color`, `White Hot`, `Rainbow Flow`.
- **Bass Screen Shake**: Impact vibration magnitude triggered on sub-bass drops.

---

### 5. Concert Rave Drop Strobe
- **`Drop Strobe Flash`** (Toggle)
- **`Strobe Flash Color`** (Dedicated Color Picker)
- **`Strobe Color Mode`**: `Custom Color`, `Primary Color`, `Secondary Color`, `White Hot`, `Rainbow Strobe`.
- **`Strobe Brightness`** (10% to 100%).

---

### 6. Master Color Engine
- **10 Curated Palettes**:
  - `Spectra Glow` (Vibrant cyan/magenta/gold gradient)
  - `Cyberpunk`, `Neon Flame`, `Matrix Emerald`, `Electric Violet`, `Ice and Frost`, `Sunset Vaporwave`, `Rainbow Flow`, `Custom Dual Gradient`, `Solid Color`.
- **`Custom Color Influence`** (0% to 100%): Blend your chosen Color 1 & Color 2 into ANY active preset theme.
- **`Dynamic Color Cycle`**: Ultra-fast linear hue rotation matrix with zero per-particle allocations.

---

### 7. Performance Optimizations & Architecture
- **Zero GC Churn in Render Loop**: Reusable `Float32Array` buffers, pre-allocated particle pools (rain, stars, embers, shockwaves), and pre-allocated columns eliminate garbage collection pauses.
- **Cached Hex Parser**: Color lookups are memoized, avoiding redundant string parsing on static colors.
- **Bounds-Safe Drawing**: Clamped indices and gradient radii protect against `NaN` values or canvas exceptions.
- **Scoped Glow Bloom**: Neon glow is focused on key focal elements, avoiding multi-pass rasterization bottlenecks on dense polygons.

---

## 📦 Releases & Versioning Policy

- **`v1.0` (Stable / Frozen)**:
  - Preserved in [`releases/v1.0/`](file:///g:/AntiGraivty/Playground/releases/v1.0/) and as standalone effects `SpectraPulse Studio v1.0` & `OmniSpectrum Pro v1.0`.
  - **Policy**: This release is permanently frozen. No subsequent edits or experiments may modify the `v1.0` release files.
- **Future Development**:
  - Any new features, experimental modes, or revisions must be versioned into separate targets (`v1.1`, `v2.0`, etc.) or dedicated feature branches.

---

## 🚀 Installation & Usage

1. Copy **`SpectraPulse Studio v1.0.html`** (or `SpectraPulse Studio.html`) and its corresponding `.png` into your SignalRGB user effects folder:
   ```
   %USERPROFILE%\Documents\WhirlwindFX\Effects\
   ```
   *(Or into `Signal-x64\Effects\Dynamic\` to install as a native built-in effect).*
2. Open or restart **SignalRGB**.
3. Select **SpectraPulse Studio v1.0** (or **OmniSpectrum Pro v1.0**) from your installed library.
4. Customize your visualizer mode, colors, geometry, and effects!


// Generates standalone SignalRGB files; no runtime imports or network requests.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const studios = [
  { name: 'Cosmic Studio', modes: ['Nebula Veils', 'Orbital Resonance', 'Solar Prominences', 'Meteor Tides', 'Accretion Lens', 'Pulsar Lighthouse'], colors: ['#36D7FF', '#BC47FF'] },
  { name: 'Liquid Studio', modes: ['Chromatic Ink', 'Tidal Silk', 'Lava Lanterns', 'Prismatic Caustics', 'Marbling Vortex', 'Jellyfish Bloom'], colors: ['#00FFC2', '#FF477E'] },
  { name: 'Kinetic Studio', modes: ['Photon Lanes', 'Resonance Rings', 'Prism Loom', 'Magnetic Waves', 'Circuit Couriers', 'Chladni Resonator'], colors: ['#FFB52E', '#458CFF'] }
];
const runtime = fs.readFileSync(path.join(__dirname, '../src/studio-runtime.js'), 'utf8');
for (const studio of studios) {
  const controls = [
    ['scene', 'Visual Engine', 'combobox', studio.modes[0], `values="${studio.modes.join(',')}"`],
    ['keyboardFit', 'Keyboard Matrix Coverage', 'combobox', 'Full Matrix Blanket (Balanced)', 'values="Full Matrix Blanket (Balanced),Full Matrix Intense (High Contrast),Center Focused Horizon"'],
    ['engineSpeed', 'Motion Velocity', 'number', 35, 'min="5" max="100"'],
    ['engineDensity', 'Layer and Particle Density', 'number', 50, 'min="15" max="100"'],
    ['engineScale', 'Visual Element Scale', 'number', 50, 'min="20" max="100"'],
    ['sceneDepth', 'Depth and Parallax', 'number', 60, 'min="10" max="100"'],
    ['turbulence', 'Field Turbulence', 'number', 45, 'min="0" max="100"'],
    ['secondaryFX', 'Environmental Details', 'boolean', 1, ''],
    ['color1', 'Primary Color', 'color', studio.colors[0], 'min="0" max="360"'],
    ['color2', 'Secondary Color', 'color', studio.colors[1], 'min="0" max="360"'],
    ['masterBrightness', 'Master Illumination', 'number', 90, 'min="0" max="100"'],
    ['audioOn', 'Audio Reactive Dynamics', 'boolean', 0, ''],
    ['audioSens', 'Audio Sensitivity', 'number', 50, 'min="10" max="100"'],
    ['audioDecay', 'Audio Release Duration', 'number', 50, 'min="10" max="100"'],
    ['tapEnable', 'Interactive Scene Powers', 'boolean', 1, ''],
    ['tapStyle', 'Key Power', 'combobox', 'Scene Native', 'values="Scene Native,Gravity Well,Fluid Refraction,Circuit Discharge"'],
    ['tapDuration', 'Tap Fade Duration', 'number', 50, 'min="10" max="100"'],
    ['glowBloom', 'Radiant Halos', 'boolean', 1, ''],
    ['bloomRadius', 'Halo Spread', 'number', 18, 'min="12" max="28"'],
    ['pixelRes', 'Matrix Blend (100 is Smooth)', 'number', 100, 'min="10" max="100"']
  ];
  const meta = controls.map(([property, label, type, value, bounds]) => `  <meta property="${property}" label="${label}" type="${type}" default="${value}"${bounds ? ' ' + bounds : ''} />`).join('\n');
  const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>${studio.name}</title>\n  <meta description="Six distinct procedural engines with layered environments, three-band audio dynamics, and native interactive scene powers." />\n  <meta publisher="OmniSpectrum Pro" />\n${meta}\n</head>\n<body style="margin:0;background:#000000;overflow:hidden">\n<canvas id="exCanvas" width="320" height="200"></canvas>\n<script>\nvar studioModes = ${JSON.stringify(studio.modes)};\nvar studioDefaults = ${JSON.stringify(Object.fromEntries(controls.map(c => [c[0], c[3]])))};\n${runtime}\n</script>\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(root, studio.name + '.html'), html);
  console.log('Built ' + studio.name);
}

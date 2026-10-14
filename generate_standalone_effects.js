const fs = require('fs');
const path = require('path');

const srcPath = 'g:/AntiGraivty/Playground/OmniSpectrum Pro.html';
const content = fs.readFileSync(srcPath, 'utf8');

// Mode definitions with their dedicated meta properties and descriptions
const modes = [
  {
    name: 'Spectrum Bars',
    title: 'SKI - Spectrum Bars',
    desc: 'Audio equalizer frequency spectrum bars created by SKI with floating peak gravity caps, center mirror balance, and floor reflection.',
    meta: [
      '  <meta property="barCount" label="Bars Column Count" type="number" min="12" max="64" default="32" tooltip="Number of frequency columns across the canvas" />',
      '  <meta property="barGap" label="Bars Column Spacing" type="number" min="0" max="8" default="2" tooltip="Gap between adjacent bars in pixels" />',
      '  <meta property="barCurve" label="Bars Render Style" type="combobox" values="Solid Block,Segmented LED,Rounded Neon" default="Solid Block" tooltip="Render style for spectrum equalizer columns" />',
      '  <meta property="showToppers" label="Bars Show Peak Caps" type="boolean" default="1" tooltip="Toggle floating gravity peak topper caps" />',
      '  <meta property="peakStyle" label="Bars Peak Cap Style" type="combobox" values="Horizontal Bars,Glowing Orbs,Energy Sparks" default="Horizontal Bars" tooltip="Visual style of floating audio peak toppers" />',
      '  <meta property="topperColor" label="Bars Peak Cap Color" type="color" min="0" max="360" default="#FFFFFF" tooltip="Color of floating peak topper caps" />',
      '  <meta property="mirrorMode" label="Bars Mirror from Center" type="boolean" default="1" tooltip="Symmetrically balance audio from the center outwards" />',
      '  <meta property="floorReflect" label="Bars Floor Reflection" type="boolean" default="1" tooltip="Subtle mirrored reflection underneath the baseline" />'
    ],
    jsExtract: `
    var _barCount = (typeof barCount !== 'undefined') ? Math.min(MAX_BARS, Math.max(12, Number(barCount))) : 32;
    var _barGap = (typeof barGap !== 'undefined') ? Number(barGap) : 2;
    var _curve = (typeof barCurve !== 'undefined') ? barCurve : 'Solid Block';
    var _showTop = (typeof showToppers !== 'undefined') ? Boolean(Number(showToppers)) : true;
    var _pStyle = (typeof peakStyle !== 'undefined') ? peakStyle : 'Horizontal Bars';
    var _topColor = (typeof topperColor !== 'undefined') ? topperColor : '#FFFFFF';
    var _mirror = (typeof mirrorMode !== 'undefined') ? Boolean(Number(mirrorMode)) : true;
    var _reflect = (typeof floorReflect !== 'undefined') ? Boolean(Number(floorReflect)) : true;
`
  },
  {
    name: 'Center Wave',
    title: 'SKI - Center Wave',
    desc: 'Sinusoidal harmonic ribbon wave visualizer created by SKI with center horizon beam and symmetrical audio mirroring.',
    meta: [
      '  <meta property="waveAmp" label="Wave Peak Amplitude" type="number" min="10" max="80" default="44" tooltip="Vertical height multiplier of sinusoidal ribbon" />',
      '  <meta property="wavePoints" label="Wave Detail Points" type="number" min="16" max="64" default="32" tooltip="Number of interpolation points across screen" />',
      '  <meta property="waveBeam" label="Wave Horizon Beam" type="boolean" default="1" tooltip="Draw bright horizontal laser line through canvas center" />',
      '  <meta property="waveMirror" label="Wave Symmetrical Mirror" type="boolean" default="1" tooltip="Mirror waveform left-to-right from center outwards" />'
    ],
    jsExtract: `
    var _wAmp = (typeof waveAmp !== 'undefined') ? (Number(waveAmp) / 100) : 0.44;
    var _wPoints = (typeof wavePoints !== 'undefined') ? Math.min(64, Math.max(16, Number(wavePoints))) : 32;
    var _wBeam = (typeof waveBeam !== 'undefined') ? Boolean(Number(waveBeam)) : true;
    var _wMirror = (typeof waveMirror !== 'undefined') ? Boolean(Number(waveMirror)) : true;
`
  },
  {
    name: 'Radial Pulse',
    title: 'SKI - Radial Pulse',
    desc: 'Circular core reactor audio visualizer created by SKI with outward radiating frequency spokes and orbiting peak dots.',
    meta: [
      '  <meta property="radialSpokes" label="Radial Reactor Spokes" type="number" min="16" max="48" default="32" tooltip="Number of radial equalizer spokes" />',
      '  <meta property="radialCore" label="Radial Center Core" type="number" min="10" max="35" default="18" tooltip="Radius of the central pulsing orb" />',
      '  <meta property="radialWidth" label="Radial Spoke Thickness" type="number" min="1" max="8" default="3" tooltip="Thickness of radial equalizer bars" />',
      '  <meta property="radialDots" label="Radial Orbiting Peak Dots" type="boolean" default="1" tooltip="Draw floating peak dots beyond the spoke tips" />'
    ],
    jsExtract: `
    var _radSpokes = (typeof radialSpokes !== 'undefined') ? Math.min(48, Math.max(16, Number(radialSpokes))) : 32;
    var _radCore = (typeof radialCore !== 'undefined') ? Number(radialCore) : 18;
    var _radWidth = (typeof radialWidth !== 'undefined') ? Number(radialWidth) : 3;
    var _radDots = (typeof radialDots !== 'undefined') ? Boolean(Number(radialDots)) : true;
`
  },
  {
    name: 'Cyber Rain',
    title: 'SKI - Cyber Rain',
    desc: 'Futuristic digital neon raindrops created by SKI that accelerate with audio intensity and trigger floor splash ripples.',
    meta: [
      '  <meta property="rainCount" label="Rain Raindrop Density" type="number" min="16" max="96" default="48" tooltip="Number of active falling cyber raindrops" />',
      '  <meta property="rainSpeed" label="Rain Fall Speed" type="number" min="5" max="60" default="25" tooltip="Base falling velocity of raindrops" />',
      '  <meta property="rainLength" label="Rain Streak Length" type="number" min="6" max="30" default="16" tooltip="Length of the vertical falling streaks" />',
      '  <meta property="rainSplash" label="Rain Splash Ripples" type="boolean" default="1" tooltip="Draw glowing splash rings when raindrops hit the floor" />'
    ],
    jsExtract: `
    var _rCount = (typeof rainCount !== 'undefined') ? Math.min(96, Math.max(16, Number(rainCount))) : 48;
    var _rSpeed = (typeof rainSpeed !== 'undefined') ? Number(rainSpeed) : 25;
    var _rLen = (typeof rainLength !== 'undefined') ? Number(rainLength) : 16;
    var _rSplash = (typeof rainSplash !== 'undefined') ? Boolean(Number(rainSplash)) : true;
`
  },
  {
    name: 'Dual Mirror',
    title: 'SKI - Dual Mirror',
    desc: 'Dual symmetrical mirrored spectrum bars created by SKI projecting from both ceiling and floor toward center stage.',
    meta: [
      '  <meta property="barCount" label="Mirror Column Count" type="number" min="12" max="64" default="32" tooltip="Number of frequency columns across the canvas" />',
      '  <meta property="barGap" label="Mirror Column Spacing" type="number" min="0" max="8" default="2" tooltip="Gap between adjacent bars in pixels" />',
      '  <meta property="showToppers" label="Mirror Peak Caps" type="boolean" default="1" tooltip="Toggle floating gravity peak topper caps" />'
    ],
    jsExtract: `
    var _barCount = (typeof barCount !== 'undefined') ? Math.min(MAX_BARS, Math.max(12, Number(barCount))) : 32;
    var _barGap = (typeof barGap !== 'undefined') ? Number(barGap) : 2;
    var _showTop = (typeof showToppers !== 'undefined') ? Boolean(Number(showToppers)) : true;
`
  },
  {
    name: 'Frequency Dots',
    title: 'SKI - Frequency Dots',
    desc: 'Floating floating audio orb matrix created by SKI connected by subtle neon energy filaments and floating gravity peaks.',
    meta: [
      '  <meta property="barCount" label="Dot Column Count" type="number" min="12" max="64" default="32" tooltip="Number of frequency columns across the canvas" />',
      '  <meta property="mirrorMode" label="Dot Mirror Balance" type="boolean" default="1" tooltip="Symmetrically balance audio from the center outwards" />',
      '  <meta property="showToppers" label="Dot Peak Toppers" type="boolean" default="1" tooltip="Toggle floating gravity peak topper caps" />'
    ],
    jsExtract: `
    var _barCount = (typeof barCount !== 'undefined') ? Math.min(MAX_BARS, Math.max(12, Number(barCount))) : 32;
    var _mirror = (typeof mirrorMode !== 'undefined') ? Boolean(Number(mirrorMode)) : true;
    var _showTop = (typeof showToppers !== 'undefined') ? Boolean(Number(showToppers)) : true;
`
  },
  {
    name: 'Bass Shockwave',
    title: 'SKI - Bass Shockwave',
    desc: 'Seismic sub-bass shockwave blast rings created by SKI with central pulsing core and radiating equalizer spikes.',
    meta: [
      '  <meta property="shockwaveRings" label="Shockwave Max Rings" type="number" min="1" max="8" default="4" tooltip="Maximum number of simultaneous active shockwaves" />',
      '  <meta property="shockwaveSpeed" label="Shockwave Expansion Speed" type="number" min="50" max="250" default="140" tooltip="Velocity of expanding sound rings" />',
      '  <meta property="shockwaveWidth" label="Shockwave Line Thickness" type="number" min="1" max="8" default="3" tooltip="Stroke thickness of expanding shockwave rings" />',
      '  <meta property="shockwaveSpikes" label="Shockwave Radiating Spikes" type="number" min="12" max="48" default="28" tooltip="Number of equalizer spikes around central core" />',
      '  <meta property="shockwaveOrb" label="Shockwave Central Orb Size" type="number" min="10" max="40" default="22" tooltip="Base radius of central pulsating orb" />'
    ],
    jsExtract: `
    var _swRings = (typeof shockwaveRings !== 'undefined') ? Math.min(8, Math.max(1, Number(shockwaveRings))) : 4;
    var _swSpeed = (typeof shockwaveSpeed !== 'undefined') ? Number(shockwaveSpeed) : 140;
    var _swWidth = (typeof shockwaveWidth !== 'undefined') ? Number(shockwaveWidth) : 3;
    var _swSpikes = (typeof shockwaveSpikes !== 'undefined') ? Math.min(48, Math.max(12, Number(shockwaveSpikes))) : 28;
    var _swOrb = (typeof shockwaveOrb !== 'undefined') ? Number(shockwaveOrb) : 22;
`
  },
  {
    name: 'Audio Starfield',
    title: 'SKI - Audio Starfield',
    desc: 'Hyperdrive 3D perspective warp starfield created by SKI that accelerates toward the camera and flares on bass drops.',
    meta: [
      '  <meta property="starCount" label="Starfield Star Density" type="number" min="30" max="150" default="70" tooltip="Number of 3D stars flying past camera" />',
      '  <meta property="starWarp" label="Starfield Warp Velocity" type="number" min="10" max="100" default="45" tooltip="Base forward warp speed multiplier" />',
      '  <meta property="starFov" label="Starfield Depth Perspective" type="number" min="50" max="250" default="160" tooltip="Field of view depth perspective multiplier" />',
      '  <meta property="starFlare" label="Starfield Drop Flares" type="boolean" default="1" tooltip="Draw bright flares on stars when heavy bass drops" />'
    ],
    jsExtract: `
    var _sStars = (typeof starCount !== 'undefined') ? Math.min(150, Math.max(30, Number(starCount))) : 70;
    var _sWarp = (typeof starWarp !== 'undefined') ? Number(starWarp) : 45;
    var _sFov = (typeof starFov !== 'undefined') ? Number(starFov) : 160;
    var _sFlare = (typeof starFlare !== 'undefined') ? Boolean(Number(starFlare)) : true;
`
  },
  {
    name: 'Matrix Stream',
    title: 'SKI - Matrix Stream',
    desc: 'Cascading digital cyberpunk matrix code streams created by SKI with audio-reactive speed bursts and glowing glyph trails.',
    meta: [
      '  <meta property="streamSpeed" label="Matrix Fall Speed" type="number" min="5" max="60" default="30" tooltip="Base falling velocity of glyph streams" />',
      '  <meta property="trailLength" label="Matrix Trail Length" type="number" min="4" max="24" default="12" tooltip="Length of glowing glyph trails" />'
    ],
    jsExtract: `
    var _mSpeed = (typeof streamSpeed !== 'undefined') ? Number(streamSpeed) : 30;
`
  },
  {
    name: 'SKI Vortex 3D',
    title: 'SKI - Vortex 3D',
    desc: 'Hypnotic 3D perspective spiral tunnel created by SKI with depth warping, rotating geometry rings, and singularity reactor core.',
    meta: [
      '  <meta property="vortexRings" label="Vortex Tunnel Rings" type="number" min="8" max="32" default="18" tooltip="Number of depth perspective rings inside the tunnel" />',
      '  <meta property="vortexShape" label="Vortex Ring Shape" type="combobox" values="Octagon,Hexagon,Circle,Square" default="Octagon" tooltip="Geometric shape of tunnel rings" />',
      '  <meta property="vortexSpeed" label="Vortex Twist Speed" type="number" min="5" max="100" default="40" tooltip="Rotation velocity of the 3D spiral vortex" />',
      '  <meta property="vortexDepth" label="Vortex Depth Warp" type="number" min="10" max="100" default="50" tooltip="Perspective depth distortion intensity" />',
      '  <meta property="vortexRails" label="Vortex Tunnel Rails" type="boolean" default="1" tooltip="Draw longitudinal wireframe rails connecting tunnel rings" />',
      '  <meta property="vortexEye" label="Vortex Core Size" type="number" min="2" max="25" default="8" tooltip="Radius of the central singularity reactor core" />'
    ],
    jsExtract: `
    var _vRings = (typeof vortexRings !== 'undefined') ? Math.min(32, Math.max(8, Number(vortexRings))) : 18;
    var _vShape = (typeof vortexShape !== 'undefined') ? vortexShape : 'Octagon';
    var _vSpd = (typeof vortexSpeed !== 'undefined') ? Number(vortexSpeed) : 40;
    var _vDepth = (typeof vortexDepth !== 'undefined') ? Number(vortexDepth) : 50;
    var _vRails = (typeof vortexRails !== 'undefined') ? Boolean(Number(vortexRails)) : true;
    var _vEye = (typeof vortexEye !== 'undefined') ? Number(vortexEye) : 8;
`
  },
  {
    name: 'Electric Lightning',
    title: 'SKI - Electric Lightning',
    desc: 'High-voltage procedural electrical lightning bolts created by SKI with jagged plasma arcs, node sparks, and floor sizzle.',
    meta: [
      '  <meta property="lightningBolts" label="Lightning Bolt Arcs" type="number" min="3" max="12" default="7" tooltip="Number of active lightning discharge columns" />',
      '  <meta property="lightningJitter" label="Lightning Branch Jitter" type="number" min="5" max="50" default="25" tooltip="Intensity of procedural erratic lightning branches" />',
      '  <meta property="lightningSparks" label="Lightning Node Sparks" type="boolean" default="1" tooltip="Draw bright explosive plasma spark dots at ceiling contacts" />',
      '  <meta property="lightningFloor" label="Lightning Sizzling Floor" type="boolean" default="1" tooltip="Draw active sizzling electrical charge along bottom floor" />'
    ],
    jsExtract: `
    var _lBolts = (typeof lightningBolts !== 'undefined') ? Math.min(12, Math.max(3, Number(lightningBolts))) : 7;
    var _lJitter = (typeof lightningJitter !== 'undefined') ? Number(lightningJitter) : 25;
    var _lSparks = (typeof lightningSparks !== 'undefined') ? Boolean(Number(lightningSparks)) : true;
    var _lFloor = (typeof lightningFloor !== 'undefined') ? Boolean(Number(lightningFloor)) : true;
`
  },
  {
    name: 'Plasma Firestorm',
    title: 'SKI - Plasma Firestorm',
    desc: 'Harmonic raging plasma flames created by SKI with turbulence fluid simulation and floating upward ember sparks.',
    meta: [
      '  <meta property="plasmaLayers" label="Firestorm Flame Layers" type="number" min="1" max="4" default="3" tooltip="Number of overlapping harmonic plasma flame layers" />',
      '  <meta property="plasmaHeight" label="Firestorm Surge Height" type="number" min="20" max="100" default="70" tooltip="Height scaling multiplier of rising flames" />',
      '  <meta property="plasmaTurb" label="Firestorm Turbulence" type="number" min="5" max="60" default="30" tooltip="Frequency and chaos of fluid plasma waves" />',
      '  <meta property="plasmaEmbers" label="Firestorm Rising Embers" type="number" min="10" max="60" default="36" tooltip="Number of floating embers rising from the fire" />',
      '  <meta property="plasmaEmberSpd" label="Firestorm Ember Speed" type="number" min="5" max="50" default="20" tooltip="Upward velocity of floating sparks" />'
    ],
    jsExtract: `
    var _pLayers = (typeof plasmaLayers !== 'undefined') ? Math.min(4, Math.max(1, Number(plasmaLayers))) : 3;
    var _pHeight = (typeof plasmaHeight !== 'undefined') ? (Number(plasmaHeight) / 100) : 0.7;
    var _pTurb = (typeof plasmaTurb !== 'undefined') ? Number(plasmaTurb) : 30;
    var _pEmbers = (typeof plasmaEmbers !== 'undefined') ? Math.min(60, Math.max(10, Number(plasmaEmbers))) : 36;
    var _pEmSpeed = (typeof plasmaEmberSpd !== 'undefined') ? Number(plasmaEmberSpd) : 20;
`
  },
  {
    name: 'Laser Rave Show',
    title: 'SKI - Laser Rave Show',
    desc: 'High-octane concert rave laser projection system created by SKI with sweeping stage beams, atmospheric smoke cones, and floor flares.',
    meta: [
      '  <meta property="laserCount" label="Lasers Moving Lasers" type="number" min="2" max="10" default="6" tooltip="Number of moving stage laser projector heads" />',
      '  <meta property="laserSweep" label="Lasers Sweep Range" type="number" min="10" max="100" default="65" tooltip="Angular coverage of laser sweeps across the room" />',
      '  <meta property="laserSpeed" label="Lasers Motion Speed" type="number" min="5" max="100" default="40" tooltip="Oscillation speed of the moving laser heads" />',
      '  <meta property="laserWidth" label="Lasers Beam Width" type="number" min="1" max="10" default="4" tooltip="Thickness of the glowing atmospheric laser cone" />',
      '  <meta property="laserSplash" label="Lasers Floor Flares" type="boolean" default="1" tooltip="Draw glowing laser contact reflections on the floor" />'
    ],
    jsExtract: `
    var _lasers = (typeof laserCount !== 'undefined') ? Math.min(10, Math.max(2, Number(laserCount))) : 6;
    var _lSweep = (typeof laserSweep !== 'undefined') ? Number(laserSweep) : 65;
    var _lSpeed = (typeof laserSpeed !== 'undefined') ? Number(laserSpeed) : 40;
    var _lWidth = (typeof laserWidth !== 'undefined') ? Number(laserWidth) : 4;
    var _lSplash = (typeof laserSplash !== 'undefined') ? Boolean(Number(laserSplash)) : true;
`
  },
  {
    name: 'Lava Metaballs',
    title: 'SKI - Lava Metaballs',
    desc: 'Viscous organic fluid lava orbs created by SKI that morph, fuse, and pulsate in real time with central sub-bass sun reactor.',
    meta: [
      '  <meta property="metaballCount" label="Metaballs Fluid Orbs" type="number" min="4" max="18" default="10" tooltip="Number of floating liquid metaballs" />',
      '  <meta property="metaballRadius" label="Metaballs Merging Radius" type="number" min="8" max="30" default="16" tooltip="Base size and attraction radius of metaballs" />',
      '  <meta property="metaballSpeed" label="Metaballs Physics Speed" type="number" min="10" max="80" default="40" tooltip="Movement speed of floating orbs" />',
      '  <meta property="metaballSun" label="Metaballs Bass Sun Core" type="boolean" default="1" tooltip="Draw a pulsating sun orb at center reacting to sub-bass" />'
    ],
    jsExtract: `
    var _mbBalls = (typeof metaballCount !== 'undefined') ? Math.min(18, Math.max(4, Number(metaballCount))) : 10;
    var _mbRadius = (typeof metaballRadius !== 'undefined') ? Number(metaballRadius) : 16;
    var _mbSpeed = (typeof metaballSpeed !== 'undefined') ? Number(metaballSpeed) : 40;
    var _mbSun = (typeof metaballSun !== 'undefined') ? Boolean(Number(metaballSun)) : true;
`
  },
  {
    name: 'Hexagon Hive',
    title: 'SKI - Hexagon Hive',
    desc: 'Cybernetic honeycomb hexagon grid created by SKI with frequency-reactive cellular breathing and pulse glow filling.',
    meta: [
      '  <meta property="hexCols" label="Hive Hex Columns" type="number" min="4" max="12" default="8" tooltip="Number of horizontal hexagon columns" />',
      '  <meta property="hexRows" label="Hive Hex Rows" type="number" min="3" max="8" default="5" tooltip="Number of vertical hexagon rows" />',
      '  <meta property="hexSize" label="Hive Cell Size" type="number" min="10" max="30" default="18" tooltip="Outer radius of each hexagon cell" />',
      '  <meta property="hexEdge" label="Hive Edge Width" type="number" min="1" max="5" default="2" tooltip="Stroke thickness of hexagonal boundaries" />',
      '  <meta property="hexFill" label="Hive Pulse Fill" type="boolean" default="1" tooltip="Fill hexagon cell centers with reactive frequency glow" />'
    ],
    jsExtract: `
    var _hCols = (typeof hexCols !== 'undefined') ? Math.min(12, Math.max(4, Number(hexCols))) : 8;
    var _hRows = (typeof hexRows !== 'undefined') ? Math.min(8, Math.max(3, Number(hexRows))) : 5;
    var _hSize = (typeof hexSize !== 'undefined') ? Number(hexSize) : 18;
    var _hEdge = (typeof hexEdge !== 'undefined') ? Number(hexEdge) : 2;
    var _hFill = (typeof hexFill !== 'undefined') ? Boolean(Number(hexFill)) : true;
`
  }
];

// Target directories
const dirs = [
  'g:/AntiGraivty/Playground',
  'C:/Users/SKIZZOO/Documents/WhirlwindFX/Effects',
  'C:/Users/SKIZZOO/AppData/Local/VortxEngine/app-2.5.74/Signal-x64/Effects/Dynamic'
];

// Master common meta lines (without visMode and without mode-specific tags)
const masterMeta = [
  '  <meta property="audioOn" label="Audio Reactivity Toggle" type="boolean" default="1" tooltip="Turn audio reactivity ON to sync with music/mic, or OFF for smooth ambient flowing light show" />',
  '  <meta property="barSens" label="Sound Sensitivity" type="number" min="5" max="100" default="45" tooltip="Sensitivity multiplier for incoming audio frequencies" />',
  '  <meta property="volumeBoost" label="Volume Boost" type="number" min="1" max="25" default="6" tooltip="Amplification multiplier for quiet audio sources" />',
  '  <meta property="decay" label="Drop Speed" type="number" min="1" max="10" default="4" tooltip="How quickly bars and waves return to baseline" />',
  '',
  '  <meta property="colorMode" label="Color Theme" type="combobox" values="SKI Signature,Cyberpunk,Neon Flame,Matrix Emerald,Electric Violet,Ice and Frost,Sunset Vaporwave,Rainbow Flow,Custom Dual Gradient,Solid Color" default="SKI Signature" tooltip="Color palette theme for the visualizer" />',
  '  <meta property="color1" label="Primary Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Primary color for custom palette and theme color blending" />',
  '  <meta property="color2" label="Secondary Color" type="color" min="0" max="360" default="#FF007F" tooltip="Secondary color for custom palette and theme color blending" />',
  '  <meta property="colorTint" label="Custom Color Influence" type="number" min="0" max="100" default="45" tooltip="Blend your custom Color 1 and Color 2 into ANY active theme (0% = pure theme, 100% = full custom colors)" />',
  '  <meta property="bgColor" label="Background Color" type="color" min="0" max="360" default="#000000" tooltip="Background canvas color" />',
  '  <meta property="colorCycle" label="Dynamic Color Cycle" type="boolean" default="0" tooltip="Smoothly animates and shifts colors through the spectrum over time" />',
  '  <meta property="colorCycleSpeed" label="Color Cycle Speed" type="number" min="5" max="100" default="35" tooltip="Speed of dynamic spectrum color cycling" />',
  '',
  '  <meta property="bassPulse" label="Bass Beat Flash" type="boolean" default="1" tooltip="Dynamic visual flash triggered on heavy sub-bass hits" />',
  '  <meta property="bassFlashColor" label="Bass Flash Custom Color" type="color" min="0" max="360" default="#00F0FF" tooltip="Custom color for the bass beat flash" />',
  '  <meta property="bassFlashMode" label="Bass Flash Color Source" type="combobox" values="Custom Color,Primary Color,Secondary Color,White Hot,Rainbow Flow" default="Primary Color" tooltip="Color source engine for the bass beat flash" />',
  '  <meta property="bassFlashStyle" label="Bass Flash Effect Style" type="combobox" values="Ambient Screen Fill,Vignette Edge Pulse,Radial Wave Blast,Center Strobe Flare,Dual Horizon Burst" default="Ambient Screen Fill" tooltip="Visual effect style for sub-bass beat flashes" />',
  '  <meta property="bassFlashIntensity" label="Bass Flash Intensity" type="number" min="10" max="100" default="60" tooltip="Brightness and opacity multiplier for bass beat flash" />',
  '',
  '  <meta property="bassShake" label="Bass Screen Shake" type="boolean" default="1" tooltip="Violent screen vibration and impact shake on heavy bass drops" />',
  '  <meta property="shakeIntensity" label="Screen Shake Intensity" type="number" min="10" max="100" default="50" tooltip="Vibration magnitude on sub-bass impact drops" />',
  '  <meta property="strobeMode" label="Drop Strobe Flash" type="boolean" default="0" tooltip="High-energy concert rave strobe flashes when audio peaks drop" />',
  '  <meta property="strobeIntensity" label="Strobe Brightness" type="number" min="10" max="100" default="70" tooltip="Peak brightness of the concert rave strobe" />',
  '  <meta property="glowBloom" label="Neon Glow Bloom" type="boolean" default="1" tooltip="Renders a soft ambient glow halo around active visuals" />',
  '  <meta property="glowRadius" label="Glow Bloom Radius" type="number" min="2" max="20" default="8" tooltip="Blur spread radius for neon glow bloom" />'
];

const pngSrc = 'g:/AntiGraivty/Playground/OmniSpectrum Pro.png';
const pngData = fs.existsSync(pngSrc) ? fs.readFileSync(pngSrc) : null;

// Generate each standalone effect
let totalGenerated = 0;
modes.forEach(mode => {
  // Build head
  const headLines = [
    '<head>',
    `  <title>${mode.title}</title>`,
    `  <meta description="${mode.desc}" />`,
    '  <meta publisher="SKI" />',
    '',
    ...masterMeta,
    '',
    ...mode.meta,
    '</head>'
  ];

  // We take the base HTML and substitute:
  // 1. The <head>...</head> block
  // 2. In update(): set _vis = mode.name, substitute mode.jsExtract
  let html = content;

  // Replace head
  const headEndIdx = html.indexOf('</head>') + 7;
  html = headLines.join('\n') + '\n\n' + html.substring(headEndIdx);

  // Replace _vis definition
  html = html.replace(/var _vis = \(typeof visMode !== 'undefined'\) \? visMode : 'Spectrum Bars';/, `var _vis = "${mode.name}";`);

  // Replace universal controls mapping with this mode's dedicated variables
  const uMapRegex = /\/\/ Universal Smart Controls mapping[\s\S]*?var c1 = hexToRgb\(_c1Hex\);/;
  const replacement = `// Dedicated settings for ${mode.name}\n${mode.jsExtract}\n    var c1 = hexToRgb(_c1Hex);`;
  html = html.replace(uMapRegex, replacement);

  const filename = `${mode.title}.html`;
  const pngFilename = `${mode.title}.png`;

  dirs.forEach(d => {
    if (fs.existsSync(d)) {
      fs.writeFileSync(path.join(d, filename), html, 'utf8');
      if (pngData) {
        fs.writeFileSync(path.join(d, pngFilename), pngData);
      }
    }
  });

  totalGenerated++;
  console.log(`Generated: ${mode.title}`);
});

console.log(`Successfully generated ${totalGenerated} standalone effects across all target folders!`);

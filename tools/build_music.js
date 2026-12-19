const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
// Genre, scene, low/mid/high colors, motion rate, envelope release (seconds), kick threshold.
const tracks = [
  ['House', 'Disco Iris', '#ff2669 #813aff #28faff', 1, .22, .14],
  ['Techno', 'Steel Vault', '#ff4108 #ffab20 #afffff', 1.25, .16, .12],
  ['Trance', 'Sky Cathedral', '#5242ff #08d9ff #ff66ee', .8, .38, .16],
  ['Drum and Bass', 'Split Rail', '#b0ff13 #00dda0 #7195ff', 1.6, .13, .1],
  ['Dubstep', 'Jawbreaker', '#9122ff #fd1877 #ffe24b', .85, .17, .18],
  ['Hardstyle', 'Impact Zone', '#ff132a #ff7610 #ffec93', 1.35, .14, .1],
  ['Hip Hop', 'Twin Subs', '#ff9d16 #fa2445 #ffe298', .65, .3, .15],
  ['Trap', 'Hi Hat Rain', '#3c44ff #d322ff #55ffee', 1, .15, .12],
  ['Phonk', 'Drift Apex', '#ff1840 #ac18ff #05faff', 1.15, .2, .14],
  ['Reggaeton', 'Dembow Steps', '#ff3052 #ffa619 #32ffd9', .95, .19, .12],
  ['Afrobeats', 'Sun Weave', '#ff4817 #ffc11c #10fba0', .9, .25, .11],
  ['Funk', 'Groove Tiles', '#9821ff #ff3880 #ffdb21', 1.05, .18, .1],
  ['Rock', 'Stage Dive', '#ec1434 #ff9010 #83dfff', 1, .23, .13],
  ['Metal', 'Fault Line', '#ff092c #ab183c #d1f6ff', 1.45, .11, .09],
  ['Punk', 'Tape Shred', '#ff1475 #fcff23 #0bfec9', 1.5, .15, .1],
  ['Pop', 'Candy Orbit', '#ff2790 #8544ff #36efff', .95, .26, .12],
  ['Disco', 'Mirror Ball', '#724aff #ff38a0 #ffcc50', .85, .21, .11],
  ['Latin', 'Flamenco Fans', '#ff153c #ff5714 #ffdb6c', 1.15, .19, .1],
  ['Jazz', 'Blue Note', '#2944ff #15ccff #ffaf36', .56, .34, .08],
  ['Soul', 'Velvet Fold', '#8026ef #ff206e #ff984a', .48, .46, .1],
  ['Lo-Fi', 'Rainy Window', '#453ac2 #eb599c #ffc376', .44, .48, .09],
  ['Classical', 'String Garden', '#2843b7 #ffb84c #fff0b0', .39, .55, .07],
  ['Ambient', 'Polar Bloom', '#3143ee #00bcab #8effe4', .3, .79, .08],
  ['Cinematic', 'Eclipse Rising', '#ff4815 #7143ff #ffeab0', .42, .65, .09]
].map(([genre, title, colors, rate, release, threshold]) =>
  ({name: genre + ' - ' + title, colors: colors.split(' '), rate, release, threshold}));
const choice = (key, label, list) => [key, label, 'combobox', list[0], 'values="' + list.join(',') + '"'];
const slider = (key, label, value, min = 0) => [key, label, 'number', value, 'min="' + min + '" max="100"'];
const toggle = (key, label) => [key, label, 'boolean', 1, ''];
const palettes = {
  'Midnight Tide': ['#1723ad','#005dbc','#00c5b9'],
  'Deep Violet': ['#360892','#7412bc','#d43194'],
  'Ember': ['#840313','#cf2105','#ed730e'],
  'Cherry Cola': ['#640327','#ad052d','#dc334c'],
  'Northern Lights': ['#122d98','#008c81','#48d77d'],
  'Frost': ['#143791','#108ed9','#69cfeb'],
  'Toxic Lime': ['#064e44','#0a9c31','#9adb05'],
  'Solar Flare': ['#cc0b38','#f05a10','#efbb13'],
  'Tokyo Nights': ['#4912bd','#e31282','#03bad6'],
  'Miami Sunset': ['#7115bd','#e52265','#fd8317'],
  'Copper Teal': ['#a7360a','#e48629','#069fa4'],
  'Rose Gold': ['#922451','#cd5460','#eba061'],
  'Lavender Mist': ['#4c37ab','#9c62d6','#e093d2'],
  'Ocean Glass': ['#005674','#00a4a8','#58d6aa'],
  'Sapphire': ['#101f73','#0b41c8','#247dfe'],
  'Candlelight': ['#692307','#ab520e','#df8c27'],
  'Moonlight': ['#33394e','#6a7894','#a7b3cd'],
  'Monochrome': ['#484848','#818181','#c6c6c6']
};
const controls = [
  choice('scene', 'Genre and scene', tracks.map(t => t.name)),
  choice('outputProfile', 'Output profile', ['Keyboard Soft', 'Keyboard Night', 'PC Original']),
  slider('keyLevel', 'Keyboard profile intensity', 50),
  choice('palette', 'Color preset', ['Scene colors', ...Object.keys(palettes), 'Reverse', 'Custom']),
  ...['Bass', 'Melody', 'Detail'].map((name, i) => ['color'+i, 'Custom '+name, 'color', tracks[0].colors[i], 'min="0" max="360"']),
  toggle('audioOn', 'React to music'),
  slider('audioSens', 'Input sensitivity', 50, 5),
  slider('audioDecay', 'Release time', 50, 5),
  slider('beatStrength', 'Kick accents', 70),
  slider('idleLight', 'Light during silence', 35),
  slider('engineSpeed', 'Motion speed', 50, 5),
  slider('glow', 'Bloom', 60),
  slider('masterBrightness', 'Brightness', 90),
  choice('keyboardFit', 'Keyboard coverage', ['Full Matrix Blanket (Balanced)', 'Full Matrix Intense (High Contrast)', 'Center Focused Horizon']),
  slider('pixelRes', 'Matrix blend (100 is smooth)', 100, 10),
  toggle('tapEnable', 'Key ripples')
];
const meta = controls.map(([key,label,type,value,extra]) =>
  `  <meta property="${key}" label="${label}" type="${type}" default="${value}"${extra ? ' '+extra : ''} />`).join('\n');
const defaults = Object.fromEntries(controls.map(c => [c[0], c[3]]));
const runtime = fs.readFileSync(path.join(root, 'src/music.js'), 'utf8');
fs.writeFileSync(path.join(root, 'Music Studio.html'), `<!DOCTYPE html>
<html lang="en">
<head>
  <title>Music Studio</title>
  <meta description="24 music scenes with kick accents, melodic motion and high frequency details." />
  <meta publisher="OmniSpectrum Pro" />
${meta}
</head>
<body style="margin:0;background:#000;overflow:hidden">
<canvas id="exCanvas" width="320" height="200"></canvas>
<script>
var musicTracks = ${JSON.stringify(tracks)};
var musicPalettes = ${JSON.stringify(palettes)};
var musicDefaults = ${JSON.stringify(defaults)};
${runtime}
</script>
</body>
</html>
`);

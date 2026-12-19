// The audio element and analyser live outside the effect iframe so tracks keep
// playing when switching studios. Local files stay inside the browser.
const player = document.getElementById('player');
const demo = document.getElementById('audio');
const file = document.getElementById('file');
const statusLine = document.getElementById('track');
const bins = new Uint8Array(200);
let context, analyser, sourceBins, url;
function testAudio(enabled) {
  audio = enabled;
  demo.setAttribute('aria-pressed',String(enabled));
  demo.textContent = 'Test audio: '+(enabled?'on':'off');
  if (enabled) player.pause();
}
demo.onclick = () => testAudio(!audio);
file.onchange = async () => {
  const song = file.files[0];
  if (!song) return;
  testAudio(false);
  player.pause();
  if (url) URL.revokeObjectURL(url);
  player.src = url = URL.createObjectURL(song);
  player.hidden = false;
  statusLine.textContent = song.name;
  try {
    if (!context) {
      context = new AudioContext();
      analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = .45;
      sourceBins = new Uint8Array(analyser.frequencyBinCount);
      context.createMediaElementSource(player).connect(analyser).connect(context.destination);
    }
    await context.resume();
    await player.play();
  } catch (error) {
    statusLine.textContent = 'Press play or try another audio format. '+error.message;
  }
};
player.onplay = () => {
  testAudio(false);
  if (context) context.resume();
};
function frequencyData(t) {
  bins.fill(0);
  if (audio) {
    const beat = t/500;
    for (let i=0;i<bins.length;i++) {
      const bass = 220*Math.exp(-6*(beat%1));
      const chords = 42+116*Math.pow(.5+.5*Math.sin(i*.18+beat*2),3);
      const hats = 170*Math.exp(-10*((beat*2+.5)%1));
      bins[i] = i<25 ? bass : i<91 ? chords : hats;
    }
  } else if (analyser && !player.paused) {
    analyser.getByteFrequencyData(sourceBins);
    // Expand low frequencies, then pool the denser upper octaves.
    const hz = context.sampleRate/analyser.fftSize;
    const edge = i => Math.floor((i<=25 ? i*8 : i<=91 ? 200+(i-25)*30 : 2180+(i-91)*125)/hz);
    for(let i=0;i<bins.length;i++) {
      const start=edge(i), end=Math.min(sourceBins.length,Math.max(start+1,edge(i+1)));
      for(let j=start;j<end;j++) bins[i]=Math.max(bins[i],sourceBins[j]);
    }
  }
  return bins;
}

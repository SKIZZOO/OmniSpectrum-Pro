const fs = require('fs');
const targetPath = process.argv[2] || 'g:/AntiGraivty/Playground/SpectraPulse Studio.html';
const html = fs.readFileSync(targetPath, 'utf8');
const head = html.substring(0, html.indexOf('</head>'));

const lines = head.split('\n');
let errCount = 0;
lines.forEach((l, idx) => {
  const lineNum = idx + 1;
  const line = l.trim();
  if (!line.startsWith('<meta')) return;
  if (!line.endsWith('/>')) {
    console.log('Line ' + lineNum + ' does not end with />: ' + line);
    errCount++;
  }
  if (line.includes('&')) {
    console.log('Line ' + lineNum + ' contains &: ' + line);
    errCount++;
  }
  const propMatch = line.match(/property="([^"]+)"/);
  if (!propMatch) return; // description or publisher
  const prop = propMatch[1];
  const typeMatch = line.match(/type="([^"]+)"/);
  if (!typeMatch) {
    console.log('Line ' + lineNum + ' missing type: ' + line);
    errCount++;
    return;
  }
  const type = typeMatch[1];
  const defMatch = line.match(/default="([^"]+)"/);
  if (!defMatch) {
    console.log('Line ' + lineNum + ' missing default: ' + line);
    errCount++;
    return;
  }
  const defVal = defMatch[1];
  
  if (type === 'color') {
    if (!line.includes('min="0" max="360"')) {
      console.log('Line ' + lineNum + ' color missing min/max: ' + line);
      errCount++;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(defVal)) {
      console.log('Line ' + lineNum + ' invalid color default: ' + defVal);
      errCount++;
    }
  } else if (type === 'combobox') {
    const valMatch = line.match(/values="([^"]+)"/);
    if (!valMatch) {
      console.log('Line ' + lineNum + ' combobox missing values: ' + line);
      errCount++;
    } else {
      const vals = valMatch[1].split(',');
      if (!vals.includes(defVal)) {
        console.log('Line ' + lineNum + ' default ' + defVal + ' not in values: ' + vals);
        errCount++;
      }
    }
  } else if (type === 'number') {
    const minMatch = line.match(/min="([^"]+)"/);
    const maxMatch = line.match(/max="([^"]+)"/);
    if (!minMatch || !maxMatch) {
      console.log('Line ' + lineNum + ' number missing min/max: ' + line);
      errCount++;
    }
  } else if (type === 'boolean') {
    if (defVal !== '0' && defVal !== '1') {
      console.log('Line ' + lineNum + ' boolean invalid default: ' + defVal);
      errCount++;
    }
  }
});

console.log('Total validation errors found:', errCount);

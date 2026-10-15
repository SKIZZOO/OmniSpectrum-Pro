const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const DeviceManager = require('./device-manager');

const PORT = 3333;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const devManager = new DeviceManager();

// Basic HTTP server for static files & REST API
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Endpoints
  if (pathname === '/api/devices' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(devManager.getDevicesState()));
    return;
  }

  if (pathname === '/api/effects' && req.method === 'GET') {
    const effectsDir = path.join(PUBLIC_DIR, 'effects');
    try {
      const files = fs.readdirSync(effectsDir).filter(f => f.endsWith('.html'));
      const list = files.map(file => {
        const name = file.replace(/\.html$/i, '');
        const png = `${name}.png`;
        const hasThumb = fs.existsSync(path.join(effectsDir, png));
        return {
          name,
          file,
          thumbnail: hasThumb ? `/effects/${encodeURIComponent(png)}` : null,
          url: `/effects/${encodeURIComponent(file)}`
        };
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(list));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  // Static File Serving
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  // Security check to avoid directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  const contentType = mimeTypes[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(filePath).pipe(res);
});

// WebSocket Server for high-performance 60 FPS color streaming
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'FRAME_SYNC') {
        // Sampled RGB colors sent from client's canvas sampler
        devManager.renderFrame(data.colors || {});
      } else if (data.type === 'UPDATE_POSITION') {
        devManager.updateDevicePosition(data.deviceId, data.position);
      }
    } catch (e) {
      // Ignore packet parse errors
    }
  });

  // Send initial device specs
  ws.send(JSON.stringify({
    type: 'INIT_STATE',
    devices: devManager.devices,
    hardwareStatus: {
      hidConnected: devManager.hid.devicesAvailable,
      openRgbConnected: devManager.openRgb.connected
    }
  }));
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  SpectraPulse Engine (SignalRGB Master Clone)`);
  console.log(`  UI Studio:   http://localhost:${PORT}`);
  console.log(`  WebSocket:   ws://localhost:${PORT}`);
  console.log(`  Status:      Hardware Drivers Active & Ready`);
  console.log(`=======================================================`);
});

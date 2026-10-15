const net = require('net');

class OpenRGBClient {
  constructor(host = '127.0.0.1', port = 6742) {
    this.host = host;
    this.port = port;
    this.client = null;
    this.connected = false;
    this.devices = [];
    this.reconnectTimer = null;
  }

  connect() {
    return new Promise((resolve) => {
      if (this.client) {
        try { this.client.destroy(); } catch(e) {}
      }

      this.client = new net.Socket();
      this.client.setTimeout(2000);

      this.client.on('connect', () => {
        this.connected = true;
        console.log(`[OpenRGB Bridge] Connected to OpenRGB daemon at ${this.host}:${this.port}`);
        this.requestControllerCount();
        resolve(true);
      });

      this.client.on('error', (err) => {
        this.connected = false;
        resolve(false);
      });

      this.client.on('close', () => {
        this.connected = false;
      });

      try {
        this.client.connect(this.port, this.host);
      } catch (err) {
        resolve(false);
      }
    });
  }

  requestControllerCount() {
    if (!this.connected) return;
    const buf = Buffer.alloc(16);
    buf.write('ORGB', 0, 4, 'ascii');
    buf.writeUInt32LE(0, 4); // device index
    buf.writeUInt32LE(0, 8); // command: REQUEST_CONTROLLER_COUNT
    buf.writeUInt32LE(0, 12); // length 0
    this.client.write(buf);
  }

  updateLeds(deviceId, colors) {
    if (!this.connected || !this.client) return;
    try {
      const colorDataLen = colors.length * 4;
      const dataLen = 2 + 2 + colorDataLen;
      const buf = Buffer.alloc(16 + dataLen);

      buf.write('ORGB', 0, 4, 'ascii');
      buf.writeUInt32LE(deviceId, 4);
      buf.writeUInt32LE(1050, 8); // RGBCONTROLLER_UPDATELEDS
      buf.writeUInt32LE(dataLen, 12);

      buf.writeUInt16LE(0, 16); // reserved/size
      buf.writeUInt16LE(colors.length, 18); // led count

      let offset = 20;
      for (let i = 0; i < colors.length; i++) {
        const c = colors[i] || [0, 0, 0];
        buf.writeUInt8(c[0] || 0, offset++); // R
        buf.writeUInt8(c[1] || 0, offset++); // G
        buf.writeUInt8(c[2] || 0, offset++); // B
        buf.writeUInt8(0, offset++);        // A / unused
      }

      this.client.write(buf);
    } catch(err) {
      // Ignore dropped frames
    }
  }

  disconnect() {
    if (this.client) {
      try { this.client.destroy(); } catch(e) {}
      this.connected = false;
    }
  }
}

module.exports = OpenRGBClient;

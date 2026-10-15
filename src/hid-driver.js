let HID;
try {
  HID = require('node-hid');
} catch (e) {
  HID = null;
}

class HidDriver {
  constructor() {
    this.roccatDevice = null;
    this.gigabyteDevice = null;
    this.devicesAvailable = false;
    // Asynchronously attempt to scan so server startup is instantaneous
    setTimeout(() => this.initDevices(), 100);
  }

  initDevices() {
    if (!HID) {
      console.log('[HID Driver] node-hid not available, running in virtual canvas simulation mode.');
      return;
    }

    try {
      // Try opening directly by VID/PID with non-blocking try/catch
      try {
        this.roccatDevice = new HID.HID(0x1e7d, 0x2fee);
        console.log('[HID Driver] Connected to Roccat Vulcan TKL hardware directly!');
        this.initRoccat();
      } catch (e) {
        console.log('[HID Driver] Roccat Vulcan TKL hardware is busy (held by SignalRGB or exclusive lock). Running virtual sync.');
      }

      try {
        this.gigabyteDevice = new HID.HID(0x048d, 0x5702);
        console.log('[HID Driver] Connected to Gigabyte Motherboard LED Controller directly!');
      } catch (e) {
        // Quiet fallback
      }

      this.devicesAvailable = Boolean(this.roccatDevice || this.gigabyteDevice);
    } catch (err) {
      console.log('[HID Driver] Hardware scan fallback:', err.message);
    }
  }

  initRoccat() {
    if (!this.roccatDevice) return;
    try {
      this.roccatDevice.sendFeatureReport([0x15, 0x00, 0x01]);
      this.roccatDevice.sendFeatureReport([0x05, 0x04, 0x00, 0x04]);
      this.roccatDevice.sendFeatureReport([0x0a, 0x08, 0x00, 0xff, 0xf1, 0x00, 0x02, 0x02]);
    } catch (err) {
      // Ignore feature report error
    }
  }

  sendRoccatColors(keys, positions, colorLookupFn) {
    if (!this.roccatDevice) return;
    try {
      const RGBData = new Array(144 * 3).fill(0);

      for (let i = 0; i < keys.length; i++) {
        const kId = keys[i];
        const pos = positions[i];
        const col = colorLookupFn(pos[0], pos[1]) || [0, 0, 0];
        const index = (Math.floor(kId / 12) * 36) + (kId % 12);
        RGBData[index + 0] = col[0];
        RGBData[index + 12] = col[1];
        RGBData[index + 24] = col[2];
      }

      let packet1 = [0x00, 0xA1, 0x01, 0x01, 0xB4].concat(RGBData.slice(0, 60));
      this.roccatDevice.write(packet1);

      let sliceOffset = 60;
      for (let p = 0; p < 6; p++) {
        const chunk = RGBData.slice(sliceOffset, sliceOffset + 64);
        sliceOffset += 64;
        let packet = [0x00].concat(chunk);
        this.roccatDevice.write(packet);
      }
    } catch (err) {
      // Dropped write protection
    }
  }

  close() {
    if (this.roccatDevice) {
      try { this.roccatDevice.close(); } catch(e) {}
    }
    if (this.gigabyteDevice) {
      try { this.gigabyteDevice.close(); } catch(e) {}
    }
  }
}

module.exports = HidDriver;

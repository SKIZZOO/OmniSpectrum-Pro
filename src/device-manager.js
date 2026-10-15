const fs = require('fs');
const path = require('path');
const OpenRGBClient = require('./openrgb-client');
const HidDriver = require('./hid-driver');

class DeviceManager {
  constructor() {
    this.devices = [];
    this.openRgb = new OpenRGBClient();
    this.hid = new HidDriver();
    this.loadDeviceSpecs();
    this.initBridges();
  }

  loadDeviceSpecs() {
    const devDir = path.join(__dirname, '..', 'public', 'devices');
    try {
      const files = fs.readdirSync(devDir).filter(f => f.endsWith('.json'));
      this.devices = files.map(f => {
        const data = JSON.parse(fs.readFileSync(path.join(devDir, f), 'utf8'));
        return {
          ...data,
          enabled: true,
          position: data.defaultPosition || [10, 10],
          scale: data.defaultScale || 1.0,
          ledColors: []
        };
      });
      console.log(`[Device Manager] Loaded ${this.devices.length} hardware device specifications.`);
    } catch (err) {
      console.error('[Device Manager] Error loading device specs:', err);
    }
  }

  async initBridges() {
    const openRgbOk = await this.openRgb.connect();
    if (openRgbOk) {
      console.log('[Device Manager] OpenRGB bridge is ACTIVE.');
    } else {
      console.log('[Device Manager] OpenRGB daemon not running on port 6742 (Direct HID & Simulation active).');
    }
  }

  updateDevicePosition(deviceId, position) {
    const dev = this.devices.find(d => d.id === deviceId);
    if (dev) {
      dev.position = position;
      return true;
    }
    return false;
  }

  renderFrame(colorMatrix) {
    // colorMatrix contains sampled RGB for each device
    for (const dev of this.devices) {
      const devColors = colorMatrix[dev.id];
      if (!devColors) continue;
      dev.ledColors = devColors;

      // 1. Direct HID for Roccat Vulcan TKL
      if (dev.id === 'roccat-vulcan-tkl' && this.hid.roccatDevice) {
        this.hid.sendRoccatColors(dev.keys, dev.positions, (x, y) => {
          const idx = dev.positions.findIndex(p => p[0] === x && p[1] === y);
          return idx !== -1 ? devColors[idx] : [0, 0, 0];
        });
      }

      // 2. OpenRGB SDK forwarding (if connected)
      if (this.openRgb.connected && dev.openRgbId !== undefined) {
        this.openRgb.updateLeds(dev.openRgbId, devColors);
      }
    }
  }

  getDevicesState() {
    return this.devices.map(d => ({
      id: d.id,
      name: d.name,
      type: d.type,
      position: d.position,
      scale: d.scale,
      size: d.size,
      enabled: d.enabled,
      ledCount: d.names ? d.names.length : (d.zones ? d.zones.length : (d.sticks ? d.sticks.length * 10 : 0))
    }));
  }
}

module.exports = DeviceManager;

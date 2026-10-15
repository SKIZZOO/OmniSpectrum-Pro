const fs = require('fs');
const path = require('path');

// 1. Roccat Vulcan TKL
const roccatVulcanTKL = {
  id: "roccat-vulcan-tkl",
  name: "Roccat Vulcan TKL",
  type: "keyboard",
  vendorId: 0x1e7d,
  productId: 0x2fee,
  interface: 3,
  size: [17, 7],
  defaultPosition: [75, 70],
  defaultScale: 8.0,
  keys: [
    2,   13, 20, 25, 30,    40, 47, 53, 59, 65, 71, 77, 79, 92,
    3, 8, 14, 21, 26, 31, 36, 41, 48, 54, 60, 66, 72, 80,  84, 88, 93,
    4, 9, 15, 22, 27, 32, 37, 42, 49, 55, 61, 67, 73, 81,  85, 89, 94,
    5, 10, 16, 23, 28, 33, 38, 43, 50, 56, 62, 68, 74, 82,
    0, 6, 11, 17, 24, 29, 34, 39, 44, 51, 57, 63,       75,     90,
    1, 7, 12,           35,        58, 64, 70,  76,  86, 91, 95
  ],
  positions: [
    [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],         [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1],   [14, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2], [12, 2], [13, 2],   [14, 2], [15, 2], [16, 2],
    [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3],   [14, 3], [15, 3], [16, 3],
    [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4], [13, 4],
    [0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [11, 5],          [13, 5],            [15, 5],
    [0, 6], [1, 6], [2, 6],                         [6, 6],                         [10, 6], [11, 6], [12, 6], [13, 6],   [14, 6], [15, 6], [16, 6]
  ],
  names: [
    "Esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12",         "Mute",
    "`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-_", "=+", "Backspace",                        "Insert", "Home", "Page Up",
    "Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\",                               "Del", "End", "Page Down",
    "CapsLock", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "#", "Enter",
    "Left Shift", "<", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Right Shift",                                  "Up Arrow",
    "Left Ctrl", "Left Win", "Left Alt", "Space", "Right Alt", "Fn", "Menu", "Right Ctrl",  "Left Arrow", "Down Arrow", "Right Arrow"
  ]
};

// 2. Gigabyte A520 Aorus Elite Motherboard
const gigabyteMobo = {
  id: "gigabyte-a520",
  name: "Gigabyte A520 AORUS ELITE",
  type: "motherboard",
  vendorId: 0x048d,
  productId: 0x5702,
  size: [10, 10],
  defaultPosition: [10, 20],
  defaultScale: 10.0,
  zones: [
    { name: "Audio Path LED 1", pos: [1, 7] },
    { name: "Audio Path LED 2", pos: [1, 8] },
    { name: "Audio Path LED 3", pos: [1, 9] },
    { name: "Chipset Heatsink 1", pos: [7, 7] },
    { name: "Chipset Heatsink 2", pos: [8, 7] },
    { name: "Chipset Heatsink 3", pos: [7, 8] },
    { name: "Chipset Heatsink 4", pos: [8, 8] },
    { name: "ARGB Header 1 (D_LED1)", pos: [9, 1] },
    { name: "ARGB Header 2 (D_LED2)", pos: [9, 9] },
    { name: "12V RGB Header 1", pos: [1, 1] },
    { name: "12V RGB Header 2", pos: [5, 9] }
  ]
};

// 3. Gigabyte GeForce RTX 4070 Gaming OC
const gigabyteGpu = {
  id: "gigabyte-rtx4070",
  name: "GIGABYTE GeForce RTX 4070 Gaming OC",
  type: "gpu",
  size: [12, 4],
  defaultPosition: [30, 45],
  defaultScale: 8.0,
  zones: [
    { name: "Gigabyte Top Logo", pos: [3, 0] },
    { name: "Fan Ring 1 (Left)", pos: [2, 2] },
    { name: "Fan Ring 2 (Center)", pos: [6, 2] },
    { name: "Fan Ring 3 (Right)", pos: [10, 2] }
  ]
};

// 4. Corsair DDR4 RGB RAM (Dual / Quad Channel)
const corsairRam = {
  id: "corsair-ram",
  name: "Corsair RGB DDR4 RAM (32GB)",
  type: "ram",
  size: [4, 6],
  defaultPosition: [45, 20],
  defaultScale: 8.0,
  sticks: [
    {
      slot: 1,
      name: "DIMM #1 (8GB)",
      leds: Array.from({length: 10}, (_, i) => ({ name: `Slot 1 LED ${i+1}`, pos: [0, i * 0.5] }))
    },
    {
      slot: 2,
      name: "DIMM #2 (8GB)",
      leds: Array.from({length: 10}, (_, i) => ({ name: `Slot 2 LED ${i+1}`, pos: [1, i * 0.5] }))
    },
    {
      slot: 3,
      name: "DIMM #3 (8GB)",
      leds: Array.from({length: 10}, (_, i) => ({ name: `Slot 3 LED ${i+1}`, pos: [2, i * 0.5] }))
    },
    {
      slot: 4,
      name: "DIMM #4 (8GB)",
      leds: Array.from({length: 10}, (_, i) => ({ name: `Slot 4 LED ${i+1}`, pos: [3, i * 0.5] }))
    }
  ]
};

const devDir = path.join(__dirname, 'public', 'devices');
fs.writeFileSync(path.join(devDir, 'roccat-vulcan-tkl.json'), JSON.stringify(roccatVulcanTKL, null, 2));
fs.writeFileSync(path.join(devDir, 'gigabyte-a520.json'), JSON.stringify(gigabyteMobo, null, 2));
fs.writeFileSync(path.join(devDir, 'gigabyte-rtx4070.json'), JSON.stringify(gigabyteGpu, null, 2));
fs.writeFileSync(path.join(devDir, 'corsair-ram.json'), JSON.stringify(corsairRam, null, 2));

console.log("Device specifications generated successfully.");

// Made by art/warga/simpan.py: run it again instead of editing this.
export const COLS = 8;
export const PAGES = ["down", "down 0", "down 1", "down 2", "down 3", "down 4", "down 5", "down 6", "down 7", "down 8", "down 9", "down 10", "down 11", "down 12", "down 13", "down 14", "down 15", "down 16", "down 17", "down 18", "down 19", "down 20", "down 21", "down 22", "down 23", "down ~1", "down ~2", "down ~3", "down ~4", "down ~5", "down ~6", "sit down", "up", "up 0", "up 1", "up 2", "up 3", "up 4", "up 5", "up 6", "up 7", "up 8", "up 9", "up 10", "up 11", "up 12", "up 13", "up 14", "up 15", "up 16", "up 17", "up 18", "up 19", "up 20", "up 21", "up 22", "up 23", "up ~1", "up ~2", "up ~3", "up ~4", "up ~5", "up ~6", "sit up", "right", "right 0", "right 1", "right 2", "right 3", "right 4", "right 5", "right 6", "right 7", "right 8", "right 9", "right 10", "right 11", "right 12", "right 13", "right 14", "right 15", "right 16", "right 17", "right 18", "right 19", "right 20", "right 21", "right 22", "right 23", "right ~1", "right ~2", "right ~3", "right ~4", "right ~5", "right ~6", "sit right", "sit down ~1", "sit down ~2", "sit down ~3", "sit down ~4", "sit down ~5", "sit down ~6", "free down", "free down 0", "free down 1", "free down 2", "free down 3", "free down 4", "free down 5", "free down 6", "free down 7", "free down 8", "free down 9", "free down 10", "free down 11", "free down 12", "free down 13", "free down 14", "free down 15", "free down 16", "free down 17", "free down 18", "free down 19", "free down 20", "free down 21", "free down 22", "free down 23", "free down ~1", "free down ~2", "free down ~3", "free down ~4", "free down ~5", "free down ~6", "free sit down", "free up", "free up 0", "free up 1", "free up 2", "free up 3", "free up 4", "free up 5", "free up 6", "free up 7", "free up 8", "free up 9", "free up 10", "free up 11", "free up 12", "free up 13", "free up 14", "free up 15", "free up 16", "free up 17", "free up 18", "free up 19", "free up 20", "free up 21", "free up 22", "free up 23", "free up ~1", "free up ~2", "free up ~3", "free up ~4", "free up ~5", "free up ~6", "free sit up", "free right", "free right 0", "free right 1", "free right 2", "free right 3", "free right 4", "free right 5", "free right 6", "free right 7", "free right 8", "free right 9", "free right 10", "free right 11", "free right 12", "free right 13", "free right 14", "free right 15", "free right 16", "free right 17", "free right 18", "free right 19", "free right 20", "free right 21", "free right 22", "free right 23", "free right ~1", "free right ~2", "free right ~3", "free right ~4", "free right ~5", "free right ~6", "free sit right", "free sit down ~1", "free sit down ~2", "free sit down ~3", "free sit down ~4", "free sit down ~5", "free sit down ~6", "ride", "trunk side", "trunk front", "trunk back", "bare right", "sleep right", "drawn down", "drawn down 0", "drawn down 3", "drawn down 6", "drawn down 9", "drawn down 12", "drawn down 15", "drawn down 18", "drawn down 21", "drawn up", "drawn up 0", "drawn up 3", "drawn up 6", "drawn up 9", "drawn up 12", "drawn up 15", "drawn up 18", "drawn up 21", "drawn right", "drawn right 0", "drawn right 3", "drawn right 6", "drawn right 9", "drawn right 12", "drawn right 15", "drawn right 18", "drawn right 21"];
export const WHO = {
 "ciri": {
  "w": 32,
  "h": 61,
  "face": [
   11,
   14,
   12,
   12,
   21,
   1830
  ],
  "dy": 4,
  "sat": true,
  "k": 0.879,
  "sit": 1.071,
  "hip": 16,
  "tall": 60,
  "child": false,
  "drawn": true,
  "crown": 3,
  "arm": {
   "upper": "#e2dacd",
   "shade": "#a49c92",
   "cuff": "#fbf6ea",
   "fore": "#4a2f25",
   "under": "#2b1b18",
   "hand": "#4a2f25",
   "rolled": true
  },
  "leg": {
   "mid": "#383d32",
   "sole": "#4d3322",
   "toe": "#80573a"
  }
 },
 "theresa": {
  "w": 32,
  "h": 56,
  "face": [
   11,
   11,
   12,
   12,
   21,
   1512
  ],
  "dy": 4,
  "sat": true,
  "k": 0.829,
  "sit": 1.0,
  "hip": 15,
  "tall": 55,
  "child": false,
  "drawn": false,
  "crown": -1,
  "arm": {
   "upper": "#e6dcc6",
   "shade": "#b3a68f",
   "cuff": "#fbf4e4",
   "fore": "#a8483f",
   "under": "#8a3b34",
   "hand": "#efc4a4",
   "rolled": true
  },
  "leg": {
   "mid": "#6a4631",
   "sole": "#2b1b14",
   "toe": "#4a3022"
  }
 },
 "sebastian": {
  "w": 34,
  "h": 62,
  "face": [
   12,
   13,
   12,
   12,
   22,
   1674
  ],
  "dy": 5,
  "sat": true,
  "k": 0.953,
  "sit": 1.133,
  "hip": 17,
  "tall": 61,
  "child": false,
  "drawn": false,
  "crown": 1,
  "arm": {
   "upper": "#d8cdb6",
   "shade": "#a59a86",
   "cuff": "#f0e8d4",
   "fore": "#d29c7a",
   "under": "#b0785c",
   "hand": "#d29c7a",
   "rolled": true
  },
  "leg": {
   "mid": "#4a3b30",
   "sole": "#1b1310",
   "toe": "#3a2920"
  }
 },
 "andrew": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   14,
   12,
   10,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.918,
  "sit": 1.083,
  "hip": 16,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#211e27",
   "shade": "#0f0d13",
   "cuff": "#37333f",
   "fore": "#211e27",
   "under": "#0f0d13",
   "hand": "#ead3b8",
   "rolled": false
  },
  "leg": {
   "mid": "#6f6c76",
   "sole": "#4a4852",
   "toe": "#8d8a94"
  }
 },
 "ashley": {
  "w": 36,
  "h": 58,
  "face": [
   13,
   13,
   12,
   12,
   24,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.826,
  "sit": 0.954,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 1,
  "arm": {
   "upper": "#23202a",
   "shade": "#0f0d13",
   "cuff": "#3c3745",
   "fore": "#ead3b8",
   "under": "#c5a68e",
   "hand": "#ead3b8",
   "rolled": true
  },
  "leg": {
   "mid": "#ead3b8",
   "sole": "#0c0a10",
   "toe": "#1d1922"
  }
 },
 "fran": {
  "w": 28,
  "h": 50,
  "face": [
   9,
   13,
   12,
   10,
   18,
   1350
  ],
  "dy": 3,
  "sat": true,
  "k": 0.641,
  "sit": 0.775,
  "hip": 13,
  "tall": 50,
  "child": true,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#e9bd43",
   "shade": "#b98426",
   "cuff": "#fbe08a",
   "fore": "#f6e0d1",
   "under": "#d6b3a2",
   "hand": "#f6e0d1",
   "rolled": true
  },
  "leg": {
   "mid": "#e9bd43",
   "sole": "#2a1a18",
   "toe": "#4d2f28"
  }
 },
 "cahara": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.929,
  "sit": 1.1,
  "hip": 16,
  "tall": 60,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#d8beac",
   "shade": "#ab9287",
   "cuff": "#eeddcb",
   "fore": "#1f1b22",
   "under": "#0f0d12",
   "hand": "#1f1b22",
   "rolled": true
  },
  "leg": {
   "mid": "#262229",
   "sole": "#0d0b10",
   "toe": "#211d24"
  }
 },
 "guts": {
  "w": 44,
  "h": 78,
  "face": [
   17,
   19,
   12,
   12,
   29,
   2340
  ],
  "dy": 9,
  "sat": true,
  "k": 1.247,
  "sit": 1.383,
  "hip": 23,
  "tall": 75,
  "child": false,
  "drawn": true,
  "crown": 7,
  "arm": {
   "upper": "#1f1c25",
   "shade": "#0f0d12",
   "cuff": "#332f3b",
   "fore": "#4a2f25",
   "under": "#2b1b18",
   "hand": "#c28c6a",
   "rolled": true
  },
  "leg": {
   "mid": "#231f29",
   "sole": "#2b2c38",
   "toe": "#4b4d5c"
  }
 },
 "tenma": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   11,
   12,
   12,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.935,
  "sit": 1.108,
  "hip": 16,
  "tall": 60,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#545a4c",
   "shade": "#33382f",
   "cuff": "#737a67",
   "fore": "#545a4c",
   "under": "#33382f",
   "hand": "#e2b592",
   "rolled": false
  },
  "leg": {
   "mid": "#393b45",
   "sole": "#17120f",
   "toe": "#33281f"
  }
 },
 "cook": {
  "w": 38,
  "h": 58,
  "face": [
   14,
   12,
   12,
   11,
   25,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.876,
  "sit": 1.025,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#b33a36",
   "shade": "#7f2a32",
   "cuff": "#d9594a",
   "fore": "#cf9270",
   "under": "#a86c55",
   "hand": "#cf9270",
   "rolled": true
  },
  "leg": {
   "mid": "#2a2e3a",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "barista": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.912,
  "sit": 1.075,
  "hip": 16,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 1,
  "arm": {
   "upper": "#3b6a57",
   "shade": "#23423a",
   "cuff": "#5f957a",
   "fore": "#cf9270",
   "under": "#a86c55",
   "hand": "#cf9270",
   "rolled": true
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#0f0d12",
   "toe": "#1f1c24"
  }
 },
 "courier": {
  "w": 38,
  "h": 58,
  "face": [
   14,
   12,
   12,
   11,
   25,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.876,
  "sit": 1.025,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#d57a2c",
   "shade": "#9c4f1c",
   "cuff": "#f3a857",
   "fore": "#d57a2c",
   "under": "#9c4f1c",
   "hand": "#cf9270",
   "rolled": false
  },
  "leg": {
   "mid": "#2f3b58",
   "sole": "#5c5a66",
   "toe": "#b9b6bf"
  }
 },
 "nurse": {
  "w": 32,
  "h": 57,
  "face": [
   11,
   11,
   12,
   11,
   21,
   1539
  ],
  "dy": 5,
  "sat": true,
  "k": 0.856,
  "sit": 0.996,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": -1,
  "arm": {
   "upper": "#8fbcc1",
   "shade": "#5f8f96",
   "cuff": "#bfdfe0",
   "fore": "#8fbcc1",
   "under": "#5f8f96",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#5f8f96",
   "sole": "#8d8a96",
   "toe": "#e2dfe4"
  }
 },
 "guard": {
  "w": 34,
  "h": 59,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1593
  ],
  "dy": 5,
  "sat": true,
  "k": 0.888,
  "sit": 1.042,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#33466e",
   "shade": "#22304f",
   "cuff": "#50689a",
   "fore": "#b57a5a",
   "under": "#8a5745",
   "hand": "#b57a5a",
   "rolled": true
  },
  "leg": {
   "mid": "#2c3654",
   "sole": "#0f0d12",
   "toe": "#1f1c24"
  }
 },
 "fisher": {
  "w": 54,
  "h": 62,
  "face": [
   22,
   17,
   12,
   11,
   36,
   1674
  ],
  "dy": 5,
  "sat": true,
  "k": 0.865,
  "sit": 1.008,
  "hip": 15,
  "tall": 61,
  "child": false,
  "drawn": false,
  "crown": 4,
  "arm": {
   "upper": "#c9bb9d",
   "shade": "#8f8270",
   "cuff": "#e6dabd",
   "fore": "#b57a5a",
   "under": "#8a5745",
   "hand": "#b57a5a",
   "rolled": true
  },
  "leg": {
   "mid": "#47594a",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "nenek": {
  "w": 30,
  "h": 52,
  "face": [
   10,
   12,
   12,
   11,
   20,
   1404
  ],
  "dy": 2,
  "sat": true,
  "k": 0.694,
  "sit": 0.892,
  "hip": 13,
  "tall": 51,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#9c4257",
   "shade": "#6b2438",
   "cuff": "#c26c7d",
   "fore": "#9c4257",
   "under": "#6b2438",
   "hand": "#cf9f82",
   "rolled": false
  },
  "leg": {
   "mid": "#6d4632",
   "sole": "#4a2a30",
   "toe": "#7a4650"
  }
 },
 "driver": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   13,
   12,
   12,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.882,
  "sit": 1.033,
  "hip": 15,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 2,
  "arm": {
   "upper": "#2f7a50",
   "shade": "#1f5238",
   "cuff": "#58a878",
   "fore": "#2f7a50",
   "under": "#1f5238",
   "hand": "#b57a5a",
   "rolled": false
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "photographer": {
  "w": 32,
  "h": 58,
  "face": [
   11,
   11,
   11,
   12,
   23,
   1566
  ],
  "dy": 4,
  "sat": true,
  "k": 0.874,
  "sit": 1.062,
  "hip": 16,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#6b3a55",
   "shade": "#3a1f35",
   "cuff": "#985f78",
   "fore": "#6b3a55",
   "under": "#3a1f35",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#2f3b58",
   "sole": "#5a2420",
   "toe": "#a83c32"
  }
 },
 "student": {
  "w": 34,
  "h": 59,
  "face": [
   12,
   13,
   12,
   12,
   22,
   1593
  ],
  "dy": 5,
  "sat": true,
  "k": 0.865,
  "sit": 1.008,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 1,
  "arm": {
   "upper": "#8773a8",
   "shade": "#5b4a78",
   "cuff": "#b2a0cc",
   "fore": "#8773a8",
   "under": "#5b4a78",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#2f3b58",
   "sole": "#5c5a66",
   "toe": "#b9b6bf"
  }
 },
 "archivist": {
  "w": 34,
  "h": 58,
  "face": [
   12,
   11,
   12,
   12,
   22,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.882,
  "sit": 1.033,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#785a48",
   "shade": "#4a3530",
   "cuff": "#a07f64",
   "fore": "#785a48",
   "under": "#4a3530",
   "hand": "#cf9f82",
   "rolled": false
  },
  "leg": {
   "mid": "#453b48",
   "sole": "#241a18",
   "toe": "#4a3228"
  }
 },
 "keeper": {
  "w": 32,
  "h": 60,
  "face": [
   11,
   15,
   12,
   10,
   21,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.856,
  "sit": 0.996,
  "hip": 15,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 2,
  "arm": {
   "upper": "#80694a",
   "shade": "#5a4a34",
   "cuff": "#a68b63",
   "fore": "#80694a",
   "under": "#5a4a34",
   "hand": "#b57a5a",
   "rolled": false
  },
  "leg": {
   "mid": "#4a6156",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "stars": {
  "w": 32,
  "h": 60,
  "face": [
   11,
   14,
   11,
   12,
   23,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.862,
  "sit": 1.004,
  "hip": 15,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 2,
  "arm": {
   "upper": "#33447c",
   "shade": "#1f2a55",
   "cuff": "#5a6fae",
   "fore": "#33447c",
   "under": "#1f2a55",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#4a3a24",
   "toe": "#8f7446"
  }
 },
 "rider": {
  "w": 34,
  "h": 60,
  "face": [
   12,
   11,
   12,
   12,
   22,
   1620
  ],
  "dy": 5,
  "sat": true,
  "k": 0.935,
  "sit": 1.108,
  "hip": 16,
  "tall": 59,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#434d68",
   "shade": "#262b3b",
   "cuff": "#66738f",
   "fore": "#434d68",
   "under": "#262b3b",
   "hand": "#d0b0a0",
   "rolled": false
  },
  "leg": {
   "mid": "#262b3b",
   "sole": "#2b1b18",
   "toe": "#4a2f25"
  }
 },
 "fomo": {
  "w": 34,
  "h": 61,
  "face": [
   12,
   14,
   12,
   12,
   22,
   1647
  ],
  "dy": 5,
  "sat": true,
  "k": 0.879,
  "sit": 1.029,
  "hip": 15,
  "tall": 60,
  "child": false,
  "drawn": false,
  "crown": 3,
  "arm": {
   "upper": "#d3ad50",
   "shade": "#9a7a34",
   "cuff": "#f0d488",
   "fore": "#e4b495",
   "under": "#c48a70",
   "hand": "#e4b495",
   "rolled": true
  },
  "leg": {
   "mid": "#2f3b58",
   "sole": "#5c5a66",
   "toe": "#b9b6bf"
  }
 },
 "loss": {
  "w": 34,
  "h": 58,
  "face": [
   12,
   11,
   12,
   12,
   22,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.879,
  "sit": 1.029,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#54688c",
   "shade": "#303c59",
   "cuff": "#8198b8",
   "fore": "#cf9270",
   "under": "#a86c55",
   "hand": "#cf9270",
   "rolled": true
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#0f0d12",
   "toe": "#1f1c24"
  }
 },
 "calm": {
  "w": 32,
  "h": 57,
  "face": [
   11,
   11,
   12,
   11,
   21,
   1539
  ],
  "dy": 5,
  "sat": true,
  "k": 0.856,
  "sit": 0.996,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": -1,
  "arm": {
   "upper": "#66704a",
   "shade": "#3c4636",
   "cuff": "#8f9a68",
   "fore": "#66704a",
   "under": "#3c4636",
   "hand": "#cf9270",
   "rolled": false
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "sure": {
  "w": 34,
  "h": 59,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1593
  ],
  "dy": 5,
  "sat": true,
  "k": 0.888,
  "sit": 1.042,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#7a5077",
   "shade": "#4a2f4a",
   "cuff": "#a679a0",
   "fore": "#7a5077",
   "under": "#4a2f4a",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#80694a",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "dad": {
  "w": 34,
  "h": 58,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.865,
  "sit": 1.008,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#ece7dc",
   "shade": "#b9b2a4",
   "cuff": "#ffffff",
   "fore": "#ece7dc",
   "under": "#b9b2a4",
   "hand": "#cf9f82",
   "rolled": false
  },
  "leg": {
   "mid": "#565078",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "way-puller": {
  "w": 34,
  "h": 58,
  "face": [
   12,
   12,
   12,
   11,
   22,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.876,
  "sit": 1.025,
  "hip": 15,
  "tall": 58,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#8a6a48",
   "shade": "#4a3a2a",
   "cuff": "#b08a5e",
   "fore": "#b57a5a",
   "under": "#8a5745",
   "hand": "#b57a5a",
   "rolled": true
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "way-reader": {
  "w": 34,
  "h": 58,
  "face": [
   12,
   12,
   12,
   12,
   22,
   1566
  ],
  "dy": 5,
  "sat": true,
  "k": 0.865,
  "sit": 1.008,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": 0,
  "arm": {
   "upper": "#5b6342",
   "shade": "#3c4636",
   "cuff": "#7f8a5c",
   "fore": "#5b6342",
   "under": "#3c4636",
   "hand": "#cf9f82",
   "rolled": false
  },
  "leg": {
   "mid": "#453b48",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "way-waiter": {
  "w": 32,
  "h": 57,
  "face": [
   11,
   11,
   12,
   11,
   21,
   1539
  ],
  "dy": 5,
  "sat": true,
  "k": 0.856,
  "sit": 0.996,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": -1,
  "arm": {
   "upper": "#4b5c78",
   "shade": "#303c59",
   "cuff": "#7e8791",
   "fore": "#4b5c78",
   "under": "#303c59",
   "hand": "#e4b495",
   "rolled": false
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#0f0d12",
   "toe": "#1f1c24"
  }
 },
 "way-singer": {
  "w": 32,
  "h": 57,
  "face": [
   11,
   11,
   12,
   11,
   21,
   1539
  ],
  "dy": 5,
  "sat": true,
  "k": 0.856,
  "sit": 0.996,
  "hip": 15,
  "tall": 57,
  "child": false,
  "drawn": false,
  "crown": -1,
  "arm": {
   "upper": "#a4483f",
   "shade": "#6b2430",
   "cuff": "#c96b57",
   "fore": "#a4483f",
   "under": "#6b2430",
   "hand": "#cf9270",
   "rolled": false
  },
  "leg": {
   "mid": "#2b2a38",
   "sole": "#3a251d",
   "toe": "#6b4532"
  }
 },
 "henry": {
  "w": 34,
  "h": 61,
  "face": [
   12,
   13,
   12,
   12,
   22,
   1647
  ],
  "dy": 5,
  "sat": true,
  "k": 0.929,
  "sit": 1.1,
  "hip": 16,
  "tall": 60,
  "child": false,
  "drawn": false,
  "crown": 1,
  "arm": {
   "upper": "#ddd0b2",
   "shade": "#b0a184",
   "cuff": "#f3ead2",
   "fore": "#b9ab8c",
   "under": "#8d7f66",
   "hand": "#e0ab87",
   "rolled": true
  },
  "leg": {
   "mid": "#5e4630",
   "sole": "#1f1411",
   "toe": "#4a2f25"
  }
 }
};

export const WORD_BANK = [
  // Nature
  { word: "OCEAN",    clue: "A vast body of salt water covering most of Earth",         category: "nature" },
  { word: "RIVER",    clue: "A large natural stream of water flowing to the sea",       category: "nature" },
  { word: "FOREST",   clue: "A large area densely covered with trees",                  category: "nature" },
  { word: "DESERT",   clue: "A hot, dry, barren landscape with very little rain",       category: "nature" },
  { word: "GLACIER",  clue: "A slow-moving mass of ice formed from compacted snow",     category: "nature" },
  { word: "JUNGLE",   clue: "A dense tropical forest teeming with wildlife",            category: "nature" },
  { word: "VOLCANO",  clue: "A mountain that can erupt with lava and ash",              category: "nature" },
  { word: "CANYON",   clue: "A deep gorge carved by a river over millions of years",   category: "nature" },
  { word: "LAGOON",   clue: "A shallow body of water separated from a larger sea",      category: "nature" },
  { word: "TUNDRA",   clue: "A vast treeless Arctic plain with frozen subsoil",         category: "nature" },
  { word: "SWAMP",    clue: "A wetland area that is flooded with water",               category: "nature" },
  { word: "PRAIRIE",  clue: "A large open area of grassland, especially in North America", category: "nature" },
  // Objects
  { word: "TORCH",    clue: "A handheld device that produces light or fire",            category: "objects" },
  { word: "BRIDGE",   clue: "A structure built to span a gap or obstacle",              category: "objects" },
  { word: "CROWN",    clue: "A circular ornament worn on a royal head",                 category: "objects" },
  { word: "SHIELD",   clue: "A protective barrier held to deflect blows in battle",     category: "objects" },
  { word: "MIRROR",   clue: "A reflective surface that shows your image",               category: "objects" },
  { word: "CASTLE",   clue: "A large fortified medieval stone building",                category: "objects" },
  { word: "TEMPLE",   clue: "A sacred building dedicated to worship",                   category: "objects" },
  { word: "PALACE",   clue: "A grand official residence of royalty",                    category: "objects" },
  { word: "ROCKET",   clue: "A vehicle propelled upward by expelling exhaust gases",    category: "objects" },
  { word: "CLOCK",    clue: "A device used to measure and display time",                category: "objects" },
  { word: "LANTERN",  clue: "A portable lamp with a protective case around the light",  category: "objects" },
  { word: "COMPASS",  clue: "An instrument for finding direction using magnetic north",  category: "objects" },
  { word: "ANCHOR",   clue: "A heavy metal device dropped to stop a ship from drifting", category: "objects" },
  { word: "CANNON",   clue: "A large heavy gun that fires metal balls",                 category: "objects" },
  // Science
  { word: "PLANET",   clue: "A large celestial body orbiting a star",                   category: "science" },
  { word: "COMET",    clue: "An icy body that develops a tail when near the Sun",       category: "science" },
  { word: "ATOM",     clue: "The smallest unit of a chemical element",                  category: "science" },
  { word: "LASER",    clue: "A device that emits a narrow intense beam of light",       category: "science" },
  { word: "PRISM",    clue: "A transparent solid that splits light into a spectrum",    category: "science" },
  { word: "FOSSIL",   clue: "Preserved remains of an ancient organism in rock",         category: "science" },
  { word: "NEBULA",   clue: "A vast cloud of gas and dust in outer space",             category: "science" },
  { word: "QUASAR",   clue: "An extremely bright distant galactic nucleus",             category: "science" },
  // Animals
  { word: "EAGLE",    clue: "A large bird of prey with a hooked beak",                 category: "animals" },
  { word: "SHARK",    clue: "A large predatory fish with sharp teeth",                  category: "animals" },
  { word: "TIGER",    clue: "A large striped wild cat of Asia",                         category: "animals" },
  { word: "COBRA",    clue: "A venomous snake that can spread a hood",                  category: "animals" },
  { word: "FALCON",   clue: "A fast-diving bird of prey with pointed wings",           category: "animals" },
  { word: "LYNX",     clue: "A wild cat with tufted ears and a short tail",            category: "animals" },
  { word: "BISON",    clue: "A large North American grazing mammal",                    category: "animals" },
  { word: "CONDOR",   clue: "One of the world's largest flying birds",                  category: "animals" },
  // Abstract
  { word: "WISDOM",   clue: "The ability to make good judgments from experience",       category: "abstract" },
  { word: "SHADOW",   clue: "A dark area formed by blocking a light source",            category: "abstract" },
  { word: "STORM",    clue: "A violent weather event with strong winds and rain",       category: "abstract" },
  { word: "FLAME",    clue: "The glowing visible part of fire",                         category: "abstract" },
  { word: "THRONE",   clue: "The ceremonial seat of a monarch",                         category: "abstract" },
  { word: "RHYTHM",   clue: "A strong, regular repeated pattern of sound",              category: "abstract" },
  { word: "ENIGMA",   clue: "A puzzling or inexplicable person or situation",           category: "abstract" },
  { word: "SOLACE",   clue: "Comfort or consolation in a time of sadness",              category: "abstract" },
  { word: "VALOR",    clue: "Great courage in the face of danger",                      category: "abstract" },
  { word: "NEXUS",    clue: "A central connection linking things together",             category: "abstract" },
  // Materials
  { word: "MARBLE",   clue: "A hard polished rock used in sculpture and architecture",  category: "materials" },
  { word: "BRONZE",   clue: "A brownish-gold alloy of copper and tin",                  category: "materials" },
  { word: "STEEL",    clue: "A strong alloy made from iron and carbon",                 category: "materials" },
  { word: "OBSIDIAN", clue: "A hard black volcanic glass used as a tool or weapon",    category: "materials" },
  { word: "QUARTZ",   clue: "A hard crystalline mineral found in many rocks",           category: "materials" },
  { word: "AMBER",    clue: "Fossilized tree resin often containing ancient insects",   category: "materials" },
  { word: "GRANITE",  clue: "A coarse-grained igneous rock used in construction",      category: "materials" },
  // Music
  { word: "VIOLIN",   clue: "A bowed string instrument played under the chin",          category: "music" },
  { word: "CHORUS",   clue: "A repeated section of a song sung by a group",            category: "music" },
  { word: "SONATA",   clue: "A composition for one or two instruments in movements",    category: "music" },
  { word: "CELLO",    clue: "A large bowed string instrument held between the knees",  category: "music" },
  { word: "FLUTE",    clue: "A woodwind instrument played by blowing across a hole",   category: "music" },
  { word: "TEMPO",    clue: "The speed at which a piece of music is played",           category: "music" },
  // Places
  { word: "CAVERN",   clue: "A large underground cave or chamber",                      category: "places" },
  { word: "SUMMIT",   clue: "The highest point of a mountain",                          category: "places" },
  { word: "HARBOR",   clue: "A sheltered area of water where ships can dock",           category: "places" },
  { word: "BAZAAR",   clue: "A market in a Middle Eastern country",                     category: "places" },
  { word: "CITADEL",  clue: "A fortress protecting or dominating a city",               category: "places" },
  { word: "GROTTO",   clue: "A small picturesque cave",                                 category: "places" },
  // Weather
  { word: "THUNDER",  clue: "The loud booming sound following a lightning bolt",        category: "weather" },
  { word: "BLIZZARD", clue: "A severe snowstorm with strong winds and low visibility",  category: "weather" },
  { word: "TYPHOON",  clue: "A tropical storm occurring in the western Pacific",        category: "weather" },
  { word: "FROST",    clue: "A thin layer of ice crystals that forms on cold surfaces", category: "weather" },
  { word: "SQUALL",   clue: "A sudden violent gust of wind often with rain or snow",   category: "weather" },
];

// ─── Crossword Generator ───────────────────────────────────────────────────────
function canPlace(grid, word, row, col, direction) {
  const R = grid.length, C = grid[0].length;
  for (let i = 0; i < word.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    if (r < 0 || r >= R || c < 0 || c >= C) return false;
    const cell = grid[r][c];
    if (cell !== "." && cell !== word[i]) return false;
    // Check perpendicular neighbours don't conflict
    if (cell === ".") {
      if (direction === "across") {
        if (r > 0 && grid[r-1][c] !== ".") return false;
        if (r < R-1 && grid[r+1][c] !== ".") return false;
      } else {
        if (c > 0 && grid[r][c-1] !== ".") return false;
        if (c < C-1 && grid[r][c+1] !== ".") return false;
      }
    }
  }
  // Check cells before/after the word
  if (direction === "across") {
    if (col > 0 && grid[row][col-1] !== ".") return false;
    if (col + word.length < C && grid[row][col + word.length] !== ".") return false;
  } else {
    if (row > 0 && grid[row-1][col] !== ".") return false;
    if (row + word.length < R && grid[row + word.length] !== null && grid[row + word.length][col] !== ".") return false;
  }
  return true;
}

function placeWord(grid, word, row, col, direction) {
  for (let i = 0; i < word.length; i++) {
    const r = direction === "down" ? row + i : row;
    const c = direction === "across" ? col + i : col;
    grid[r][c] = word[i];
  }
}

export function generateLevel(levelNum, wordCount = 8) {
  const SIZE = Math.min(12 + Math.floor(levelNum / 3), 20);
  const seed = levelNum * 137;

  const pool = [...WORD_BANK].sort((a, b) => {
    const ha = ((a.word.charCodeAt(0) * seed) % 97);
    const hb = ((b.word.charCodeAt(0) * seed) % 97);
    return ha - hb;
  });

  const chosen = [];
  const usedWords = new Set();
  for (const w of pool) {
    if (chosen.length >= wordCount) break;
    if (!usedWords.has(w.word)) { chosen.push(w); usedWords.add(w.word); }
  }

  // Sort chosen by length descending for better placement
  chosen.sort((a, b) => b.word.length - a.word.length);

  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill("."));
  const placed = [];

  // Place first (longest) word in center horizontally
  if (chosen.length > 0) {
    const first = chosen[0];
    const col = Math.max(1, Math.floor((SIZE - first.word.length) / 2));
    const row = Math.floor(SIZE / 2);
    placeWord(grid, first.word, row, col, "across");
    placed.push({ ...first, row, col, direction: "across" });
  }

  // Place remaining words - multiple passes to maximize placement
  const unplaced = [];
  for (let wi = 1; wi < chosen.length; wi++) {
    const w = chosen[wi];
    let bestRow = -1, bestCol = -1, bestDir = null, bestScore = -999;

    for (const placed_w of placed) {
      for (let pi = 0; pi < placed_w.word.length; pi++) {
        for (let wi2 = 0; wi2 < w.word.length; wi2++) {
          if (placed_w.word[pi] !== w.word[wi2]) continue;

          const newDir = placed_w.direction === "across" ? "down" : "across";
          let row, col;
          if (newDir === "down") {
            col = placed_w.direction === "across" ? placed_w.col + pi : placed_w.col;
            row = placed_w.direction === "across" ? placed_w.row - wi2 : placed_w.row + pi - wi2;
          } else {
            row = placed_w.direction === "down" ? placed_w.row + pi : placed_w.row;
            col = placed_w.direction === "down" ? placed_w.col - wi2 : placed_w.col + pi - wi2;
          }

          if (canPlace(grid, w.word, row, col, newDir)) {
            // Score: prefer more intersections and central positions
            const centerDist = Math.abs(row - SIZE/2) + Math.abs(col - SIZE/2);
            const score = 10 - centerDist + wi2 * 2;
            if (score > bestScore) {
              bestScore = score; bestRow = row; bestCol = col; bestDir = newDir;
            }
          }
        }
      }
    }

    if (bestRow !== -1) {
      placeWord(grid, w.word, bestRow, bestCol, bestDir);
      placed.push({ ...w, row: bestRow, col: bestCol, direction: bestDir });
    } else {
      unplaced.push(w);
    }
  }

  // Try to place remaining words with brute force
  for (const w of unplaced) {
    let placed2 = false;
    for (let r = 1; r < SIZE - 1 && !placed2; r++) {
      for (let c = 1; c < SIZE - w.word.length && !placed2; c++) {
        if (canPlace(grid, w.word, r, c, "across")) {
          placeWord(grid, w.word, r, c, "across");
          placed.push({ ...w, row: r, col: c, direction: "across" });
          placed2 = true;
        }
      }
    }
    if (!placed2) {
      for (let r = 1; r < SIZE - w.word.length && !placed2; r++) {
        for (let c = 1; c < SIZE - 1 && !placed2; c++) {
          if (canPlace(grid, w.word, r, c, "down")) {
            placeWord(grid, w.word, r, c, "down");
            placed.push({ ...w, row: r, col: c, direction: "down" });
            placed2 = true;
          }
        }
      }
    }
  }

  // Clean up: remove unreachable empty rows/cols (optional, but trim grid)
  // Find bounds
  let minR = SIZE, maxR = 0, minC = SIZE, maxC = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] !== ".") {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  // Pad with 1 cell of margin
  const margin = 1;
  minR = Math.max(0, minR - margin);
  maxR = Math.min(SIZE - 1, maxR + margin);
  minC = Math.max(0, minC - margin);
  maxC = Math.min(SIZE - 1, maxC + margin);

  const trimmedGrid = grid.slice(minR, maxR + 1).map(row => row.slice(minC, maxC + 1));
  const adjustedWords = placed.map(({ word, clue, row, col, direction }) => ({
    word, clue, row: row - minR, col: col - minC, direction
  }));

  return {
    level: levelNum,
    grid: trimmedGrid,
    words: adjustedWords,
  };
}

// ─── Pre-built levels 1-10 (hand-crafted for quality) ─────────────────────────
const HAND_CRAFTED = {
  1: {
    level: 1,
    grid: [
      [".",".",".",".",".",".",".",".",".","."],
      [".",".",".",".",".",".","B",".",".",".",],
      [".",".",".",".","T","O","R","C","H","."],
      [".",".",".",".",".",".","I",".",".",".",],
      [".",".",".",".",".",".","D",".",".",".",],
      [".",".",".",".","E",".","G",".",".",".",],
      [".",".","P","L","A","N","E","T",".","."],
      [".",".",".",".","G",".",".",".",".",".",],
      [".",".",".",".","L",".",".",".",".",".",],
      [".",".","O","C","E","A","N",".",".",".",],
      [".",".",".",".",".",".",".",".",".","."],
    ],
    words: [
      { word:"TORCH",  clue:"A handheld stick that produces light or fire",    row:2,  col:4, direction:"across" },
      { word:"BRIDGE", clue:"A structure built to span an obstacle",            row:1,  col:6, direction:"down"   },
      { word:"PLANET", clue:"A large celestial body orbiting a star",           row:6,  col:2, direction:"across" },
      { word:"EAGLE",  clue:"A large bird of prey with a hooked beak",         row:5,  col:4, direction:"down"   },
      { word:"OCEAN",  clue:"A vast body of salt water covering most of Earth", row:9, col:2, direction:"across" },
    ]
  },
  2: {
    level: 2,
    grid: [
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".",".",".",".",".","S","T","O","R","M",".",".",".","."],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".","S","H","A","D","O","W",".",".",".",".",".",".",".",],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".",".",".","W","I","N","E","R","Y",".",".",".",".",".",],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
      [".",".",".",".",".",".",".",".",".",".",".",".",".",".",],
      [".",".",".",".",".","C","A","S","T","L","E",".",".",".",],
      [".",".",".",".",".",".",".",".",".",".",".",".",".","."],
    ],
    words: [
      { word:"STORM",  clue:"A violent weather event with strong winds and rain", row:3,  col:5, direction:"across" },
      { word:"SHADOW", clue:"A dark area formed by blocking light",               row:5,  col:1, direction:"across" },
      { word:"WINERY", clue:"A place where wine is produced and stored",          row:7,  col:3, direction:"across" },
      { word:"CASTLE", clue:"A large fortified medieval stone building",          row:10, col:5, direction:"across" },
    ]
  },
};

export function getLevelData(n) {
  if (HAND_CRAFTED[n]) return HAND_CRAFTED[n];
  return generateLevel(n, Math.min(6 + Math.floor(n / 2), 14));
}

export function getAllLevelsMeta() {
  return Array.from({ length: 20 }, (_, i) => {
    const level = i + 1;
    const data = getLevelData(level);
    return { level, total_words: data.words.length };
  });
}

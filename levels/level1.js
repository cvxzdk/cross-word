const level1 = {
  level: 1,
  grid: [
    [".", ".", ".", ".", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", ".", "B", ".", ".", "."],
    [".", ".", ".", ".", "T", "O", "R", "C", "H", "."],
    [".", ".", ".", ".", ".", ".", "I", ".", ".", "."],
    [".", ".", ".", ".", ".", ".", "D", ".", ".", "."],
    [".", ".", ".", ".", "E", ".", "G", ".", ".", "."],
    [".", ".", "P", "L", "A", "N", "E", "T", ".", "."],
    [".", ".", ".", ".", "G", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", "L", ".", ".", ".", ".", "."],
    [".", ".", "O", "C", "E", "A", "N", ".", ".", "."],
    [".", ".", ".", "L", ".", ".", ".", ".", ".", "."],
    [".", "C", "R", "O", "W", "N", ".", ".", ".", "."],
    [".", ".", ".", "C", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", "K", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", ".", ".", ".", ".", "."]
  ],
  words: [
    { word: "TORCH",  clue: "A handheld stick that produces light or fire",          row: 2,  col: 4, direction: "across" },
    { word: "BRIDGE", clue: "A structure built to span an obstacle",                  row: 1,  col: 6, direction: "down"   },
    { word: "PLANET", clue: "A large celestial body orbiting a star",                 row: 6,  col: 2, direction: "across" },
    { word: "EAGLE",  clue: "A large bird of prey with a hooked beak",               row: 5,  col: 4, direction: "down"   },
    { word: "OCEAN",  clue: "A vast body of salt water covering most of Earth",       row: 9,  col: 2, direction: "across" },
    { word: "CLOCK",  clue: "A device used to measure and display time",              row: 9,  col: 3, direction: "down"   },
    { word: "CROWN",  clue: "A circular ornament worn on a royal head",               row: 11, col: 1, direction: "across" }
  ]
};

export default level1;
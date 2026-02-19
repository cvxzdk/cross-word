const level2 = {
  level: 2,
  grid: [
    [".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", "G", ".", ".", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", "L", ".", ".", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", "O", ".", ".", ".", ".", ".", ".", ".", "."],
    [".", ".", ".", ".", ".", "S", ".", ".", ".", ".", ".", ".", "S", "."],
    [".", ".", ".", ".", ".", "S", "H", "A", "D", "O", "W", ".", "T", "."],
    [".", ".", ".", ".", ".", "T", ".", ".", "E", ".", ".", ".", "E", "."],
    [".", ".", "M", ".", ".", "O", ".", ".", "S", ".", "J", ".", "E", "."],
    [".", "W", "I", "N", "E", "R", "Y", ".", "E", "Q", "U", "A", "L", "."],
    [".", ".", "R", ".", ".", "M", ".", ".", "R", ".", "N", ".", ".", "."],
    [".", ".", "R", ".", ".", ".", ".", ".", "T", ".", "G", ".", ".", "."],
    [".", ".", "O", ".", ".", ".", ".", ".", ".", ".", "L", ".", ".", "."],
    [".", ".", "R", ".", ".", "C", "A", "S", "T", "L", "E", ".", ".", "."],
    [".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", ".", "."]
  ],
  words: [
    { word: "GLOSS",  clue: "A shiny surface finish or luster",                       row: 1,  col: 5,  direction: "down"   },
    { word: "SHADOW", clue: "A dark area formed by blocking light",                   row: 5,  col: 5,  direction: "across" },
    { word: "STORM",  clue: "A violent weather event with strong winds and rain",     row: 5,  col: 5,  direction: "down"   },
    { word: "WINERY", clue: "A place where wine is produced and stored",              row: 8,  col: 1,  direction: "across" },
    { word: "DESERT", clue: "A dry, barren landscape with very little rainfall",      row: 5,  col: 8,  direction: "down"   },
    { word: "EQUAL",  clue: "Having the same value, quantity or status",              row: 8,  col: 8,  direction: "across" },
    { word: "MIRROR", clue: "A reflective surface that shows your image",             row: 7,  col: 2,  direction: "down"   },
    { word: "JUNGLE", clue: "A dense tropical forest teeming with wildlife",          row: 7,  col: 10, direction: "down"   },
    { word: "STEEL",  clue: "A strong alloy made from iron and carbon",               row: 4,  col: 12, direction: "down"   },
    { word: "CASTLE", clue: "A large fortified medieval stone building",              row: 12, col: 5,  direction: "across" }
  ]
};

export default level2;
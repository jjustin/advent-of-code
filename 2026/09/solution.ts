import { dir, log } from "console";
import { input } from "./input";

type Grid = {
  [line: number]: {
    [row: number]: string;
  };
};

const grid: Grid = input.trim().split("\n").reduce((prev: Grid, line, i) => {
    prev[i] = line.trim().split("").reduce((innerPrev: { [row: number]: string }, ch, j) => {
        innerPrev[j] = ch;
        return innerPrev;
      }, {});
    return prev;
  }, {});

const solve = (inputGrid: Grid, completeGrid = false): number => {
  const grid: Grid = JSON.parse(JSON.stringify(inputGrid));

  let foundAtLeastOne = false;
  do {
    foundAtLeastOne = false;
    for (const [ix, line] of Object.entries(grid)) {
      const i = parseInt(ix);
      for (const [jx, ch] of Object.entries(line)) {
        const j = parseInt(jx);

        if (ch != ".") {
          continue;
        }

        let up = "|7F".includes(grid[i - 1]?.[j]);
        let down = "|LJ".includes(grid[i + 1]?.[j]);
        let left = "-FL".includes(grid[i]?.[j - 1]);
        let right = "-7J".includes(grid[i]?.[j + 1]);

        if ([up, down, left, right].filter((v) => !!v).length != 2) {
          up = up || "." == grid[i - 1]?.[j];
          down = down || "." == grid[i + 1]?.[j];
          left = left || "." == grid[i]?.[j - 1];
          right = right || "." == grid[i]?.[j + 1];
        }
        if ([up, down, left, right].filter((v) => !!v).length != 2) {
          continue;
        }

        foundAtLeastOne = true;

        let replace = ".";
        if (up && down) {
          replace = "|";
        }
        if (left && right) {
          replace = "-";
        }
        if (up && left) {
          replace = "J";
        }
        if (up && right) {
          replace = "L";
        }
        if (down && left) {
          replace = "7";
        }
        if (down && right) {
          replace = "F";
        }

        if (replace == ".") {
          throw "somethings wrong";
        }

        grid[i][j] = replace;
      }
    }
  } while (foundAtLeastOne);

  if (completeGrid) {
    if (!complete(grid)) {
      throw "no solution found"
    }
    return printTime(grid);
  }

  return printTime(grid);
};

type Direction = "top" | "bottom" | "left" | "right";

const directions: { [ix: string]: { [ix: string]: [number, number, Direction] } } = {
  "|": { top: [1, 0, "top"], bottom: [-1, 0, "bottom"] },
  "-": { left: [0, 1, "left"], right: [0, -1, "right"] },
  "J": { top: [0, -1, "right"], left: [-1, 0, "bottom"] },
  "L": { top: [0, 1, "left"], right: [-1, 0, "bottom"] },
  "7": { bottom: [0, -1, "right"], left: [1, 0, "top"] },
  "F": { bottom: [0, 1, "left"], right: [1, 0, "top"] },
};

const moves = { top: [-1, 0], bottom: [1, 0], left: [0, -1], right: [0, 1] }

const opposite = {top:"bottom", bottom:"top", left:"right", right: "left"}

const complete = (grid: Grid, i: number = 0, j:number = 1, sourceDirection: Direction = "left", depth = 1 ): boolean => {
  if (i == 0 && j == 0) {
    if (sourceDirection != "bottom") {
      throw "shouldn't be here"
    }

    const completeBlocks = Object.values(grid).reduce(
      (sum, line) => sum + Object.values(line).reduce(
        (sum2, ch) => sum2 += ch == "." || ch == "#" ? 0 : 1 , 0
      )
    , 0)
    return completeBlocks == depth
  }

  if (grid[i]?.[j] == "#" || grid[i]?.[j] == undefined) {
    return false
  }

  if (grid[i][j] != ".") {
    const nextDirection = directions[grid[i][j]][sourceDirection]
    if (nextDirection === undefined) {
      return false
    }
    return complete(grid, i + nextDirection[0], j + nextDirection[1], nextDirection[2], depth + 1)
  }

  for (const next of Object.keys(directions)) {
    const nextDirection = directions[next][sourceDirection]
    if (nextDirection === undefined) {
      continue
    }

    let breaksNeigbours = false
    for (const [direction, [dx, dy]] of Object.entries(moves)) {
      if (direction == sourceDirection || direction == opposite[nextDirection[2]]) {
        continue
      }
      const neighbour = grid[i + dx]?.[j + dy]
      if (neighbour == undefined || directions[neighbour] == undefined) {
        continue
      }

      if (opposite[direction] in directions[neighbour]) {
        breaksNeigbours = true
        break
      }
    }

    if (breaksNeigbours) {
      continue
    }

    grid[i][j] = next

    if (complete(grid, i + nextDirection[0], j + nextDirection[1], nextDirection[2], depth + 1)) {
      return true
    }
  }

  grid[i][j] = "."
  
  return false;
};


const printTime = (grid: Grid): number => {
  printGrid(grid)
  const cost = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
  };

  let out = 0;
  for (const [i, line] of Object.entries(grid)) {
    for (const [j, ch] of Object.entries(line)) {
      if ("#.".includes(ch)) {
        continue;
      }
      out += cost[ch] * (1 + 1000 * parseInt(j) + parseInt(i));
    }
  }

  return out;
};

const printGrid = (grid: Grid) => {
  for (let i = 0; i < Object.keys(grid).length; i++) {
    let l = "";
    for (let j = 0; j < Object.keys(grid[i]).length; j++) {
      l += grid[i][j];
    }
    log(l);
  }
  log();
};

log(solve(grid), solve(grid, true));

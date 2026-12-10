import { log } from "console";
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
    return printTime(complete(grid));
  }

  return printTime(grid);
};

type Cluster = [number, number][];

const complete = (grid: Grid): Grid => {
  const cluster: Cluster = [];

  for (const [ix, line] of Object.entries(grid)) {
    const i = parseInt(ix);
    for (const [jx, ch] of Object.entries(line)) {
      const j = parseInt(jx);

      if (ch != ".") {
        continue;
      }

      cluster.push([i,j])
    }
  }

  completeCluster(grid, cluster);

  return grid;
};


const completeCluster = (grid: Grid, cluster: Cluster, clusterIx = 0): boolean => {
  const [i, j] = cluster[clusterIx] as [number, number];

  const upConnects = "|7F.".split("");
  const downConnects = "|JL.".split("");
  const leftConnects = "-LF.".split("");
  const rightConnects = "-J7.".split("");

  const upNotConnects = [..."-JL#.".split(""), undefined];
  const downNotConnects = [..."-F7#.".split(""), undefined];
  const leftNotConnects = [..."|J7#.".split(""), undefined];
  const rightNotConnects = [..."|LF#.".split(""), undefined];

  const defs = {
    "|": {
      up: upConnects,
      down: downConnects,
      left: leftNotConnects,
      right: rightNotConnects,
    },
    "-": {
      up: upNotConnects,
      down: downNotConnects,
      left: leftConnects,
      right: rightConnects,
    },
    J: {
      up: upConnects,
      down: downNotConnects,
      left: leftConnects,
      right: rightNotConnects,
    },
    L: {
      up: upConnects,
      down: downNotConnects,
      left: leftNotConnects,
      right: rightConnects,
    },
    "7": {
      up: upNotConnects,
      down: downConnects,
      left: leftConnects,
      right: rightNotConnects,
    },
    F: {
      up: upNotConnects,
      down: downConnects,
      left: leftNotConnects,
      right: rightConnects,
    },
  };

  for (const ch of "|-JL7F".split("")) {
    const c = ch as "|" | "-" | "J" | "L" | "7" | "F";
    const def = defs[c];
    const matches = [
      def.up.includes(grid[i - 1]?.[j]),
      def.down.includes(grid[i + 1]?.[j]),
      def.left.includes(grid[i]?.[j - 1]),
      def.right.includes(grid[i]?.[j + 1]),
    ];

    if (matches.some((v) => !v)) {
      continue;
    }

    grid[i][j] = ch;

    const len = loopLength(grid, i, j);
    if (len != 0) {
      if (len == countPipeCells(grid)) {
        return true
      }
      continue;
    }

    if (completeCluster(grid, cluster, clusterIx+1)) {
      return true;
    }
  }

  grid[i][j] = ".";
  return false;
};

const loopLength = (grid: Grid, a: number, b: number): number => {
  type Direction = "top" | "bottom" | "left" | "right";

  const directions: { [ix: string]: { [ix: string]: [number, number, Direction] } } = {
    "|": { top: [1, 0, "top"], bottom: [-1, 0, "bottom"] },
    "-": { left: [0, 1, "left"], right: [0, -1, "right"] },
    "J": { top: [0, -1, "right"], left: [-1, 0, "bottom"] },
    "L": { top: [0, 1, "left"], right: [-1, 0, "bottom"] },
    "7": { bottom: [0, -1, "right"], left: [1, 0, "top"] },
    "F": { bottom: [0, 1, "left"], right: [1, 0, "top"] },
  };

  const startA = a;
  const startB = b;

  const startCell = grid[a]?.[b];
  if (!startCell || !directions[startCell]) {
    return 0;
  }

  let comingFrom = Object.keys(directions[startCell])[0];
  let count = 0;

  do {
    if (grid[a]?.[b] == ".") {
      return 0;
    }

    const [ax, bx, newComingFrom] = directions[grid[a]?.[b]]?.[comingFrom];;
    count++;

    a += ax;
    b += bx;
    
    comingFrom = newComingFrom;
  } while (a != startA || b != startB);

  // check we come back through a valid input
  if (!directions[grid[a][b]]?.[comingFrom]) {
    return 0;
  }

  return count;
};

// every cell that isn't "#" has to end up on the loop
const countPipeCells = (grid: Grid): number =>
  Object.values(grid).reduce(
    (prev, row) => prev + Object.values(row).filter((v) => v != "#").length,
    0,
  );

const printTime = (grid: Grid): number => {
  const cost = {
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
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

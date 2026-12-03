import { log } from "console";
import { input } from "./input";

const map: Array<Array<boolean>> = input.trim().split('\n')
  .map(
    (line) => line.trim().split("").map((char) => char == "#")
  )


const solve1 = (map: Array<Array<boolean>>) => {
  let out = 0;
  for (let x = 0; x < map.length; x++) {
    for (let y = 0; y < map[x].length; y++) {
      if (!map[x][y]) {
        continue;
      }

      for (let i = 1; x + i < map.length && y + 1 < map[x]?.length; i++){
        if (map[x + i][y + i] && map[x + i][y] && map[x][y + i]) {
          out++;
        }
      }
    }
  }

  return out
};

const solve2 = (map: Array<Array<boolean>>) => {
  let out = 0;

  let trees: number[][] = [];
  for (let x = 0; x < map.length; x++) {
    for (let y = 0; y < map[x].length; y++) {
      if (!map[x][y]) {
        continue;
      }
      trees.push([x,y])
    }
  }

  const check = ([x1, y1]: number[], [x2, y2]: number, remaining: number): boolean => {
    if (remaining == 1) {
      return map[x2]?.[y2] === true
    }

    if (!map[x1]?.[y1] || !map[x2]?.[y2]) {
      return false
    }

    const dx = y1 - y2
    const dy = x2 - x1

    const next = [x2 + dx, y2 + dy]
    if (next[0] == x1 && next[1] == y1) {
      return false
    }
    
    return check([x2,y2], [x2 + dx, y2 + dy], remaining-1)
  } 
  
  for (let i1 = 0; i1 < trees.length; i1++) {
    for (let i2 = 0; i2 < trees.length; i2++) {
      if (i1 == i2) {
        continue;
      }
      if (check(trees[i1], trees[i2], 3)) {
        out++
      }
    }
  }

  return out/4
}


log(solve1(map), solve2(map));

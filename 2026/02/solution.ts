import { log } from "console";
import { input } from "./input";

const field = "roygbv";

const solve1 = (program: string) => {
  let i = 0;
  for (const next of program) {
    const nextPos = field.indexOf(next);
    const currPos = field.indexOf(field[i % field.length] as string);
    i += nextPos - currPos
    if (nextPos <= currPos) {
      i += field.length
    }
  }
  return i;
};

const solve2 = (program: string) =>
  solve1(
    [..."rvbgyo"].reduce(
      (prev, curr) => prev + curr.repeat(program.split(curr).length - 1),
      "",
    ),
  );

log(solve1(input), solve2(input));

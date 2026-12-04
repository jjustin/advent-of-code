import { log } from "console";
import { input } from "./input";

const codes: Array<Array<string>> = input.trim().split('\n').map(v=>v.trim().split(""))

const solve1 = (codes: Array<Array<string>>) => {
  return codes.reduce((prev, curr) => prev + find(curr), 0);
}

const solve2 = (codes: Array<Array<string>>) => {
  return find(codes.flat(1))
}

const find = (code: string[]): number => {
  for (let l = 1; l <= code.length; l++) {
    if (valid(code, l)) {
      return l;
    }
  }

  throw("should not be here")
}

const valid = (code: string[], l: number): boolean =>  {
  const map: { [key: number]: string } = {};

  for (let i = 0; i < code.length; i++) {
    if (code[i] == '?') {
      continue;
    }
    
    const ix = i % l;
    if (map[ix] === undefined) {
      map[ix] = code[i] as string;
      continue;
    }

    if (map[ix] != code[i]) {
      return false;
    }
  }

  return true;
}

log(solve1(codes), solve2(codes));

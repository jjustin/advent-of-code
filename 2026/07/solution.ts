import { log } from "console";
import { input } from "./input";

import solver from "javascript-lp-solver";

type Row = {
  coeficients: { [key: string]: number }
  rhs: [number, number]
}

const rows: Row[] = input.trim().split('\n').map(v => v.trim()).map((line): Row => {
  const [key, command] = line.split(" is ") as [string, string];

  switch (true) {
    case command?.startsWith("at "):
      return {
        coeficients: { [key]: 1 },
        rhs: command.substring(3).split(",").map(v => parseInt(v)) as [number, number]
      }

    case command?.startsWith("between "):
      const [a, b] = command.substring(8).split(" and ") as [string, string]
      return {
        coeficients: { [key]: 1, [a]: -0.5, [b]: -0.5 },
        rhs: [0, 0]
      }
      
    default:
      const [diff, src] = command?.split(" from ") as [string, string]
      return {
        coeficients: { [key]: 1, [src]: -1 },
        rhs: diff.split(",").map(v => parseInt(v)) as [number, number]
      }
  }
})

const solve = (key: string): string => {
  const find = (axis: (0 | 1)) => {
    const variables: Record<string, { equal: number }>= {}
    const constraints: Record<string, Record<string, number>> = {}

    rows.forEach((row, i) => {
      const name = "row" + i;
      constraints[name] = { equal: row.rhs[axis] }
      for (const [coef, k] of Object.entries(row.coeficients)) {
        variables[coef] ??= { obj: 0 }
        variables[coef][name] = k
      }
    })
  
    const res = solver.Solve({
      optimize: "obj",
      opType: "min",
      constraints: constraints,
      variables: variables,
    })

    if (!res.feasible) throw `axis ${axis} not fesible for ${key}`
    return res[key]
  } 

  return find(0) + "," + find(1)
}

log(solve("SHOVEL"), solve("X"));


import { log } from "console";
import { input } from "./input";

type Params = {
  seed: string
  start: number
  length: number
}

const rows = input.trim().split('\n').map(v => v.trim()) as [string, string, string]
const params: Params = {
  seed: rows[0].replace("Seed: ", ""),
  start: parseInt(rows[1].replace("Password start: ", "")),
  length: parseInt(rows[2].replace("Password length: ", ""))
}

const cluster = (n: number) => {
  // zeros of (x^2)/2 - x/2 - (n-1) experessed from n*(n-1)/2
  return Math.floor(-1/2 + Math.sqrt(1/4 + 4 * 1/2 * (n-1))) + 1
}

const solve = (params: Params): string => {
  const find = (l: number) => {
    if (l <= params.seed.length) {
      return params.seed.charAt(l-1)
    }

    const n = cluster(l - params.seed.length)
    const clusterMax = (n + 1) * n / 2
    const ixInCluster = clusterMax - (l - params.seed.length)

    return find(n + ixInCluster)
  }

  let password = ""

  for (let i = 0; i < params.length; i++) {
    password += find(params.start + i)
  }
  
  return password
}

let step2offset = 100000000000000
log(solve(params), solve({...params, start: params.start+step2offset}));


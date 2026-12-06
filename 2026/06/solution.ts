import { log } from "console";
import { input } from "./input";

type Graph = {
  [ix: string]: string[];
};

const graph: Graph = input.trim().split('\n').reduce((map, line) => {
  const [ix, connectedTo] = line.trim().split("-")
  for (const i of [connectedTo.split(","), ix].flat()) {
    if (map[i] === undefined) {
      map[i] = []
    }
  }

  for (const i of connectedTo.split(",")) {
    map[i].push(ix)
    map[ix].push(i)
  }
  
  return map
}, {})

const solve1 = (graph: Graph) => {
  graph = JSON.parse(JSON.stringify(graph));

  while (Object.keys(graph).length > 1) {
    const toRemove: string[] = [];
    for (const node in graph) {
      if (graph[node]?.length < 4) {
        toRemove.push(node)
      }
    }

    for (const remove of toRemove) {
      delete graph[remove]
    }

    for (const node of Object.keys(graph)) {
      graph[node] = graph[node]?.filter(v => !toRemove.includes(v))
    }
  }

  return Object.keys(graph)[0]
}

const solve2 = (graph: Graph) => {
  const lookfor = "2026"

  const known: {[ix: string]: number[]} = {
    "1": [47, 30],
    "2": [29, 59],
    "3": [56, 35],
  }

  let lookForCandidates = []
  do {
    lookForCandidates = candidates(known, graph, lookfor)
    if (lookForCandidates.length == 1) {
      return lookForCandidates[0]?.join()
    }

    for (const ix of Object.keys(graph)) {
      const found = candidates(known, graph, ix)
      if (found.length == 1) {
        known[ix] = found[0]
        break
      }
    }
  } while (lookForCandidates.length > 0)

  throw "shouldnt be here"
}

const candidates = (known: {[ix: string]: number[]}, graph: Graph, lookFor: string) => {
  const [x1, y1] = known["1"] as number[]
  const d1 = distance(graph, "1", lookFor)
  let x = x1 + d1
  let y = y1
  let dx = 1
  let dy = 1

  const out = []
  do {
    if (Object.keys(known).every(k => manhattanDistance(x, y, known[k][0], known[k][1]) == distance(graph, k, lookFor))) {
      out.push([x,y])
    }
    
    if (y == y1) {
      dx = -dx
    }
    if (x == x1) {
      dy = -dy
    }

    x = x + dx
    y = y + dy
  } while(x != x1+d1)

  return out
}

const manhattanDistance = (xa: number, ya: number, xb: number, yb: number) => Math.abs(xa-xb) + Math.abs(ya-yb)

const distanceMemo: {[ix:string]: number} = {};
const distance = (graph: Graph, source:string, dst:string): number => {
  let memoKey = source + "_" + dst
  if (distanceMemo[memoKey]) {
    return distanceMemo[memoKey]
  }

  const queue = [{ node: source, dist: 0 }]
  const alreadyVisited: { [ix: string]: boolean} = {source: true}

  while (queue.length != 0) {
    const { node: curr, dist } = queue.shift() as { node: string; dist: number; }

    for (const next of graph[curr]) {
      if (next == dst) {
        distanceMemo[memoKey] = dist + 1
        return dist + 1
      }
      
      if (alreadyVisited[next]) {
        continue
      }
      alreadyVisited[next] = true;

      queue.push({node: next, dist: dist+1})
    }
  }

  throw "shouldnt be here"
}

log(solve1(graph), solve2(graph));


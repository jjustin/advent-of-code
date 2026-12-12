import { log } from "console";
import { input } from "./input";
import { PriorityQueue } from "@datastructures-js/priority-queue";

type Point = [number, number]
type Region = {
  shelter: Point;
  points: { [key: number]: { [key: number]: boolean } }
  robotStart: Point
  shelterToPoint: { [key: number]: { [key: number]: number } }
}
type Block = Region[]

const blocks: Block[] = input.trim().split('\n\n').map(block => {
  const candidatesObj = { ...[...Array(block.split("\n")[0]?.length).keys()] }
  block.split("\n").forEach(line => line.split("").forEach((ch, ix) => {
    if (ch != "#") {
      delete candidatesObj[ix]
    }
  }))

  const candidates = Object.values(candidatesObj).toSorted((a, b) => a - b)
  const regions: Region[] = Array.from(candidates, () => ({shelter: [-1, -1], points: {}, robotStart: [-1,-1], shelterToPoint: {}}))

  block.split("\n").filter((_, i) => i != 0).forEach((line, i) => {
    line.split("").forEach((ch, j) => {
      const regionIx = candidates.findIndex(ix => ix >= j) - 1
      const region = regions[regionIx] as Region
      const offset = candidates[regionIx] as number

      if (ch != "#") {
        region.points[i] ??= {}
        region.points[i][j - offset - 1] = true
      }
      
      if (ch == "S") {
        region.shelter = [i, j - offset - 1]
      }

      if (ch == "@") {
        region.robotStart = [i, j - offset - 1]
      }
    })
  })

  regions.pop()

  return regions
})

blocks.forEach(region => region.forEach(region => {
  type Move = {
    position: Point
    length: number
  }

  const queue: Move[] = [{ position: region.shelter, length: 0}]

  const moves: {[k:string]: Point} = {up: [-1,0], down: [1,0], left: [0,-1], right: [0,1]} 
  
  while (queue.length != 0) {
    const curr = queue.shift() as Move
    const [x, y] = curr.position
    if (region.shelterToPoint[x]?.[y] !== undefined) {
      continue
    }

    region.shelterToPoint[x] ??= {}
    region.shelterToPoint[x][y] = curr.length
    

    for (const [dx, dy] of Object.values(moves)) {
      const nextPoint: Point = [x + dx, y + dy]
      const [nx, ny] = nextPoint
      if (region.points[nx]?.[ny] == undefined) {
        continue
      }

      queue.push({position: nextPoint, length: curr.length+1})
    }
  }
}))


const solve1 = (blocks: Block[]): number => {
  return blocks.map(block => block.map(
    r => {
      const [x,y] = r.robotStart
      return r.shelterToPoint[x]?.[y] as number
    }).reduce((prev, curr) => prev + curr, 0)
  ).reduce((prev, curr) => prev * curr, 1)
}


const solve2 = (blocks: Block[]) => {
  return blocks.map(blockCost).reduce((prev, curr) => prev * curr, 1)
}

const pointEquals = (a: Point, b: Point) => a[0] == b[0] && a[1] == b[1]

const blockCost = (block: Block): number => {
  type Try = {
    positions: Point[]
    heuristic: number
    length: number
  }

  const queue = new PriorityQueue<Try>(
    (a: Try, b: Try) => a.heuristic - b.heuristic,
    [{ positions: block.map(r => r.robotStart), heuristic: 0, length: 0 }]
  )
  
  const moves: { [k: string]: Point } = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }
  const alreadySeenKey =  (p: Point[]) => p.map(([x,y]) => x+"x"+y).join("_")
  const alreadySeen: {[k: string]: boolean} = {}
  
  while (!queue.isEmpty()) {
    const curr = queue.dequeue() as Try

    const alreadySeenKeyValue = alreadySeenKey(curr.positions)
    if (alreadySeen[alreadySeenKeyValue]) {
      continue
    }
    alreadySeen[alreadySeenKeyValue] = true

    if (curr.positions.every((_, i) => pointEquals(curr.positions[i], block[i]?.shelter))) {
      return curr.length
    }


    for (const [dx, dy] of Object.values(moves)) {
      const nextPositions: Point[] = []

      for (const regionIx in curr.positions) {
        const currPoint = curr.positions[regionIx] as Point
        const nextPoint: Point = [currPoint[0] + dx, currPoint[1] + dy]
        const [nx, ny] = nextPoint
        if (block[regionIx]?.points[nx]?.[ny] == undefined) {
          nextPositions.push(curr?.positions[regionIx] as Point)
        } else {
          nextPositions.push(nextPoint)
        }
      }

      if (nextPositions.every((_, i) => pointEquals(nextPositions[i], curr.positions[i]))) {
        continue
      }

      const next = { positions: nextPositions, heuristic: curr.length + heuristic(block, nextPositions), length: curr.length + 1 }
      queue.enqueue(next)
    }
  }

  throw "shoulnt' be here"
}

const heuristic = (block: Block, positions: Point[]): number => {
  return positions.map((v, i) => block[i]?.shelterToPoint[positions[i][0]][positions[i][1]]).reduce(max, 0)
}

const max = (a:number, b:number) => a > b ? a : b 

log(solve1(blocks), solve2(blocks));


import { input } from "./input";

const counts: { [key: number]: number } = {};
for (const n of input.split("\n").map(Number)) {
  counts[n] = counts[n] ? counts[n] + 1 : 1;
}

let sorted: number[] = [];
for (const i of Object.keys(counts)) {
  let found = false;
  for (const j in sorted) {
    if (counts[i] > counts[sorted[j]]) {
      sorted.splice(j, 0, i);
      found = true;
      break;
    }
  }

  if (!found) {
    sorted.push(i);
  }
}

const l = sorted.length;

console.log(
  sorted[0] * sorted[1] * sorted[2],
  sorted[l - 3] * sorted[l - 2] * sorted[l - 1]
);

import { log } from "console";
import { input } from "./input";

type Action = {
  f: (n: number) => number,
  text: string,
}

const buttons: Array<string> = input.trim().split(' ').map(v=>v.trim())

const solve1 = (buttons: Array<string>) => {
  let found = {}
  search(parseActions(buttons), 0, 3, found)
  return Object.keys(found).map(v=>parseInt(v)).reduce((p, c) => c + p, 0)
}

const solve2 = (buttons: Array<string>) => {
  let found = {}
  search(parseActions(buttons), 0, -1, found)
  return Object.keys(found).map(v=>parseInt(v)).reduce((p, c) => c + p, 0)
}

const search = (actions: Action[], display: number, remainingDepth: number, found: {[k: number]: boolean}) => {
  if (remainingDepth == 0) {
    return
  }
  for (const action of actions) {
    const newDisplay = action.f(display)
    if ((newDisplay) >= 10000) {
      continue
    }
    if (remainingDepth < 0 && found[newDisplay]) {
      continue
    }
    found[newDisplay] = true
    search(actions, newDisplay, remainingDepth-1, found)
  }
}

const parseActions = (buttons: Array<string>) => {
  let actions: Action[] = []

  for (const press of buttons) {
    let action = undefined;

    switch (true) {
      case /\[\d+\]/.test(press):
        action = (n: number) => n * 10 + parseInt(press.match(/\d+/)[0])
        break
      case /\[\*\d+\]/.test(press):
        action = (n: number) => n * parseInt(press.match(/\d+/)[0])
        break
      case /\[\/\d+\]/.test(press):
        action = (n: number) => Math.floor(n / parseInt(press.match(/\d+/)[0]))
        break
      case /\[\d+->\d+\]/.test(press):
        const matches = press.match(/\d+/g)
        action = (n: number) => parseInt(n.toString().replaceAll(matches[0], matches[1]))
        break
      case press == "[oct]":
        action = (n: number) => parseInt(n.toString(8))
        break
      case press == "[bksp]":
        action = (n: number) => Math.floor(n/10)
        break
      default:
        throw "Should not be here " + press 
    }

    if (action == undefined) {
      throw "got undefined" + press
    }

    actions.push({ f: action, text: press })
  }

  return actions
} 

log(solve1(buttons), solve2(buttons));

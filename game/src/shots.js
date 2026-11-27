// Shot staging for screenshots: ?shot=start|play|end (with &seed=N) paints one
// fixed scene deterministically instead of running the loop.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";

export function stageShot(name, world) {
  if (name === "start") {
    world.reset();
    return { screen: SCREEN_TITLE, best: 1250 };
  }
  if (name === "play") {
    world.reset();
    // Fast-forward a real run: 14 seconds of play at seed 1, mid-day-1, with
    // corn, a knife, a fence and the farmer closing in.
    for (let i = 0; i < 14 * 60; i++) {
      world.step(1 / 60, { lane: 0, jump: i === 300, dash: false }, false);
      if (i === 420) world.step(1 / 60, { lane: 1, jump: false, dash: false }, false);
    }
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  // end: a caught run, late on day 3.
  world.reset();
  for (let i = 0; i < 26 * 60; i++) {
    const ev = world.step(1 / 60, { lane: 0, jump: false, dash: false }, false);
    if (world.state.over || world.state.won) break;
    void ev;
  }
  world.state.lives = 0;
  world.state.over = true;
  return { screen: SCREEN_OVER, best: 2480 };
}

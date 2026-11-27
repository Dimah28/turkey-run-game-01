// The world: everything that moves, and the rules that end a run.
// The turkey holds a fixed x and the farm scrolls past it. The farmer chases
// from behind on a gap meter (100 = far, 0 = caught): hits shrink the gap,
// corn and clean running grow it. Survive 12 days x 400 m and the turkey is
// pardoned; lose 3 lives or let the gap hit 0 and it is dinner.
import {
  BASE_SPEED, COMBO_MAX, DAYS, DAY_METERS, GAP_CORN, GAP_HIT, GAP_MAX,
  GRAVITY, JUMP_V, LANES, LIVES, POWERUPS, SPEED_PER_DAY, TURKEY_X,
} from "./config.js";

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_WIN = 4;
export const EVENT_CORN = 8;
export const EVENT_POWER = 16;

const OBSTACLE_KINDS = {
  // kind: [unlock day, must jump?, width]
  knife: [1, false, 46],
  fence: [1, true, 54],
  hay: [2, true, 64],
  oven: [3, true, 78],
  gravy: [4, false, 90],
};

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      score: 0,
      meters: 0,
      day: 1,
      lives: LIVES,
      combo: 0,
      corn: 0,
      gap: 70,
      speed: BASE_SPEED,
      time: 0,
      turkey: { lane: 1, y: LANES[1], vy: 0, jumping: false, tilt: 0 },
      obstacles: [],
      pickups: [],
      particles: [],
      effects: { shield: false, speedUntil: 0, magnetUntil: 0, slowmoUntil: 0 },
      invulnUntil: 0,
      dashUntil: 0,
      over: false,
      won: false,
      bg: 0,
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  function speed() {
    let s = BASE_SPEED + (state.day - 1) * SPEED_PER_DAY;
    if (state.time < state.effects.speedUntil) s *= 1.8;
    if (state.time < state.dashUntil) s *= 1.5;
    return s;
  }

  function unlockedKinds() {
    return Object.keys(OBSTACLE_KINDS).filter((k) => OBSTACLE_KINDS[k][0] <= state.day);
  }

  function spawnCluster() {
    const kinds = unlockedKinds();
    const lanes = [0, 1, 2].sort(() => random.next() - 0.5);
    const n = random.chance(0.25) && state.day >= 4 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const kind = random.pick(kinds);
      const lane = lanes[i];
      const x = 1000 + i * 130 + random.range(0, 80);
      if (kind === "knife") {
        state.obstacles.push({ kind, lane, x, y: -30, vy: 520 + state.day * 30, falling: true, w: 46 });
      } else {
        state.obstacles.push({ kind, lane, x, y: LANES[lane], w: OBSTACLE_KINDS[kind][2], falling: false });
      }
    }
    // Corn: a short line in a free lane, sometimes with a power-up at its end.
    const freeLane = lanes[n] ?? lanes[0];
    const nCorn = 3 + Math.floor(random.next() * 3);
    for (let i = 0; i < nCorn; i++) {
      state.pickups.push({ kind: "corn", lane: freeLane, x: 1020 + i * 46, taken: false });
    }
    if (random.chance(0.22)) {
      state.pickups.push({ kind: random.pick(POWERUPS), lane: freeLane, x: 1020 + nCorn * 46 + 30, taken: false });
    }
  }

  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      state.particles.push({
        x, y, vx: random.range(-120, 120), vy: random.range(-220, -40),
        life: random.range(0.3, 0.7), color,
      });
    }
  }

  function applyPower(kind) {
    const t = state.time;
    if (kind === "shield") state.effects.shield = true;
    if (kind === "speed") state.effects.speedUntil = t + 5;
    if (kind === "pardon") state.gap = Math.min(GAP_MAX, state.gap + 25);
    if (kind === "magnet") state.effects.magnetUntil = t + 8;
    if (kind === "heart") state.lives = Math.min(LIVES, state.lives + 1);
    if (kind === "slowmo") state.effects.slowmoUntil = t + 4;
  }

  function hitObstacle(ob) {
    if (state.time < state.invulnUntil) return 0;
    if (ob.kind === "gravy") {
      state.gap = Math.max(0, state.gap - 6);
      state.combo = 0;
      burst(TURKEY_X, state.turkey.y, "#c98f2e", 8);
      return EVENT_HIT;
    }
    if (state.effects.shield) {
      state.effects.shield = false;
      state.invulnUntil = state.time + 2.0;
      burst(TURKEY_X, state.turkey.y - 30, "#7fd4ff", 14);
      return EVENT_HIT;
    }
    state.lives -= 1;
    state.combo = 0;
    state.gap = Math.max(0, state.gap - 16);
    state.invulnUntil = state.time + 2.0; // a full 2 s to find a safe lane again
    burst(TURKEY_X, state.turkey.y - 30, "#e5484d", 16);
    if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  // dt: fixed step. input: { lane: -1|0|1 (change request), jump: bool, dash: bool }.
  // attract: on the title screen the world idles (turkey runs in place, no hazards).
  function step(dt, input, attract) {
    if (state.over || state.won) return 0;
    state.time += dt;
    const sp = speed();
    state.speed = sp;
    const t = state.turkey;

    if (attract) {
      state.bg += sp * dt * 0.4;
      t.y += (LANES[1] - t.y) * Math.min(1, dt * 6);
      return 0;
    }

    // Steering: change target lane, slide toward it; jump with gravity.
    if (input.lane !== 0) {
      t.lane = Math.max(0, Math.min(2, t.lane + input.lane));
    }
    if (input.jump && !t.jumping) {
      t.vy = JUMP_V;
      t.jumping = true;
    }
    if (input.dash) state.dashUntil = state.time + 0.35;
    if (t.jumping) {
      t.vy += GRAVITY * dt;
      t.y += t.vy * dt;
      if (t.y >= LANES[t.lane]) {
        t.y = LANES[t.lane];
        t.vy = 0;
        t.jumping = false;
      }
    } else {
      t.y += (LANES[t.lane] - t.y) * Math.min(1, dt * 10);
    }
    t.tilt = t.jumping ? Math.max(-0.4, Math.min(0.4, -t.vy / 2200)) : 0;

    const dist = (sp * dt) / 10; // 10 px = 1 m
    state.meters += dist;
    state.score += Math.round(dist);
    state.day = Math.min(DAYS, Math.floor(state.meters / DAY_METERS) + 1);
    state.bg += sp * dt;

    // Gap: clean running pulls away; the farmer never stops closing in.
    const frozen = state.time < state.effects.slowmoUntil;
    state.gap = Math.min(GAP_MAX, state.gap + dt * (frozen ? 2.2 : 0.9));
    if (!frozen) state.gap = Math.max(0, state.gap - dt * 0.55);
    if (state.gap <= 0) {
      state.over = true;
      return EVENT_OVER;
    }
    if (state.meters >= DAYS * DAY_METERS) {
      state.won = true;
      return EVENT_WIN;
    }

    // Spawning: a cluster roughly every 0.9 s of running.
    state._spawnIn = (state._spawnIn ?? 0.6) - dt;
    if (state._spawnIn <= 0) {
      spawnCluster();
      state._spawnIn = Math.max(0.55, 0.95 - state.day * 0.03);
    }

    let events = 0;
    const magnet = state.time < state.effects.magnetUntil;
    // Pickups.
    for (const p of state.pickups) {
      p.x -= sp * dt;
      if (magnet && Math.abs(p.x - TURKEY_X) < 260 && p.lane === t.lane) p.x -= 420 * dt;
      const dx = Math.abs(p.x - TURKEY_X);
      const dy = Math.abs(LANES[p.lane] - t.y);
      if (!p.taken && dx < 44 && dy < 56) {
        p.taken = true;
        if (p.kind === "corn") {
          state.corn += 1;
          state.combo = Math.min(COMBO_MAX, state.combo + 1);
          state.score += 10 * state.combo;
          state.gap = Math.min(GAP_MAX, state.gap + GAP_CORN);
          burst(p.x, LANES[p.lane] - 30, "#ffd23f", 6);
          events |= EVENT_CORN;
        } else {
          applyPower(p.kind);
          burst(p.x, LANES[p.lane] - 30, "#7fd4ff", 12);
          events |= EVENT_POWER;
        }
      }
    }
    state.pickups = state.pickups.filter((p) => !p.taken && p.x > -80);

    // Obstacles.
    for (const ob of state.obstacles) {
      ob.x -= sp * dt;
      if (ob.falling) {
        ob.y += ob.vy * dt;
        if (ob.y > LANES[ob.lane]) ob.y = LANES[ob.lane];
      }
      const dx = Math.abs(ob.x - TURKEY_X);
      if (dx < (ob.w / 2 + 26)) {
        const sameLane = ob.lane === t.lane;
        const onGround = t.y >= LANES[t.lane] - 8;
        let hits = false;
        if (sameLane && ob.kind === "knife") {
          // A falling knife only hurts once it has landed, and only if the
          // turkey is low (a high jump clears it).
          hits = ob.y >= LANES[ob.lane] - 30 && t.y >= LANES[t.lane] - 70;
        } else if (sameLane && OBSTACLE_KINDS[ob.kind][1]) {
          // Fence, hay bale, oven: jump over them or switch lanes.
          hits = onGround;
        } else if (sameLane) {
          // Gravy puddle: you run through it, it just slows the escape.
          hits = onGround;
        }
        if (hits) {
          events |= hitObstacle(ob);
          ob.x = -9999; // spent
        }
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x > -120);

    // Particles.
    for (const pt of state.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 500 * dt;
      pt.life -= dt;
    }
    state.particles = state.particles.filter((pt) => pt.life > 0);

    return events;
  }

  return { state, reset, step };
}

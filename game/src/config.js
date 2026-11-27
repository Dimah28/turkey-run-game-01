// PARDON OR PLATTER — Gobble Run. Config for the whole game: one place for
// every number the design hangs on, so tuning never means hunting through files.
export const W = 960;
export const H = 540;
export const LANES = [300, 384, 468]; // y of the three farm-track lanes
export const TURKEY_X = 190;
export const GRAVITY = 2400;
export const JUMP_V = -820;
export const LIVES = 3;
export const DAYS = 12; // 12 days to Thanksgiving; survive day 12 and get pardoned
export const DAY_METERS = 400; // one day lasts 400 m of running
export const BASE_SPEED = 230; // px/s on day 1
export const SPEED_PER_DAY = 16;
export const COMBO_MAX = 8;
export const GAP_MAX = 100; // farmer gap meter: 100 = far behind, 0 = caught
export const GAP_HIT = -16; // gap lost when an obstacle hits you
export const GAP_CORN = 1; // gap regained per corn cob
export const BEST_KEY = "pardon-or-platter-best";
export const STEP = 1 / 60;
export const POWERUPS = ["shield", "speed", "pardon", "magnet", "heart", "slowmo"];
export const POWERUP_NAMES = {
  shield: "Feather Shield — blocks one hit",
  speed: "Gravy Speed — double speed 5 s",
  pardon: "Pardon Ticket — farmer falls 25 back",
  magnet: "Corn Magnet — pulls corn 8 s",
  heart: "Extra Life — +1 heart, max 3",
  slowmo: "Slow-Mo — farmer frozen 4 s",
};

// Seeded random: the same seed always deals the same farm, so a screenshot
// (?shot=play&seed=1) and a bug report can replay the exact same run.
export function createRandom(seed) {
  let s = seed >>> 0 || 1;
  function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  }
  function range(min, max) {
    return min + next() * (max - min);
  }
  function pick(arr) {
    return arr[Math.floor(next() * arr.length)];
  }
  function chance(p) {
    return next() < p;
  }
  return { next, range, pick, chance };
}

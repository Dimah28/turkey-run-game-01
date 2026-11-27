// Renderer: all drawing, canvas 2D, no images. The farm is drawn fresh every
// frame from the world state, so a screenshot is always a real render of the
// game. Screens: title, play, paused, caught (over), pardoned (win).
import { DAYS, DAY_METERS, GAP_MAX, H, LANES, TURKEY_X, W } from "./config.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_PAUSED = "paused";
export const SCREEN_OVER = "over";
export const SCREEN_WIN = "win";

const POWERUP_COLORS = {
  shield: "#7fd4ff",
  speed: "#ffb020",
  pardon: "#ffffff",
  magnet: "#ff6b9d",
  heart: "#e5484d",
  slowmo: "#b18cff",
};
const POWERUP_GLYPH = {
  shield: "S",
  speed: "»",
  pardon: "P",
  magnet: "M",
  heart: "+",
  slowmo: "◷",
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  let scale = 1;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
  }
  window.addEventListener("resize", resize);
  resize();

  function sky(day) {
    // The sky warms as Thanksgiving (day 12) approaches.
    const warm = day / DAYS;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgb(${Math.round(135 - warm * 60)},${Math.round(180 - warm * 60)},${Math.round(235 - warm * 110)})`);
    g.addColorStop(1, `rgb(245,${Math.round(214 - warm * 60)},${Math.round(170 - warm * 40)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Sun.
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath();
    ctx.arc(830, 80, 34, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drift with the background offset.
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (const [cx, cy, s] of [[140, 70, 1], [520, 110, 0.7], [760, 50, 0.85]]) {
      const x = ((cx - 0) % 1100 + 1100) % 1100;
      ctx.beginPath();
      ctx.ellipse(x, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 30 * s, cy + 6, 30 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function farm(state) {
    // Distant barn + trees (slow parallax), fence posts, grass, lane tracks.
    const off = state.bg;
    ctx.fillStyle = "#7fae5a";
    ctx.fillRect(0, 250, W, 40);
    ctx.fillStyle = "#5d8a3c";
    ctx.fillRect(0, 285, W, H - 285);
    // Barn.
    const bx = 700 - ((off * 0.2) % 1200);
    ctx.fillStyle = "#a83c2a";
    ctx.fillRect(bx, 190, 130, 95);
    ctx.fillStyle = "#7c2a1e";
    ctx.beginPath();
    ctx.moveTo(bx - 10, 192);
    ctx.lineTo(bx + 65, 150);
    ctx.lineTo(bx + 140, 192);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f5e6c8";
    ctx.fillRect(bx + 50, 230, 30, 55);
    // Fence posts scrolling past.
    ctx.fillStyle = "#8a6b46";
    for (let i = 0; i < 14; i++) {
      const x = ((i * 90 - off) % 1080 + 1080) % 1080 - 60;
      ctx.fillRect(x, 268, 8, 26);
    }
    ctx.fillRect(0, 272, W, 4);
    // Lane tracks.
    for (const y of LANES) {
      ctx.fillStyle = "#c9a86a";
      ctx.fillRect(0, y + 8, W, 26);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      for (let i = 0; i < 12; i++) {
        const x = ((i * 110 - off * 1.0) % 1080 + 1080) % 1080 - 60;
        ctx.fillRect(x, y + 18, 46, 4);
      }
    }
  }

  function drawTurkey(state, time) {
    const t = state.turkey;
    const x = TURKEY_X;
    const y = t.y;
    const run = Math.sin(time * 14) * 6;
    const blink = state.time < state.invulnUntil && Math.floor(time * 12) % 2 === 0;
    if (blink) return; // invulnerability blink
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t.tilt || 0);
    // Tail feathers.
    ctx.fillStyle = "#8a5a2b";
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.45 - 0.2);
      ctx.beginPath();
      ctx.ellipse(-26, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#c98f4e";
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.45 - 0.2);
      ctx.beginPath();
      ctx.ellipse(-26, -26, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = "#e8a13c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-6 + run * 0.4, 26);
    ctx.moveTo(8, 6);
    ctx.lineTo(8 - run * 0.4, 26);
    ctx.stroke();
    // Body.
    ctx.fillStyle = "#a06a2c";
    ctx.beginPath();
    ctx.ellipse(0, -6, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c98f4e";
    ctx.beginPath();
    ctx.ellipse(6, -2, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = "#7c4f1d";
    ctx.beginPath();
    ctx.ellipse(-4, -8, 18, 11, -0.3 + run * 0.01, 0, Math.PI * 2);
    ctx.fill();
    // Head + beak + wattle.
    ctx.fillStyle = "#a06a2c";
    ctx.beginPath();
    ctx.arc(30, -30, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a13c";
    ctx.beginPath();
    ctx.moveTo(40, -32);
    ctx.lineTo(54, -28);
    ctx.lineTo(40, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e5484d";
    ctx.beginPath();
    ctx.ellipse(36, -18, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#141414";
    ctx.beginPath();
    ctx.arc(33, -33, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Shield bubble.
    if (state.effects.shield) {
      ctx.strokeStyle = "rgba(127,212,255,0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y - 8, 52, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawFarmer(state, time) {
    // The farmer's x follows the gap: gap 100 = far left, gap 0 = on the turkey.
    const gap = state.gap / GAP_MAX;
    const x = TURKEY_X - 46 - gap * 130;
    const y = LANES[1] + 6;
    const run = Math.sin(time * 12) * 5;
    ctx.save();
    ctx.translate(x, y);
    // Legs.
    ctx.strokeStyle = "#3b4a6b";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.lineTo(-4 + run * 0.5, 0);
    ctx.moveTo(6, -30);
    ctx.lineTo(6 - run * 0.5, 0);
    ctx.stroke();
    // Overalls + shirt.
    ctx.fillStyle = "#3b4a6b";
    ctx.fillRect(-14, -62, 28, 34);
    ctx.fillStyle = "#c94f32";
    ctx.fillRect(-14, -78, 28, 20);
    // Arms reaching forward, pitchfork.
    ctx.strokeStyle = "#c94f32";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(8, -72);
    ctx.lineTo(26, -52);
    ctx.stroke();
    ctx.strokeStyle = "#8a6b46";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(24, -88);
    ctx.lineTo(34, -30);
    ctx.stroke();
    ctx.strokeStyle = "#c0c0c0";
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(24 + i * 5, -88);
      ctx.lineTo(26 + i * 6, -102);
      ctx.stroke();
    }
    // Head + hat.
    ctx.fillStyle = "#f0c8a0";
    ctx.beginPath();
    ctx.arc(0, -88, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b4a1f";
    ctx.fillRect(-14, -98, 28, 7);
    ctx.fillRect(-8, -110, 16, 13);
    ctx.restore();
    // "FARMER" gap tag, bottom-left so it never covers the HUD.
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(8, H - 30, 150, 22);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FARMER", 14, H - 15);
    ctx.fillStyle = gap > 0.5 ? "#7ddc7d" : gap > 0.25 ? "#ffb020" : "#e5484d";
    ctx.fillRect(72, H - 25, 74 * gap, 12);
  }

  function drawObstacle(ob) {
    const y = ob.kind === "knife" ? ob.y : LANES[ob.lane];
    ctx.save();
    ctx.translate(ob.x, y);
    if (ob.kind === "knife") {
      // Warning shadow on the lane while it falls.
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.ellipse(0, LANES[ob.lane] + 22, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(0.5);
      ctx.fillStyle = "#c0c8d0";
      ctx.fillRect(-4, -26, 8, 34);
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(4, 8);
      ctx.lineTo(0, 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5a3a1a";
      ctx.fillRect(-5, -36, 10, 12);
    } else if (ob.kind === "fence") {
      ctx.fillStyle = "#8a6b46";
      ctx.fillRect(-26, -34, 52, 8);
      ctx.fillRect(-26, -18, 52, 8);
      ctx.fillRect(-24, -38, 7, 46);
      ctx.fillRect(17, -38, 7, 46);
    } else if (ob.kind === "hay") {
      ctx.fillStyle = "#d9a83c";
      ctx.beginPath();
      ctx.arc(0, -14, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a87e22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -14, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 9, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === "oven") {
      ctx.fillStyle = "#22252b";
      ctx.fillRect(-38, -58, 76, 58);
      ctx.fillStyle = "#ff7a1a";
      ctx.fillRect(-30, -46, 60, 26);
      ctx.fillStyle = "#3a3f47";
      ctx.fillRect(-30, -14, 60, 14);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OVEN", 0, -52 + 14);
      ctx.fillStyle = "rgba(255,122,26,0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 4, 44, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === "gravy") {
      ctx.fillStyle = "#8a5a1d";
      ctx.beginPath();
      ctx.ellipse(0, 8, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c98f2e";
      ctx.beginPath();
      ctx.ellipse(-8, 6, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPickup(p) {
    const y = LANES[p.lane] - 24;
    ctx.save();
    ctx.translate(p.x, y);
    if (p.kind === "corn") {
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3f7d2c";
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(0, 26);
      ctx.lineTo(10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c9a227";
      ctx.lineWidth = 1;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 5, -16);
        ctx.lineTo(i * 5, 14);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = POWERUP_COLORS[p.kind] || "#fff";
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#141414";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#141414";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(POWERUP_GLYPH[p.kind] || "?", 0, 1);
    }
    ctx.restore();
  }

  function hud(state, best) {
    // Top bar.
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, W, 52);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE ${state.score}`, 14, 30);
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(`DAY ${state.day}/${DAYS}`, 210, 29);
    ctx.fillText(`BEST ${best}`, 330, 29);
    // Distance to freedom: progress across 12 days.
    const total = DAYS * DAY_METERS;
    const frac = Math.min(1, state.meters / total);
    ctx.fillStyle = "#444";
    ctx.fillRect(470, 16, 220, 16);
    ctx.fillStyle = "#7ddc7d";
    ctx.fillRect(470, 16, 220 * frac, 16);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText(`${Math.floor(state.meters)} m to the woods`, 470, 46);
    // Lives as hearts.
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("♥".repeat(state.lives) + "♡".repeat(Math.max(0, 3 - state.lives)), 710, 30);
    // Combo.
    if (state.combo > 1) {
      ctx.fillStyle = "#ffd23f";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText(`COMBO x${state.combo}`, 820, 30);
    }
    ctx.textAlign = "left";
  }

  function overlay(title, lines, accent) {
    ctx.fillStyle = "rgba(10,10,16,0.72)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = accent;
    ctx.font = "bold 54px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, W / 2, 150);
    ctx.fillStyle = "#fff";
    ctx.font = "20px system-ui, sans-serif";
    lines.forEach((l, i) => ctx.fillText(l, W / 2, 200 + i * 32));
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = "#ffd23f";
    ctx.fillText("Press Space or click to play again — P pauses", W / 2, 200 + lines.length * 32 + 30);
    ctx.textAlign = "left";
  }

  function draw(state, screen, best, time) {
    ctx.clearRect(0, 0, W, H);
    sky(state.day);
    farm(state);
    for (const ob of state.obstacles) drawObstacle(ob);
    for (const p of state.pickups) if (!p.taken) drawPickup(p);
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life * 1.6);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    drawFarmer(state, time);
    drawTurkey(state, time);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) hud(state, best);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = "rgba(10,10,16,0.55)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffd23f";
      ctx.font = "bold 56px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PARDON OR PLATTER", W / 2, 120);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText("Gobble Run — the turkey's 12-day escape to Thanksgiving", W / 2, 160);
      ctx.font = "19px system-ui, sans-serif";
      const lines = [
        "3 lanes, 5 traps (knives, fences, hay, ovens, gravy), 6 power-ups, corn combo up to x8",
        "The farmer is right behind you — corn pulls you ahead, hits let him close in.",
        "Survive 12 days (4,800 m) and get PARDONED. Get caught and you're dinner.",
        "↑ / ↓ or W / S: change lane   •   Space / click: jump   •   Shift: dash   •   P: pause",
      ];
      lines.forEach((l, i) => ctx.fillText(l, W / 2, 210 + i * 30));
      ctx.fillStyle = "#ffd23f";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText("Press Space or click to run", W / 2, 370);
      if (best > 0) {
        ctx.fillStyle = "#fff";
        ctx.font = "18px system-ui, sans-serif";
        ctx.fillText(`Best score: ${best}`, W / 2, 405);
      }
      ctx.textAlign = "left";
    } else if (screen === SCREEN_PAUSED) {
      overlay("PAUSED", ["The farmer waits. The oven stays hot."], "#fff");
    } else if (screen === SCREEN_OVER) {
      overlay("ON THE PLATTER", [
        `Score ${state.score}  •  Day ${state.day} of ${DAYS}  •  ${Math.floor(state.meters)} m run  •  ${state.corn} corn`,
        "The farmer caught up. The oven was already warm.",
        `Best score: ${best}`,
      ], "#e5484d");
    } else if (screen === SCREEN_WIN) {
      overlay("PARDONED!", [
        `Score ${state.score}  •  12 days survived  •  4,800 m to the woods  •  ${state.corn} corn`,
        "The president pardons the turkey. You live to gobble another year.",
        `Best score: ${best}`,
      ], "#7ddc7d");
    }
  }

  return { draw, resize };
}

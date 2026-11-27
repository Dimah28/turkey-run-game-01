// Input: keyboard (arrows/WASD to change lane, Space to jump, Shift to dash,
// P pause, Enter/Space confirm) and mouse (move to steer a lane, click to jump).
// Lane changes are queued one per frame so a held key cannot skip two lanes.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  let laneQueue = 0;
  let jumpQueued = false;
  let dashQueued = false;
  let actions = 0;

  function lane(d) {
    laneQueue += d;
  }
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    switch (e.code) {
      case "ArrowUp":
      case "KeyW":
        lane(-1);
        e.preventDefault();
        break;
      case "ArrowDown":
      case "KeyS":
        lane(1);
        e.preventDefault();
        break;
      case "Space":
      case "ArrowUp2":
        jumpQueued = true;
        actions |= ACTION_CONFIRM;
        e.preventDefault();
        break;
      case "Enter":
        actions |= ACTION_CONFIRM;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        dashQueued = true;
        break;
      case "KeyP":
      case "Escape":
        actions |= ACTION_PAUSE;
        break;
    }
  });

  let lastMouseY = null;
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * 540;
    if (lastMouseY === null) {
      lastMouseY = y;
      return;
    }
    const dy = y - lastMouseY;
    if (dy > 40) {
      lane(1);
      lastMouseY = y;
    } else if (dy < -40) {
      lane(-1);
      lastMouseY = y;
    }
  });
  canvas.addEventListener("mousedown", () => {
    jumpQueued = true;
    actions |= ACTION_CONFIRM;
  });

  return {
    // Consumed once per fixed step by the world.
    direction() {
      const d = Math.max(-1, Math.min(1, laneQueue));
      const jump = jumpQueued;
      const dash = dashQueued;
      laneQueue = 0;
      jumpQueued = false;
      dashQueued = false;
      return { lane: d, jump, dash };
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
  };
}

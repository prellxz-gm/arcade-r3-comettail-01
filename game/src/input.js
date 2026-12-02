// Comet Tail — keyboard input: arrows/WASD steer, Space dashes,
// Enter starts, R restarts instantly. State lives here, read each frame.
export function createInput() {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    dashQueued: false,
    startQueued: false,
    restartQueued: false,
  };
}

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
};

export function attachInput(input, onFirstGesture) {
  let gestured = false;
  function gesture() {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  }
  window.addEventListener('keydown', (event) => {
    gesture();
    const dir = KEYMAP[event.code];
    if (dir) {
      input[dir] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Space') {
      input.dashQueued = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter') {
      input.startQueued = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'KeyR') {
      input.restartQueued = true;
      return;
    }
  });
  window.addEventListener('keyup', (event) => {
    const dir = KEYMAP[event.code];
    if (dir) input[dir] = false;
  });
  window.addEventListener('blur', () => {
    input.left = false;
    input.right = false;
    input.up = false;
    input.down = false;
  });
}

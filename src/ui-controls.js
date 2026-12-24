
const root = document.getElementById('game-root');
const fullBtn = document.getElementById('fullscreen-btn');
const fullLabel = document.getElementById('fullscreen-label');
const rotateBtn = document.getElementById('orientation-btn');
const rotateLabel = document.getElementById('orientation-label');
const toast = document.getElementById('display-toast');

let landscapeLocked = false;
let toastTimer;

function message(text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function isFull() {
  return !!(document.fullscreenElement ||
    document.webkitFullscreenElement);
}

function updateFull() {
  if (fullLabel) {
    fullLabel.textContent = isFull() ? 'EXIT FULL' : 'FULLSCREEN';
  }
}

function updateRotation() {
  if (!rotateLabel || !rotateBtn) return;
  rotateLabel.textContent = landscapeLocked
    ? 'LANDSCAPE LOCK'
    : 'AUTO ROTATE';
  rotateBtn.dataset.mode = landscapeLocked
    ? 'landscape'
    : 'auto';
}

async function toggleFullscreen() {
  try {
    if (isFull()) {
      const exit = document.exitFullscreen ||
        document.webkitExitFullscreen;
      if (exit) await exit.call(document);
    } else {
      const target = root || document.documentElement;
      const enter = target.requestFullscreen ||
        target.webkitRequestFullscreen;
      if (!enter) {
        message('Fullscreen is not supported by this browser.');
        return;
      }
      await enter.call(target);
    }
  } catch (error) {
    message('Browser blocked fullscreen. Try again.');
  }
  updateFull();
}

async function toggleRotation() {
  if (landscapeLocked) {
    try {
      screen.orientation?.unlock?.();
    } catch (error) {}
    landscapeLocked = false;
    updateRotation();
    message('Automatic rotation enabled.');
    return;
  }

  if (!isFull()) {
    await toggleFullscreen();
  }

  if (!isFull()) {
    message('Enter fullscreen first, then try landscape lock.');
    return;
  }

  if (!screen.orientation?.lock) {
    message('Your browser does not support landscape lock. Rotate manually.');
    return;
  }

  try {
    await screen.orientation.lock('landscape');
    landscapeLocked = true;
    updateRotation();
    message('Landscape lock enabled.');
  } catch (error) {
    message('Landscape lock unavailable. Enable Auto-rotate on your phone.');
  }
}

fullBtn?.addEventListener('click', toggleFullscreen);
rotateBtn?.addEventListener('click', toggleRotation);

document.addEventListener('fullscreenchange', () => {
  updateFull();
  if (!isFull() && landscapeLocked) {
    landscapeLocked = false;
    updateRotation();
  }
});

window.addEventListener('orientationchange', () => {
  window.dispatchEvent(new Event('resize'));
});

updateFull();
updateRotation();

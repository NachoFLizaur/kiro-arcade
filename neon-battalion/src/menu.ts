// All three versions ship together — buttons are always enabled.
// (The legacy window.__V2_READY__ / __V3_READY__ flags are still set by V2/V3
// entry points but are no longer required for the menu to function.)

declare global {
  interface Window {
    __V2_READY__?: boolean;
    __V3_READY__?: boolean;
    enableVersion?: (v: 'v2' | 'v3') => void;
  }
}

// Focus highlight magnitudes mirror index.html's `.menu-btn:hover` styling so the
// keyboard selection looks consistent with mouse hover.
const FOCUS_SHADOW = '0 0 20px #00ffff, 0 0 40px #00ffff44';
const FOCUS_TRANSFORM = 'scale(1.04)';

// Tracks the currently registered keyboard handler so repeated showMenu() calls
// (the overlay is toggled via the `.active` class rather than removed) never leak
// duplicate keydown listeners.
let activeKeydownHandler: ((e: KeyboardEvent) => void) | null = null;
let activeObserver: MutationObserver | null = null;

export function showMenu(): void {
  const overlay = document.getElementById('menu-overlay');
  if (!overlay) return;
  overlay.classList.add('active');

  const v2 = document.getElementById('btn-v2') as HTMLButtonElement | null;
  const v3 = document.getElementById('btn-v3') as HTMLButtonElement | null;
  if (v2) v2.disabled = false;
  if (v3) v3.disabled = false;

  setupKeyboardNav(overlay);
}

function setupKeyboardNav(overlay: HTMLElement): void {
  const buttons = (['btn-v1', 'btn-v2', 'btn-v3']
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLButtonElement => el instanceof HTMLButtonElement));
  if (buttons.length === 0) return;

  // Avoid leaking listeners/observers across repeated showMenu() calls.
  teardownKeyboardNav();

  let selectedIndex = 0;

  const updateFocus = (): void => {
    buttons.forEach((btn, i) => {
      if (i === selectedIndex) {
        btn.style.boxShadow = FOCUS_SHADOW;
        btn.style.transform = FOCUS_TRANSFORM;
      } else {
        btn.style.boxShadow = '';
        btn.style.transform = '';
      }
    });
  };

  // Move selection in the given direction, skipping disabled buttons and wrapping.
  const move = (direction: 1 | -1): void => {
    const count = buttons.length;
    let next = selectedIndex;
    for (let step = 0; step < count; step++) {
      next = (next + direction + count) % count;
      if (!buttons[next].disabled) {
        selectedIndex = next;
        updateFocus();
        return;
      }
    }
  };

  const keydownHandler = (e: KeyboardEvent): void => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        move(-1);
        break;
      case 'Enter': {
        e.preventDefault();
        const target = buttons[selectedIndex];
        teardownKeyboardNav();
        target.click();
        break;
      }
      default:
        break;
    }
  };

  const mouseHandlers = buttons.map((btn, i) => {
    const onEnter = (): void => {
      if (btn.disabled) return;
      selectedIndex = i;
      updateFocus();
    };
    btn.addEventListener('mouseenter', onEnter);
    return { btn, onEnter };
  });

  document.addEventListener('keydown', keydownHandler);
  activeKeydownHandler = keydownHandler;

  // The overlay is shown/hidden via the `.active` class (not removed from the DOM),
  // so tear down when it loses `.active` OR is removed entirely.
  const observer = new MutationObserver(() => {
    if (!document.body.contains(overlay) || !overlay.classList.contains('active')) {
      mouseHandlers.forEach(({ btn, onEnter }) => btn.removeEventListener('mouseenter', onEnter));
      teardownKeyboardNav();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  activeObserver = observer;

  // Ensure selection starts on an enabled button, then apply the initial highlight.
  if (buttons[selectedIndex].disabled) move(1);
  updateFocus();
}

function teardownKeyboardNav(): void {
  if (activeKeydownHandler) {
    document.removeEventListener('keydown', activeKeydownHandler);
    activeKeydownHandler = null;
  }
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }
}

// Kept for backwards compatibility with V2/V3 entry points that may call it.
window.enableVersion = (v: 'v2' | 'v3') => {
  if (v === 'v2') window.__V2_READY__ = true;
  if (v === 'v3') window.__V3_READY__ = true;
  const btn = document.getElementById(`btn-${v}`) as HTMLButtonElement | null;
  if (btn) btn.disabled = false;
};

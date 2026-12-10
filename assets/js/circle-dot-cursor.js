// Cursor pairs: `arrow` is the default pointer, `link` is shown over clickable elements.
// Each is a file in assets/cursors/: a static .cur, or an animated .ani that is unpacked
// at runtime (browsers can't play .ani themselves, but its frames are plain .cur images).
// Hotspots (the exact click point) are stored in the files. If one is misplaced, override it
// with `arrowHotspot: [x, y]` and/or `linkHotspot: [x, y]` in image pixels from the top-left.
// Optional `scale` shrinks both cursors of a pair (e.g. 128 / 48 shows a 128px image at 48px).
const CURSOR_DIR = './assets/cursors/';
const CURSOR_PAIRS = {
  ios: { label: 'iPadOS', arrow: 'ios-arrow.cur', link: 'ios-link.cur' },
  silver: { label: 'Silver Cursors', arrow: 'silver-arrow.cur', link: 'silver-link.ani' },
  windows7: { label: 'Windows 7', arrow: 'windows7-arrow.cur', link: 'windows7-link.cur' },
  macosx: { label: 'Mac OS X', arrow: 'macosx-arrow.cur', link: 'macosx-link.cur' },
  ubuntu: { label: 'Ubuntu', arrow: 'ubuntu-arrow.cur', link: 'ubuntu-link.cur' },
  aoe2: { label: 'Age of Empires II', arrow: 'aoe2-arrow.cur', link: 'aoe2-link.cur' },
  lozoot: { label: 'The Legend of Zelda: Ocarina of Time', arrow: 'lozoot-arrow.ani', link: 'lozoot-link.ani' },
  lol: { label: 'League of Legends Legacy', arrow: 'lol-arrow.cur', link: 'lol-link.cur' },
  loln: { label: 'League of Legends', arrow: 'loln-arrow.ani', link: 'loln-link.cur' },
  sc: { label: 'StarCraft', arrow: 'sc-arrow.ani', link: 'sc-link.ani' },
  persona5: { label: 'Persona 5', arrow: 'persona5-arrow.ani', link: 'persona5-link.ani' },
  'animal-crossing': { label: 'Animal Crossing Leaf & Bag of Bells', arrow: 'animal-crossing-arrow.cur', link: 'animal-crossing-link.cur', arrowHotspot: [5.625, 0], linkHotspot: [7.125, 7.125], scale: 128 / 48 },
  'cs2-m9-bayonet': { label: 'Counter-Strike 2 M9 Bayonet Gold', arrow: 'cs2-m9-bayonet-arrow.cur', link: 'cs2-m9-bayonet-link.cur', linkHotspot: [32, 0] },
  cyberpunk2077: { label: 'Cyberpunk 2077', arrow: 'cyberpunk2077-arrow.cur', link: 'cyberpunk2077-link.cur' },
  'elden-ring-malenia': { label: 'Elden Ring Malenia Helm & Sword', arrow: 'elden-ring-malenia-arrow.cur', link: 'elden-ring-malenia-link.cur', linkHotspot: [14, 4] },
  'ffvii-cloud': { label: 'Final Fantasy VII Rebirth Cloud Strife & Buster Sword', arrow: 'ffvii-cloud-arrow.cur', link: 'ffvii-cloud-link.cur' },
  'fire-emblem-byleth': { label: 'Fire Emblem Byleth Female & Sword of the Creator', arrow: 'fire-emblem-byleth-arrow.cur', link: 'fire-emblem-byleth-link.cur', linkHotspot: [64, 0] },
  'stickmin-calvin': { label: 'Henry Stickmin Charles Calvin', arrow: 'stickmin-calvin-arrow.ani', link: 'stickmin-calvin-link.cur', linkHotspot: [28, 1] },
  kirby: { label: 'Kawaii Kirby & Star', arrow: 'kirby-arrow.cur', link: 'kirby-link.cur', arrowHotspot: [0, 12.375], linkHotspot: [0, 28.125] , scale: 128 / 48 },
  'pvz-zombie': { label: 'Plants vs. Zombies Basic Zombie', arrow: 'pvz-zombie-arrow.ani', link: 'pvz-zombie-link.cur' },
  'pvz-crazy-dave': { label: 'Plants vs. Zombies Crazy Dave', arrow: 'pvz-crazy-dave-arrow.cur', link: 'pvz-crazy-dave-link.cur' },
  pachirisu: { label: 'Pokemon Pachirisu', arrow: 'pachirisu-arrow.cur', link: 'pachirisu-link.cur', scale: 128 / 48 },
  'zelda-master-sword': { label: 'The Legend of Zelda Master Sword & Link Green Arm', arrow: 'zelda-master-sword-arrow.cur', link: 'zelda-master-sword-link.cur', linkHotspot: [29, 0] },
  'zelda-mipha': { label: 'The Legend of Zelda Mipha & Lightscale Trident', arrow: 'zelda-mipha-arrow.cur', link: 'zelda-mipha-link.cur' },
  'zelda-sidon': { label: 'The Legend of Zelda Prince Sidon & Sword', arrow: 'zelda-sidon-arrow.cur', link: 'zelda-sidon-link.cur' },
  goose: { label: 'Untitled Goose with Knife', arrow: 'goose-arrow.ani', link: 'goose-link.cur', scale: 128 / 48 },
  'v-skippy': { label: 'V (Male) & Skippy Pistol', arrow: 'v-skippy-arrow.cur', link: 'v-skippy-link.cur' },
  'johnny-silverhand': { label: 'Johnny Silverhand & Malorian Arms 3516 Handgun', arrow: 'johnny-silverhand-arrow.cur', link: 'johnny-silverhand-link.cur', linkHotspot: [35, 0] },
  'xenoblade-monado': { label: 'Xenoblade Monado', arrow: 'xenoblade-monado-arrow.ani', link: 'xenoblade-monado-link.cur' }
};
const DEFAULT_CURSOR_PAIR = 'aoe2';  // fallback for an unknown key
// Persisting the choice is disabled: a random pair is picked on every page load instead.
// const CURSOR_PAIR_STORAGE_KEY = 'cursor-pair';

function getCursorPair() {
  const keys = Object.keys(CURSOR_PAIRS);
  return keys[Math.floor(Math.random() * keys.length)];

  // let saved = null;
  // try { saved = localStorage.getItem(CURSOR_PAIR_STORAGE_KEY); } catch (e) {}
  // return Object.hasOwn(CURSOR_PAIRS, saved) ? saved : DEFAULT_CURSOR_PAIR;
}

// Splits an .ani (RIFF "ACON") into its animation steps: one .cur data URI and one
// duration in seconds per step. Each 'icon' chunk is a complete .cur file, hotspot included.
function parseAni(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const tag = o => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
  const u32 = o => view.getUint32(o, true);
  if (bytes.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'ACON') throw new Error('not an .ani file');

  let header = null, rates = null, sequence = null;
  const icons = [];
  (function walk(start, end) {
    for (let p = start; p + 8 <= end;) {
      const id = tag(p), size = u32(p + 4), data = p + 8;
      if (id === 'LIST') walk(data + 4, Math.min(end, data + size));
      else if (id === 'anih') header = { steps: u32(data + 8), jiffies: u32(data + 28), flags: u32(data + 32) };
      else if (id === 'rate') rates = Array.from({ length: size >> 2 }, (_, i) => u32(data + i * 4));
      else if (id === 'seq ') sequence = Array.from({ length: size >> 2 }, (_, i) => u32(data + i * 4));
      else if (id === 'icon') icons.push(bytes.subarray(data, data + size));
      p = data + size + (size & 1);
    }
  })(12, Math.min(bytes.length, 8 + u32(4)));

  if (!header || !icons.length) throw new Error('no frames in .ani');
  if (!(header.flags & 1)) throw new Error('raw-bitmap .ani frames are not supported');

  const steps = sequence ? sequence.length : (header.steps || icons.length);
  const toDataUri = icon => {
    let binary = '';
    for (let i = 0; i < icon.length; i++) binary += String.fromCharCode(icon[i]);
    return 'data:image/x-icon;base64,' + btoa(binary);
  };
  const uris = icons.map(toDataUri);
  const result = { urls: [], durations: [] };
  for (let i = 0; i < steps; i++) {
    const frame = sequence ? sequence[i] : i;
    const jiffies = (rates && rates[i]) || header.jiffies || 10;  // 1 jiffy = 1/60 s
    result.urls.push(uris[Math.min(frame, uris.length - 1)]);
    result.durations.push(jiffies / 60);
  }
  return result;
}

const aniCache = new Map();
function loadAni(file) {
  if (!aniCache.has(file)) {
    const request = fetch(cursorFileUrl(file))
      .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.arrayBuffer(); })
      .then(parseAni);
    request.catch(() => aniCache.delete(file));
    aniCache.set(file, request);
  }
  return aniCache.get(file);
}

// Resolve against the page: a relative url() in a custom property would resolve against the stylesheet
function cursorFileUrl(file) {
  return new URL(CURSOR_DIR + file, document.baseURI).href;
}

// Animated cursors step through their frames by keyframing the custom property on <html>.
// The animation is set inline here (only while the custom cursor is on), so it does not
// depend on a rule in the stylesheet that could be out of date in the browser cache.
let cursorPairRequest = 0;
let cursorAnimations = {};
let cursorAnimationValue = '';

function updateCursorAnimation() {
  const root = document.documentElement;
  const active = cursorAnimationValue && root.classList.contains('custom-cursor-on');
  root.style.animation = active ? cursorAnimationValue : '';
}

// Builds one `cursor` value; an explicit hotspot overrides the one stored in the file.
// `scale` > 1 draws the image smaller: image-set() treats it as a higher-resolution image,
// so a 128px cursor with scale 128/48 is shown at 48 CSS px.
function cursorValue(url, hotspot, fallback, scale) {
  const image = scale && scale !== 1 ? 'image-set(url("' + url + '") ' + scale + 'x)' : 'url("' + url + '")';
  return image + (hotspot ? ' ' + hotspot[0] + ' ' + hotspot[1] : '') + ', ' + fallback;
}

function renderCursorAnimations() {
  let $keyframes = document.getElementById('custom-cursor-keyframes');
  if (!$keyframes) {
    $keyframes = document.createElement('style');
    $keyframes.id = 'custom-cursor-keyframes';
    document.head.appendChild($keyframes);
  }
  const names = Object.keys(cursorAnimations);
  if (!names.length) {
    $keyframes.textContent = '';
    cursorAnimationValue = '';
    updateCursorAnimation();
    return;
  }
  const css = [], animations = [];
  names.forEach(name => {
    const { urls, durations, hotspot, scale, fallback } = cursorAnimations[name];
    const total = durations.reduce((a, b) => a + b, 0);
    let elapsed = 0;
    const steps = urls.map((url, i) => {
      const from = (elapsed / total * 100).toFixed(2);
      elapsed += durations[i];
      const to = i === urls.length - 1 ? '100' : (elapsed / total * 100 - 0.01).toFixed(2);
      return from + '%,' + to + '%{' + name + ':' + cursorValue(url, hotspot, fallback, scale) + ';}';
    });
    css.push('@keyframes ' + name.slice(2) + '{' + steps.join('') + '}');
    animations.push(name.slice(2) + ' ' + total.toFixed(3) + 's linear infinite');
  });
  $keyframes.textContent = css.join('');
  cursorAnimationValue = animations.join(', ');
  updateCursorAnimation();
}

function applyCursorFile(name, file, fallback, request, hotspot, scale) {
  const rootStyle = document.documentElement.style;
  const apply = (urls, durations) => {
    if (request !== cursorPairRequest) return;  // another pair was picked meanwhile
    rootStyle.setProperty(name, cursorValue(urls[0], hotspot, fallback, scale));
    if (urls.length > 1) cursorAnimations[name] = { urls, durations, hotspot, scale, fallback };
    renderCursorAnimations();
  };
  if (!/\.ani$/i.test(file)) {
    apply([cursorFileUrl(file)], []);
    return;
  }
  rootStyle.setProperty(name, fallback);  // system cursor until the .ani has loaded
  loadAni(file).then(ani => apply(ani.urls, ani.durations))
    .catch(err => {
      console.warn('Could not load cursor ' + file + ':', err);
      if (location.protocol === 'file:') {
        console.warn('Animated .ani cursors cannot be loaded from file:// pages (browsers block fetch there). ' +
          'Serve the site over http, e.g. `python3 -m http.server`, or use .cur files.');
      }
    });
}

function setCursorPair(key) {
  if (!Object.hasOwn(CURSOR_PAIRS, key)) key = DEFAULT_CURSOR_PAIR;
  const pair = CURSOR_PAIRS[key];
  const request = ++cursorPairRequest;
  cursorAnimations = {};
  renderCursorAnimations();
  applyCursorFile('--custom-arrow-cursor', pair.arrow, 'auto', request, pair.arrowHotspot, pair.scale);
  applyCursorFile('--custom-link-cursor', pair.link, 'pointer', request, pair.linkHotspot, pair.scale);
  // try { localStorage.setItem(CURSOR_PAIR_STORAGE_KEY, key); } catch (e) {}
}

function init() {
  const $bigBall = document.querySelector('.circle-dot-cursor__ball--big');
  const hoverSelector = 'a, button, label, input, select, [role="button"], .hoverable, ' +
    '.gallery-scroll-left, .gallery-scroll-right, .note-click, .clippy, .clippy-balloon, ' +
    '.lg-icon, .lg-thumb-item';

  // Toggle between the custom cursor and the system cursor
  const $cursorRoot = document.getElementById('circle-dot-cursor');
  const $cursorPairSelect = document.getElementById('cursor-pair-select');
  function setCustomCursor(enabled) {
    $cursorRoot.classList.toggle('circle-dot-cursor--disabled', !enabled);
    document.documentElement.classList.toggle('custom-cursor-on', enabled);
    updateCursorAnimation();
    // Choosing a cursor style only makes sense while the custom cursor is on
    if ($cursorPairSelect) $cursorPairSelect.classList.toggle('d-none', !enabled);
  }

  // Check if required elements exist
  if (!$bigBall) {
    console.warn('Cursor elements not found');
    return;
  }
  else {
    // Show the cursor setting now that the custom cursor is initialized
    document.querySelectorAll('.animated-cursor-checkbox').forEach(el => {
      el.classList.remove('hidden', 'hide', 'd-none');
    });
    const animatedCursorCheckbox = document.getElementById('animated-cursor-checkbox');
    const currentPair = getCursorPair();
    setCursorPair(currentPair);
    if ($cursorPairSelect) {
      Object.keys(CURSOR_PAIRS).forEach(key => {
        $cursorPairSelect.add(new Option(CURSOR_PAIRS[key].label, key));
      });
      $cursorPairSelect.value = currentPair;
      $cursorPairSelect.addEventListener('change', function() {
        setCursorPair(this.value);
      });
    }
    setCustomCursor(animatedCursorCheckbox ? animatedCursorCheckbox.checked : true);
    if (animatedCursorCheckbox) {
      animatedCursorCheckbox.addEventListener('change', function() {
        setCustomCursor(this.checked);
      });
    }
  }

  // Get SVG dimensions dynamically for centering
  const bigBallSVG = $bigBall.querySelector('svg');
  const bigBallOffsetX = bigBallSVG ? bigBallSVG.getAttribute('width') / 2 : 104;
  const bigBallOffsetY = bigBallSVG ? bigBallSVG.getAttribute('height') / 2 : 104;
  // Timeout for detecting mouse stop
  let mouseStopTimeout;
  const mouseStopDelay = 50; // milliseconds
  let isHovering = false; // Track hover state
  // Scale values control the big ball's default, moving, and hover sizes.
  const defaultScale = 0.125;
  const hoverScale = 2;
  const moveScale = 0.25;

  // Listeners (delegated, so elements created later, e.g. the lightbox, are covered)
  document.body.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseover', e => {
    const target = e.target instanceof Element ? e.target : null;
    setHovering(!!target && !!target.closest(hoverSelector));
  });
  document.documentElement.addEventListener('mouseleave', () => {
    setHovering(false);
  });

  // Move the cursor
  // Mouse events can fire faster than the display refreshes, so only apply
  // the latest position once per animation frame.
  let latestX = 0;
  let latestY = 0;
  let frameRequested = false;

  function applyMove() {
    frameRequested = false;
    TweenMax.to($bigBall, .4, {
      x: latestX - bigBallOffsetX,
      y: latestY - bigBallOffsetY,
      scale: isHovering ? hoverScale : moveScale });
  }

  function onMouseMove(e) {
    latestX = e.clientX;
    latestY = e.clientY;
    if (!frameRequested) {
      frameRequested = true;
      requestAnimationFrame(applyMove);
    }

    // Clear the previous timeout
    clearTimeout(mouseStopTimeout);
    
    // Set a new timeout to detect when mouse stops
    mouseStopTimeout = setTimeout(onMouseStop, mouseStopDelay);
  }

  // Mouse stopped moving
  function onMouseStop() {
    TweenMax.to($bigBall, .3, {
      scale: isHovering ? hoverScale : defaultScale });
  }

  // Enter or leave a hoverable element
  function setHovering(hovering) {
    if (hovering === isHovering) return;
    isHovering = hovering;
    TweenMax.to($bigBall, .3, {
      scale: hovering ? hoverScale : defaultScale });
  }
}

// Ensure both DOM and TweenMax are loaded before initializing
function initWhenReady() {
  // Check if TweenMax is available
  if (typeof TweenMax === 'undefined') {
    console.error('TweenMax is not loaded. Make sure TweenMax.min.js is included before circle-dot-cursor.js');
    return;
  }
  
  // Check if DOM is ready and cursor element exists
  const cursorElement = document.getElementById("circle-dot-cursor");
  if (!cursorElement) {
    console.error('Element with id "circle-dot-cursor" not found');
    return;
  }
  
  // Check if circle-dot-cursor is visible (not display: none)
  if (window.getComputedStyle(cursorElement).display === 'none') {
    console.warn('circle-dot-cursor is hidden (display: none); default cursor will remain.');
    return;
  }
  
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWhenReady);
} else {
  // DOM is already loaded, but let's wait a bit for TweenMax to be sure
  setTimeout(initWhenReady, 100);
}
function init() {
  const $bigBall = document.querySelector('.circle-dot-cursor__ball--big');
  const $smallBall = document.querySelector('.circle-dot-cursor__ball--small');
  const hoverSelector = 'a, button, label, input, select, [role="button"], .hoverable, ' +
    '.gallery-scroll-left, .gallery-scroll-right, .note-click, .clippy, .clippy-balloon, ' +
    '.lg-icon, .lg-thumb-item';

  // Toggle between the custom cursor and the system cursor
  const $cursorRoot = document.getElementById('circle-dot-cursor');
  function setCustomCursor(enabled) {
    $cursorRoot.classList.toggle('circle-dot-cursor--disabled', !enabled);
    document.documentElement.classList.toggle('custom-cursor-on', enabled);
  }

  // Check if required elements exist
  if (!$bigBall || !$smallBall) {
    console.warn('Cursor elements not found');
    return;
  }
  else {
    // Show the cursor setting now that the custom cursor is initialized
    document.querySelectorAll('.animated-cursor-checkbox').forEach(el => {
      el.classList.remove('hidden', 'hide', 'd-none');
    });
    const animatedCursorCheckbox = document.getElementById('animated-cursor-checkbox');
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
  // Hotspot is the arrow's outer tip: vertex (1, 1) minus the miter, at 1.5px per unit
  const smallBallOffsetX = 1;
  const smallBallOffsetY = 0;
  TweenMax.set($smallBall, { transformOrigin: smallBallOffsetX + 'px ' + smallBallOffsetY + 'px' });

  // Timeout for detecting mouse stop
  let mouseStopTimeout;
  const mouseStopDelay = 50; // milliseconds
  let isHovering = false; // Track hover state
  // SVGs are 8x native size; scale values keep visual size equivalent to original
  const defaultScale = 0.125;
  const hoverScale = 2;
  const moveScale = 0.25;

  // Listeners (delegated, so elements created later, e.g. the lightbox, are covered)
  document.body.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseover', e => setHovering(!!e.target.closest(hoverSelector)));
  document.documentElement.addEventListener('mouseleave', () => setHovering(false));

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

    TweenMax.set($smallBall, {
      x: latestX - smallBallOffsetX,
      y: latestY - smallBallOffsetY });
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
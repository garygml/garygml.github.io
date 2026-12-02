function init() {
  const $bigBall = document.querySelector('.circle-dot-cursor__ball--big');
  const $smallBall = document.querySelector('.circle-dot-cursor__ball--small');
  const $hoverables = document.querySelectorAll('a, button, input, textarea, select, .hoverable');

  // Method to toggle cursor visibility based on checkbox state
  function updateCursorVisibility(shouldShowCursor) {
    document.querySelectorAll('a, app-root, nav, label, .hoverable').forEach(el => {
      if (shouldShowCursor) {
        el.classList.remove('hide-cursor');
      } else {
        el.classList.add('hide-cursor');
      }
    });
  }

  // Check if required elements exist
  if (!$bigBall || !$smallBall) {
    console.warn('Cursor elements not found');
    return;
  }
  else {
    document.querySelectorAll('a, app-root, nav, label, .hoverable').forEach(el => {
      el.classList.add('hide-cursor');
    });

    // Show the cursor setting now that the dot cursor is initialized
    document.querySelectorAll('.show-cursor-checkbox').forEach(el => {
      el.classList.remove('hidden', 'hide', 'd-none');
    });
    const showCursorCheckbox = document.getElementById('show-cursor-checkbox');
    if (showCursorCheckbox) {
      updateCursorVisibility(showCursorCheckbox.checked);
      
      showCursorCheckbox.addEventListener('change', function() {
        updateCursorVisibility(this.checked);
      });
    }
  }

  // Get SVG dimensions dynamically for centering
  const bigBallSVG = $bigBall.querySelector('svg');
  const smallBallSVG = $smallBall.querySelector('svg');
  const bigBallOffsetX = bigBallSVG ? bigBallSVG.getAttribute('width') / 2 : 104;
  const bigBallOffsetY = bigBallSVG ? bigBallSVG.getAttribute('height') / 2 : 104;
  const smallBallOffsetX = smallBallSVG ? smallBallSVG.getAttribute('width') / 2 : 64;
  const smallBallOffsetY = smallBallSVG ? smallBallSVG.getAttribute('height') / 2 : 64;

  // Timeout for detecting mouse stop
  let mouseStopTimeout;
  const mouseStopDelay = 50; // milliseconds
  let isHovering = false; // Track hover state
  // SVGs are 8x native size; scale values keep visual size equivalent to original
  const defaultScale = 0.125;
  const hoverScale = 2;
  const moveScale = 0.25;

  // Listeners
  document.body.addEventListener('mousemove', onMouseMove);
  for (let i = 0; i < $hoverables.length; i++) {
    $hoverables[i].addEventListener('mouseenter', onMouseHover);
    $hoverables[i].addEventListener('mouseleave', onMouseHoverOut);
  }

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

  // Hover an element
  function onMouseHover() {
    isHovering = true;
    TweenMax.to($bigBall, .3, {
      scale: hoverScale });

  }
  function onMouseHoverOut() {
    isHovering = false;
    TweenMax.to($bigBall, .3, {
      scale: defaultScale });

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
// Home cover video: loads Cover 1 by default, plus a menu dropdown to switch it.
(function () {
  var covers = [
    { label: 'Cover 1', src: './assets/videos/cover2.mp4', x: '68%', width: 1920, height: 1080, description:"Réserve naturelle du Marais-Léon-Provancher, Quebec on Dec 21, 2026" },
    { label: 'Cover 2', src: './assets/videos/cover-4k.mp4', x: '78%', width: 3840, height: 2160, description:"Carden Alvar Provincial Park, Ontario on Sept 2, 2024" },
    { label: 'Cover 3', src: './assets/videos/cover-1440p.mp4', x: '50%', width: 1920, height: 1440, description:"Various locations across Ontario; New Providence, Bahamas; Utah, USA between 2022 and 2024" }
  ];
  var current = 0;

  function isMobile() {
    return /(iPod|iPhone|iPad|Android)/.test(navigator.userAgent);
  }

  function apply(index, swapping) {
    var cover = covers[index];
    var video = document.getElementById('cover-video');
    var slide = document.getElementById('cover-slide');
    if (!video || !slide) return;
    current = index;

    video.src = cover.src;
    slide.setAttribute('data-position-x', cover.x);
    slide.setAttribute('data-natural-width', cover.width);
    slide.setAttribute('data-natural-height', cover.height);

    var description = document.getElementById('cover-video-description');
    if (description) description.textContent = cover.description;

    if (!swapping) return;
    // Parallax caches these at init and moved the video into its mirror, so update the instance
    if (window.jQuery && jQuery(slide).data('px.parallax')) {
      jQuery(slide).parallax({
        naturalWidth: cover.width,
        naturalHeight: cover.height,
        aspectRatio: cover.width / cover.height,
        positionXPercent: parseFloat(cover.x) / 100
      });
      jQuery(slide).parallax('refresh');
      jQuery(slide).parallax('render');
    }
    var playing = video.play();
    if (playing && playing.catch) playing.catch(function () {});
  }

  // Must run while parsing, before parallax initializes on DOM ready
  // apply(Math.floor(Math.random() * covers.length), false);
  apply(0, false);

  document.addEventListener('DOMContentLoaded', function () {
    var select = document.getElementById('cover-video-select');
    if (!select || isMobile()) return;
    covers.forEach(function (cover, i) {
      select.add(new Option(cover.label, i));
    });
    select.value = current;
    select.addEventListener('change', function () {
      apply(parseInt(this.value, 10), true);
    });
  });
})();

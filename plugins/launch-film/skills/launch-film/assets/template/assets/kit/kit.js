// The small kit the film's overlay needs: the language (overlay.mjs rewrites the LANG line in its
// mount, so this file is never edited per render), a stable hash, and the paused timeline that
// HyperFrames seeks, registered under the composition id.
(function () {
  const FPS = 30;
  const LANG = "en";

  /** A hash of two integers in 0..1, the same on every render. */
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    h ^= h >>> 16;
    return ((h >>> 0) % 100000) / 100000;
  }

  /** A paused timeline that redraws every painter ({ state, render() }) after each seek. */
  function timeline(painters) {
    const list = painters || [];
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "none" },
      onUpdate() {
        const frame = Math.round(tl.time() * FPS);
        for (const p of list) {
          p.state.frame = frame;
          p.render();
        }
      },
    });
    return tl;
  }

  function register(id, tl, painters) {
    for (const p of painters || []) p.render();
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    if (window.__hfForceTimelineRebind) window.__hfForceTimelineRebind();
  }

  window.Film = { FPS, LANG, hash, timeline, register };
})();

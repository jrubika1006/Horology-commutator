window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  var lastTime = 0;
  var totalElapsed = 0;

  function frame(timestamp) {
    if (!lastTime) {
      lastTime = timestamp;
    }
    var dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    totalElapsed += dt;

    if (H.Game && typeof H.Game.update === "function") {
      H.Game.update(dt);
    }

    var snapshot = H.Game && typeof H.Game.getRenderState === "function"
      ? H.Game.getRenderState()
      : { elapsedTime: totalElapsed };

    if (H.Renderer) {
      H.Renderer.render(snapshot);
    }

    window.requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var canvas = document.getElementById("game-canvas");
    if (H.Renderer && canvas) {
      H.Renderer.init(canvas);
    }
    if (H.Game && typeof H.Game.init === "function") {
      H.Game.init();
    }
    window.requestAnimationFrame(frame);
  });
})(window.Horology);

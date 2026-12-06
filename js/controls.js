window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  /**
   * Handles mouse and keyboard input without accidental key-repeat triggers.
   */
  H.Controls = {
    init: function (game, canvas) {
      this.game = game;
      this.canvas = canvas;
      this.bindEvents();
    },

    bindEvents: function () {
      var self = this;

      if (this.canvas) {
        this.canvas.addEventListener("mousedown", function (e) {
          if (e.button !== 0) return;
          if (self.game && self.game.state === "PLAYING") {
            self.game.handleFlipAction();
          }
        });
      }

      window.addEventListener("keydown", function (e) {
        if (e.repeat) return;

        if (e.code === "Space") {
          if (self.game && self.game.state === "PLAYING") {
            e.preventDefault();
            self.game.handleFlipAction();
          }
        }
      });
    }
  };
})(window.Horology);

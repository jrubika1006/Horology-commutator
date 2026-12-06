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
        if (e.repeat || !self.game) return;

        var state = self.game.state;

        if (e.code === "Space") {
          if (state === "PLAYING") {
            e.preventDefault();
            self.game.handleFlipAction();
          }
          return;
        }

        if (e.code === "KeyP") {
          if (state === "PLAYING") {
            e.preventDefault();
            self.game.pause();
          } else if (state === "PAUSED") {
            e.preventDefault();
            self.game.resume();
          }
          return;
        }

        if (e.code === "KeyR") {
          if (state === "PLAYING" || state === "PAUSED" || state === "GAME_OVER") {
            e.preventDefault();
            self.game.restart();
          }
          return;
        }

        if (e.code === "Escape") {
          if (state === "PLAYING") {
            e.preventDefault();
            self.game.pause();
          } else if (state !== "MAIN_MENU") {
            e.preventDefault();
            self.game.goToMenu();
          }
        }
      });
    }
  };
})(window.Horology);

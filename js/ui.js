window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  var SCREEN_MAP = {
    MAIN_MENU: "screen-main-menu",
    INSTRUCTIONS: "screen-instructions",
    LEVEL_SELECT: "screen-level-select",
    PAUSED: "screen-paused",
    LEVEL_COMPLETED: "screen-level-completed",
    GAME_OVER: "screen-game-over",
    FINAL_VICTORY: "screen-final-victory"
  };

  var GRAVITY_ARROWS = {
    DOWN: "\u2193",
    LEFT: "\u2190",
    UP: "\u2191",
    RIGHT: "\u2192"
  };

  function byId(id) {
    return document.getElementById(id);
  }

  /**
   * Procedural Web Audio steampunk sound synthesizer (works offline with zero asset errors).
   */
  H.Audio = {
    ctx: null,
    enabled: true,

    ensureContext: function () {
      if (!this.enabled) return null;
      if (!this.ctx) {
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    playTone: function (freq, endFreq, duration, type, volume) {
      var ctx = this.ensureContext();
      if (!ctx) return;
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume || 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },

    playFlip: function () {
      this.playTone(540, 220, 0.06, "triangle", 0.11);
    },

    playConnect: function () {
      this.playTone(440, 660, 0.12, "sine", 0.08);
    },

    playGravityShift: function () {
      this.playTone(210, 110, 0.22, "sawtooth", 0.09);
      this.playTone(330, 495, 0.16, "triangle", 0.06);
    },

    playWarningTick: function () {
      this.playTone(760, 620, 0.05, "square", 0.04);
    },

    playWin: function () {
      var self = this;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (note, idx) {
        window.setTimeout(function () {
          self.playTone(note, note * 1.02, 0.18, "triangle", 0.09);
        }, idx * 85);
      });
    },

    playLose: function () {
      this.playTone(220, 65, 0.38, "sawtooth", 0.12);
    }
  };

  /**
   * Controls DOM screen visibility, button wiring, and HUD updates.
   */
  H.UI = {
    init: function (game) {
      this.game = game;
      this.bindMenuButtons();
    },

    bindMenuButtons: function () {
      var self = this;

      var bind = function (id, handler) {
        var el = byId(id);
        if (el) {
          el.addEventListener("click", function () {
            el.blur();
            handler();
          });
        }
      };

      bind("btn-play", function () {
        self.game.startLevel(1);
      });
      bind("btn-how-to-play", function () {
        self.game.setState("INSTRUCTIONS");
      });
      bind("btn-level-select", function () {
        self.refreshLevelSelect(self.game.unlockedLevel);
        self.game.setState("LEVEL_SELECT");
      });
      bind("btn-sound-toggle", function () {
        self.game.toggleSound();
      });

      bind("btn-instructions-back", function () {
        self.game.setState("MAIN_MENU");
      });
      bind("btn-level-select-back", function () {
        self.game.setState("MAIN_MENU");
      });

      [1, 2, 3, 4].forEach(function (lvl) {
        bind("btn-select-level-" + lvl, function () {
          self.game.startLevel(lvl);
        });
      });

      bind("btn-hud-pause", function () {
        self.game.pause();
      });
      bind("btn-hud-restart", function () {
        self.game.restart();
      });
      bind("btn-resume", function () {
        self.game.resume();
      });
      bind("btn-pause-restart", function () {
        self.game.restart();
      });
      bind("btn-pause-menu", function () {
        self.game.goToMenu();
      });

      bind("btn-next-level", function () {
        self.game.startNextLevel();
      });
      bind("btn-level-complete-menu", function () {
        self.game.goToMenu();
      });

      bind("btn-retry", function () {
        self.game.restart();
      });
      bind("btn-gameover-menu", function () {
        self.game.goToMenu();
      });

      bind("btn-play-again", function () {
        self.game.startLevel(1);
      });
      bind("btn-victory-menu", function () {
        self.game.goToMenu();
      });
    },

    showScreen: function (stateName) {
      Object.keys(SCREEN_MAP).forEach(function (key) {
        var el = byId(SCREEN_MAP[key]);
        if (!el) return;
        if (key === stateName) {
          el.classList.remove("hidden");
          el.classList.add("active");
        } else {
          el.classList.add("hidden");
          el.classList.remove("active");
        }
      });

      var hud = byId("hud-overlay");
      if (hud) {
        var showHud = stateName === "PLAYING" || stateName === "PAUSED";
        hud.classList.toggle("hidden", !showHud);
      }
    },

    updateSoundButton: function (enabled) {
      if (H.Audio) {
        H.Audio.enabled = enabled;
      }
      var btn = byId("btn-sound-toggle");
      if (btn) {
        btn.textContent = "Sound: " + (enabled ? "ON" : "OFF");
      }
    },

    refreshLevelSelect: function (unlockedLevel) {
      [2, 3, 4].forEach(function (lvl) {
        var tile = byId("tile-level-" + lvl);
        var btn = byId("btn-select-level-" + lvl);
        var note = byId("level-" + lvl + "-lock-note");
        var isUnlocked = lvl <= unlockedLevel;

        if (tile) {
          tile.classList.toggle("locked", !isUnlocked);
        }
        if (btn) {
          btn.disabled = !isUnlocked;
        }
        if (note) {
          note.classList.toggle("hidden", isUnlocked);
        }
      });
    },

    updateHUD: function (game) {
      if (!game) return;
      var mech = game.mechanics;
      var lvlEl = byId("hud-level");
      var scoreEl = byId("hud-score");
      var timerEl = byId("hud-timer");

      if (lvlEl) lvlEl.textContent = game.currentLevel + " / " + game.totalLevels;
      if (scoreEl) scoreEl.textContent = String(Math.floor(game.score));
      if (timerEl) timerEl.textContent = Math.max(0, game.levelTimeRemaining).toFixed(1) + "s";

      if (mech) {
        var panel = byId("hud-circuit-panel");
        var statusEl = byId("hud-circuit-status");
        var barEl = byId("hud-disconnect-bar");

        if (panel) {
          panel.classList.toggle("active", mech.isConnected);
          panel.classList.toggle("disconnected", !mech.isConnected);
        }
        if (statusEl) {
          statusEl.textContent = mech.isConnected ? "ACTIVE" : "DISCONNECTED";
          statusEl.classList.toggle("status-active", mech.isConnected);
          statusEl.classList.toggle("status-disconnected", !mech.isConnected);
        }
        if (barEl) {
          var ratio = Math.min(1, mech.disconnectTimer / mech.disconnectLimit);
          barEl.style.width = (ratio * 100).toFixed(1) + "%";
        }

        var actionsEl = byId("hud-actions-left");
        if (actionsEl && H.Mechanics) {
          var left = H.Mechanics.getActionsUntilGravityShift(mech);
          actionsEl.textContent = "Next shift: " + left + (left === 1 ? " flip" : " flips");
        }

        var gDirEl = byId("hud-gravity-dir");
        var gArrowEl = byId("hud-gravity-arrow");
        var gPanelEl = document.querySelector(".hud-gravity");
        if (H.Mechanics) {
          var dir = H.Mechanics.getGravityDirection(mech);
          if (gDirEl) gDirEl.textContent = dir;
          if (gArrowEl) gArrowEl.textContent = GRAVITY_ARROWS[dir] || "\u2193";
          if (gPanelEl) {
            gPanelEl.classList.toggle("shifted", mech.gravityFlashTimer > 0);
          }
        }
      }
    },

    showLevelCompleted: function (levelNum, score) {
      var titleEl = byId("level-completed-title");
      var statsEl = byId("level-completed-stats");
      var nextBtn = byId("btn-next-level");
      var nextLvl = levelNum + 1;

      if (titleEl) {
        titleEl.textContent = "LEVEL " + levelNum + " COMPLETED!";
      }
      if (statsEl) {
        statsEl.textContent = "Score: " + Math.floor(score) + " \u2022 Level " + nextLvl + " Unlocked!";
      }
      if (nextBtn) {
        nextBtn.textContent = "Next Level (Level " + nextLvl + ")";
      }
    },

    showGameOver: function (reason, score, levelNum) {
      var reasonEl = byId("game-over-reason");
      var statsEl = byId("game-over-stats");
      if (reasonEl) {
        reasonEl.textContent = reason;
      }
      if (statsEl) {
        statsEl.textContent = "Level " + levelNum + " \u2022 Score: " + Math.floor(score);
      }
    },

    showFinalVictory: function (levelScore, totalScore) {
      var statsEl = byId("final-victory-stats");
      if (statsEl) {
        var summary = "All 4 pocketwatch mechanisms stabilized! Level 4 Score: " + Math.floor(levelScore);
        if (totalScore && totalScore >= levelScore) {
          summary += " \u2022 Total Run: " + Math.floor(totalScore);
        }
        statsEl.textContent = summary;
      }
    }
  };
})(window.Horology);

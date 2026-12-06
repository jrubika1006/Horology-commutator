window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  var STORAGE_KEY = "horology_commutator_unlocked_level";
  var TOTAL_LEVELS = 4;

  function loadUnlockedLevel() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= TOTAL_LEVELS) {
        return parsed;
      }
    } catch (e) {
      // Ignore storage failures in restricted contexts
    }
    return 1;
  }

  function saveUnlockedLevel(level) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(level));
    } catch (e) {
      // Ignore storage failures
    }
  }

  /**
   * Central game state machine managing menus, 4-level progression, and simulation state.
   */
  H.Game = {
    state: "MAIN_MENU",
    currentLevel: 1,
    totalLevels: TOTAL_LEVELS,
    unlockedLevel: 1,
    soundEnabled: true,
    elapsedTime: 0,
    levelTimeRemaining: 60,
    score: 0,
    cumulativeScore: 0,
    gears: [],
    mechanics: null,

    init: function () {
      this.unlockedLevel = loadUnlockedLevel();
      this.gears = H.Levels ? H.Levels.cloneGears(0) : [];
      this.mechanics = H.Mechanics ? H.Mechanics.reset(null) : null;
      if (H.Controls) {
        H.Controls.init(this, document.getElementById("game-canvas"));
      }
      if (H.UI) {
        H.UI.init(this);
        H.UI.updateSoundButton(this.soundEnabled);
        H.UI.refreshLevelSelect(this.unlockedLevel);
        H.UI.showScreen("MAIN_MENU");
      }
    },

    handleFlipAction: function () {
      if (this.state !== "PLAYING" || !this.mechanics || !H.Mechanics) return;
      var wasConnected = this.mechanics.isConnected;
      H.Mechanics.flipBrushes(this.mechanics);
      var nowConnected = H.Mechanics.evaluateConnection(this.mechanics, 0, false);
      if (!wasConnected && nowConnected) {
        var cfg = H.Levels ? H.Levels.getConfig(this.currentLevel) : null;
        this.score += cfg && cfg.flipBonus ? cfg.flipBonus : 15;
      }
      if (H.UI) {
        H.UI.updateHUD(this);
      }
    },

    setState: function (nextState) {
      this.state = nextState;
      if (nextState === "MAIN_MENU" && H.Levels) {
        this.gears = H.Levels.cloneGears(0);
      }
      if (H.UI) {
        if (nextState === "LEVEL_SELECT") {
          H.UI.refreshLevelSelect(this.unlockedLevel);
        }
        H.UI.showScreen(nextState);
      }
    },

    startLevel: function (levelNum) {
      var target = Math.max(1, Math.min(TOTAL_LEVELS, levelNum));
      if (target > this.unlockedLevel) return;
      this.currentLevel = target;
      if (target === 1) {
        this.cumulativeScore = 0;
      }
      this.score = 0;
      var cfg = H.Levels ? H.Levels.getConfig(target) : null;
      this.levelTimeRemaining = cfg ? cfg.duration : 60;
      this.gears = H.Levels ? H.Levels.cloneGears(target) : [];
      this.mechanics = H.Mechanics ? H.Mechanics.reset(cfg) : null;
      if (this.mechanics && H.Mechanics) {
        H.Mechanics.evaluateConnection(this.mechanics, 0, false);
      }
      this.setState("PLAYING");
      if (H.UI) {
        H.UI.updateHUD(this);
      }
    },

    startNextLevel: function () {
      if (this.currentLevel < TOTAL_LEVELS) {
        this.startLevel(this.currentLevel + 1);
      } else {
        this.setState("FINAL_VICTORY");
      }
    },

    triggerGameOver: function (reason) {
      if (this.state !== "PLAYING") return;
      if (H.UI) {
        H.UI.showGameOver(reason, this.score, this.currentLevel);
      }
      this.setState("GAME_OVER");
    },

    completeCurrentLevel: function () {
      this.cumulativeScore += Math.floor(this.score);
      if (this.currentLevel < TOTAL_LEVELS) {
        if (this.unlockedLevel < this.currentLevel + 1) {
          this.unlockedLevel = this.currentLevel + 1;
          saveUnlockedLevel(this.unlockedLevel);
        }
        if (H.UI) {
          H.UI.showLevelCompleted(this.currentLevel, this.score);
        }
        this.setState("LEVEL_COMPLETED");
      } else {
        if (H.UI) {
          H.UI.showFinalVictory(this.score, this.cumulativeScore);
        }
        this.setState("FINAL_VICTORY");
      }
    },

    pause: function () {
      if (this.state === "PLAYING") {
        this.setState("PAUSED");
      }
    },

    resume: function () {
      if (this.state === "PAUSED") {
        this.setState("PLAYING");
      }
    },

    restart: function () {
      this.startLevel(this.currentLevel);
    },

    goToMenu: function () {
      if (H.Mechanics) {
        this.mechanics = H.Mechanics.reset(null);
      }
      this.setState("MAIN_MENU");
    },

    toggleSound: function () {
      this.soundEnabled = !this.soundEnabled;
      if (H.UI) {
        H.UI.updateSoundButton(this.soundEnabled);
      }
    },

    update: function (dt) {
      this.elapsedTime += dt;
      if (this.state !== "PAUSED") {
        for (var i = 0; i < this.gears.length; i++) {
          this.gears[i].angle += this.gears[i].speed * dt;
        }
        if (this.mechanics && H.Mechanics) {
          H.Mechanics.updateRotor(this.mechanics, dt);
          H.Mechanics.evaluateConnection(this.mechanics, dt, this.state === "PLAYING");
          if (this.state === "PLAYING") {
            H.Mechanics.updateCoils(this.mechanics, dt);
          }
        }
      }

      if (this.state === "PLAYING" && this.mechanics) {
        var cfg = H.Levels ? H.Levels.getConfig(this.currentLevel) : null;
        if (this.mechanics.isConnected) {
          this.score += (cfg && cfg.scoreRate ? cfg.scoreRate : 25) * dt;
        }

        if (this.mechanics.disconnectTimer >= this.mechanics.disconnectLimit) {
          this.triggerGameOver("Electrical connection disconnected for more than 3 seconds.");
          return;
        }

        if (H.Collision && H.WATCH_CENTER) {
          var hit = H.Collision.checkCoils(this.mechanics, H.WATCH_CENTER);
          if (hit) {
            this.triggerGameOver("Brush mechanism struck by a slipping mainspring coil!");
            return;
          }
        }

        this.levelTimeRemaining -= dt;
        if (this.levelTimeRemaining <= 0) {
          this.levelTimeRemaining = 0;
          this.score += 100 * this.currentLevel;
          this.completeCurrentLevel();
          return;
        }

        if (H.UI) {
          H.UI.updateHUD(this);
        }
      }
    },

    getRenderState: function () {
      var cfg = H.Levels ? H.Levels.getConfig(this.currentLevel) : null;
      return {
        state: this.state,
        currentLevel: this.currentLevel,
        levelConfig: cfg,
        elapsedTime: this.elapsedTime,
        score: this.score,
        levelTimeRemaining: this.levelTimeRemaining,
        gears: this.gears,
        mechanics: this.mechanics
      };
    }
  };
})(window.Horology);

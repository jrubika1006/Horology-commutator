window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  function gear(x, y, radius, teeth, speed, color, spokes) {
    return {
      x: x,
      y: y,
      radius: radius,
      teeth: teeth,
      speed: speed,
      angle: 0,
      color: color || "bronze",
      spokes: spokes || 5
    };
  }

  /**
   * Level definitions for all 4 Horology Commutator stages.
   */
  H.Levels = {
    MENU_GEARS: [
      gear(330, 235, 62, 14, 0.35, "bronze", 5),
      gear(635, 240, 52, 12, -0.48, "gold", 4),
      gear(345, 455, 48, 12, -0.45, "gold", 4),
      gear(625, 450, 68, 16, 0.3, "bronze", 6)
    ],

    configs: {
      1: {
        id: 1,
        name: "Apprentice Escapement",
        roman: "I",
        duration: 60,
        rotorSpeed: 1.05,
        disconnectLimit: 3.0,
        scoreRate: 25,
        flipBonus: 15,
        coilCount: 0,
        coilSpeed: 0,
        coilWarningTime: 1.0,
        showBalanceWheel: false,
        gears: [
          gear(338, 248, 54, 14, 0.45, "bronze", 5),
          gear(622, 440, 58, 14, -0.42, "gold", 5)
        ]
      },
      2: {
        id: 2,
        name: "Brass Gearworks",
        roman: "II",
        duration: 60,
        rotorSpeed: 1.25,
        disconnectLimit: 3.0,
        scoreRate: 30,
        flipBonus: 18,
        coilCount: 1,
        coilSpeed: 95,
        coilWarningTime: 1.05,
        showBalanceWheel: true,
        gears: [
          gear(332, 238, 56, 14, 0.55, "bronze", 5),
          gear(628, 242, 48, 12, -0.65, "gold", 4),
          gear(340, 448, 46, 12, -0.62, "gold", 4),
          gear(620, 446, 60, 16, 0.5, "bronze", 6)
        ]
      },
      3: {
        id: 3,
        name: "Chrono Tension",
        roman: "III",
        duration: 75,
        rotorSpeed: 1.45,
        disconnectLimit: 3.0,
        scoreRate: 36,
        flipBonus: 22,
        coilCount: 2,
        coilSpeed: 118,
        coilWarningTime: 0.9,
        showBalanceWheel: true,
        gears: [
          gear(326, 236, 56, 14, 0.65, "bronze", 5),
          gear(395, 195, 34, 10, -1.05, "gold", 4),
          gear(634, 240, 52, 14, -0.7, "gold", 5),
          gear(334, 452, 48, 12, -0.75, "gold", 4),
          gear(628, 446, 60, 16, 0.6, "bronze", 6),
          gear(558, 496, 32, 10, -1.1, "bronze", 4)
        ]
      },
      4: {
        id: 4,
        name: "Grand Finale Commutator",
        roman: "IV",
        duration: 90,
        rotorSpeed: 1.68,
        disconnectLimit: 3.0,
        scoreRate: 45,
        flipBonus: 28,
        coilCount: 3,
        coilSpeed: 140,
        coilWarningTime: 0.78,
        coilWeave: true,
        showBalanceWheel: true,
        finaleGlow: true,
        gears: [
          gear(324, 236, 58, 14, 0.78, "bronze", 6),
          gear(392, 192, 34, 10, -1.25, "gold", 4),
          gear(636, 238, 54, 14, -0.82, "gold", 5),
          gear(570, 192, 32, 10, 1.3, "bronze", 4),
          gear(332, 452, 50, 12, -0.85, "gold", 5),
          gear(402, 494, 30, 10, 1.35, "bronze", 4),
          gear(628, 446, 62, 16, 0.72, "bronze", 6),
          gear(556, 496, 34, 10, -1.2, "gold", 4)
        ]
      }
    },

    getConfig: function (levelId) {
      return this.configs[levelId] || this.configs[1];
    },

    cloneGears: function (levelId) {
      var source = levelId ? this.getConfig(levelId).gears : this.MENU_GEARS;
      return source.map(function (g, index) {
        return {
          x: g.x,
          y: g.y,
          radius: g.radius,
          teeth: g.teeth,
          speed: g.speed,
          angle: index * 0.4,
          color: g.color,
          spokes: g.spokes
        };
      });
    }
  };
})(window.Horology);

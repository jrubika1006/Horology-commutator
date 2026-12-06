window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  /**
   * Manages the pocketwatch commutator state: rotor, brush contacts, DC circuit, and gravity.
   */
  H.Mechanics = {
    reset: function (levelConfig) {
      var cfg = levelConfig || { rotorSpeed: 1.05, disconnectLimit: 3.0 };
      return {
        rotorAngle: 0,
        rotorSpeed: cfg.rotorSpeed,
        brushState: 0, // 0 or 1
        brushAnimAngle: 0, // smoothly interpolated flip offset
        targetBrushAngle: 0,
        flipCooldown: 0,
        isConnected: true,
        disconnectTimer: 0,
        disconnectLimit: cfg.disconnectLimit || 3.0,
        actionCount: 0,
        actionsPerShift: 5,
        gravityIndex: 0, // 0: DOWN, 1: LEFT, 2: UP, 3: RIGHT
        gravityAnimAngle: 0,
        targetGravityAngle: 0,
        sparkTimer: 0,
        coils: []
      };
    },

    updateRotor: function (mech, dt) {
      if (!mech) return;
      mech.rotorAngle = (mech.rotorAngle + mech.rotorSpeed * dt) % (Math.PI * 2);
    }
  };
})(window.Horology);

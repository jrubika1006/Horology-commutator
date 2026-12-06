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
        brushAnimAngle: 0, // smoothly interpolated flip angle (0 or PI)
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

    flipBrushes: function (mech) {
      if (!mech) return false;
      mech.brushState = mech.brushState === 0 ? 1 : 0;
      mech.targetBrushAngle = mech.brushState * Math.PI;
      mech.sparkTimer = 0.28;
      return true;
    },

    getBrushGeometry: function (mech, center) {
      var cx = center.x;
      var cy = center.y;
      var baseAng = (mech ? mech.gravityAnimAngle : 0) + (mech ? mech.brushAnimAngle : 0);
      var contactR = 64;
      var elbowR = 114;

      return {
        armA: {
          tipX: cx + Math.cos(baseAng + Math.PI) * contactR,
          tipY: cy + Math.sin(baseAng + Math.PI) * contactR,
          elbowX: cx + Math.cos(baseAng + Math.PI + 0.34) * elbowR,
          elbowY: cy + Math.sin(baseAng + Math.PI + 0.34) * elbowR,
          angle: baseAng + Math.PI
        },
        armB: {
          tipX: cx + Math.cos(baseAng) * contactR,
          tipY: cy + Math.sin(baseAng) * contactR,
          elbowX: cx + Math.cos(baseAng + 0.34) * elbowR,
          elbowY: cy + Math.sin(baseAng + 0.34) * elbowR,
          angle: baseAng
        }
      };
    },

    updateRotor: function (mech, dt) {
      if (!mech) return;
      mech.rotorAngle = (mech.rotorAngle + mech.rotorSpeed * dt) % (Math.PI * 2);

      // Smoothly interpolate brush flip angle toward target
      var diff = mech.targetBrushAngle - mech.brushAnimAngle;
      if (Math.abs(diff) > 0.002) {
        mech.brushAnimAngle += diff * Math.min(1, dt * 16);
      } else {
        mech.brushAnimAngle = mech.targetBrushAngle;
      }

      if (mech.sparkTimer > 0) {
        mech.sparkTimer = Math.max(0, mech.sparkTimer - dt);
      }
    }
  };
})(window.Horology);

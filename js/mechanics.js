window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  var SPLIT_MARGIN = 0.08;
  var GRAVITY_DIRECTIONS = ["DOWN", "LEFT", "UP", "RIGHT"];
  var GRAVITY_VECTORS = {
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    UP: { x: 0, y: -1 },
    RIGHT: { x: 1, y: 0 }
  };

  function normalizeAngle(angle) {
    var twoPi = Math.PI * 2;
    var a = angle % twoPi;
    return a < 0 ? a + twoPi : a;
  }

  /**
   * Manages the pocketwatch commutator state: rotor, brush contacts, DC circuit, and gravity.
   */
  H.Mechanics = {
    reset: function (levelConfig) {
      var cfg = levelConfig || { rotorSpeed: 1.05, disconnectLimit: 3.0 };
      return {
        rotorAngle: Math.PI / 2,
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
        gravityFlashTimer: 0,
        sparkTimer: 0,
        coils: []
      };
    },

    flipBrushes: function (mech) {
      if (!mech) return { flipped: false, gravityShifted: false };
      mech.brushState = mech.brushState === 0 ? 1 : 0;
      mech.targetBrushAngle = mech.brushState * Math.PI;
      mech.sparkTimer = 0.28;
      mech.actionCount += 1;

      var shifted = false;
      if (mech.actionCount >= mech.actionsPerShift) {
        mech.actionCount = 0;
        mech.gravityIndex = (mech.gravityIndex + 1) % GRAVITY_DIRECTIONS.length;
        mech.targetGravityAngle += Math.PI / 2; // 90 degrees clockwise
        mech.gravityFlashTimer = 0.55;
        shifted = true;
      }

      return {
        flipped: true,
        gravityShifted: shifted
      };
    },

    getGravityDirection: function (mech) {
      if (!mech) return "DOWN";
      return GRAVITY_DIRECTIONS[mech.gravityIndex] || "DOWN";
    },

    getGravityVector: function (mech) {
      var dir = this.getGravityDirection(mech);
      return GRAVITY_VECTORS[dir] || GRAVITY_VECTORS.DOWN;
    },

    getActionsUntilGravityShift: function (mech) {
      if (!mech) return 5;
      return Math.max(0, mech.actionsPerShift - mech.actionCount);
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

      // Smoothly interpolate 90-degree clockwise gravity rotation
      var gDiff = mech.targetGravityAngle - mech.gravityAnimAngle;
      if (Math.abs(gDiff) > 0.002) {
        mech.gravityAnimAngle += gDiff * Math.min(1, dt * 10);
      } else {
        mech.gravityAnimAngle = mech.targetGravityAngle;
      }

      if (mech.sparkTimer > 0) {
        mech.sparkTimer = Math.max(0, mech.sparkTimer - dt);
      }
      if (mech.gravityFlashTimer > 0) {
        mech.gravityFlashTimer = Math.max(0, mech.gravityFlashTimer - dt);
      }
    },

    evaluateConnection: function (mech, dt, trackDisconnect) {
      if (!mech) return false;
      var armAAngle = mech.targetGravityAngle + mech.targetBrushAngle + Math.PI;
      var localA = normalizeAngle(armAAngle - mech.rotorAngle);

      // Positive (+) half-ring spans [SPLIT_MARGIN, PI - SPLIT_MARGIN] in rotor-local coordinates
      var active = localA >= SPLIT_MARGIN && localA <= Math.PI - SPLIT_MARGIN;
      mech.isConnected = active;

      if (trackDisconnect) {
        if (active) {
          mech.disconnectTimer = 0;
        } else {
          mech.disconnectTimer += dt;
        }
      }
      return active;
    }
  };
})(window.Horology);

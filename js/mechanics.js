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
      var cfg = levelConfig || { rotorSpeed: 1.05, disconnectLimit: 3.0, coilCount: 0, coilSpeed: 0 };
      var mech = {
        rotorAngle: Math.PI / 2,
        rotorSpeed: cfg.rotorSpeed,
        brushState: 0, // 0 or 1
        brushAnimAngle: 0, // smoothly interpolated flip angle (0 or PI)
        targetBrushAngle: 0,
        elbowBendAnim: 0.52,
        targetElbowBend: 0.52,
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
        coilSpeed: cfg.coilSpeed || 95,
        coilWarningTime: cfg.coilWarningTime || 0.95,
        coilWeave: Boolean(cfg.coilWeave),
        coils: []
      };
      this.initCoils(mech, cfg.coilCount || 0);
      return mech;
    },

    initCoils: function (mech, count) {
      mech.coils = [];
      for (var i = 0; i < count; i++) {
        var coil = this.createCoil(i, mech.coilSpeed, mech.coilWarningTime);
        coil.spawnDelay = 2.0 + i * 2.2;
        coil.active = false;
        mech.coils.push(coil);
      }
    },

    createCoil: function (slotIndex, speed, warningTime) {
      var center = H.WATCH_CENTER || { x: 480, y: 344 };
      // Spread slots across alternating elbow quadrants so multi-coil levels stay readable
      var quadrantAngles = [0.52, Math.PI - 0.52, Math.PI + 0.52, Math.PI * 2 - 0.52];
      var qIdx = (slotIndex * 2 + Math.floor(Math.random() * 2)) % 4;
      var targetAng = quadrantAngles[qIdx];
      var targetX = center.x + Math.cos(targetAng) * 116;
      var targetY = center.y + Math.sin(targetAng) * 116;

      // Travel along a tangent-like chord through that elbow point
      var travelAng = targetAng + Math.PI / 2;
      var spawnDist = 235;
      var startX = targetX - Math.cos(travelAng) * spawnDist;
      var startY = targetY - Math.sin(travelAng) * spawnDist;

      return {
        slotIndex: slotIndex,
        x: startX,
        y: startY,
        startX: startX,
        startY: startY,
        targetX: targetX,
        targetY: targetY,
        vx: Math.cos(travelAng) * speed,
        vy: Math.sin(travelAng) * speed,
        radius: 17,
        spin: 0,
        spinSpeed: (slotIndex % 2 === 0 ? 1 : -1) * 5.2,
        warningTimer: warningTime || 0.95,
        spawnDelay: 0,
        active: true,
        traveled: 0,
        maxTravel: spawnDist * 2
      };
    },

    flipBrushes: function (mech) {
      if (!mech) return { flipped: false, gravityShifted: false };
      mech.brushState = mech.brushState === 0 ? 1 : 0;
      mech.targetBrushAngle = mech.brushState * Math.PI;
      mech.targetElbowBend = mech.brushState === 0 ? 0.52 : -0.52;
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
      var bend = mech ? mech.elbowBendAnim : 0.52;
      var contactR = 64;
      var elbowR = 116;

      return {
        armA: {
          tipX: cx + Math.cos(baseAng + Math.PI) * contactR,
          tipY: cy + Math.sin(baseAng + Math.PI) * contactR,
          elbowX: cx + Math.cos(baseAng + Math.PI + bend) * elbowR,
          elbowY: cy + Math.sin(baseAng + Math.PI + bend) * elbowR,
          angle: baseAng + Math.PI
        },
        armB: {
          tipX: cx + Math.cos(baseAng) * contactR,
          tipY: cy + Math.sin(baseAng) * contactR,
          elbowX: cx + Math.cos(baseAng + bend) * elbowR,
          elbowY: cy + Math.sin(baseAng + bend) * elbowR,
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

      var bendDiff = mech.targetElbowBend - mech.elbowBendAnim;
      if (Math.abs(bendDiff) > 0.002) {
        mech.elbowBendAnim += bendDiff * Math.min(1, dt * 16);
      } else {
        mech.elbowBendAnim = mech.targetElbowBend;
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

    updateCoils: function (mech, dt) {
      if (!mech || !mech.coils || !mech.coils.length) return;
      var gVec = this.getGravityVector(mech);

      for (var i = 0; i < mech.coils.length; i++) {
        var c = mech.coils[i];
        if (!c.active) {
          c.spawnDelay -= dt;
          if (c.spawnDelay <= 0) {
            var fresh = this.createCoil(c.slotIndex, mech.coilSpeed, mech.coilWarningTime);
            mech.coils[i] = fresh;
          }
          continue;
        }

        c.spin += c.spinSpeed * dt;
        if (c.warningTimer > 0) {
          c.warningTimer = Math.max(0, c.warningTimer - dt);
          continue;
        }

        var stepX = (c.vx + gVec.x * 16) * dt;
        var stepY = (c.vy + gVec.y * 16) * dt;
        if (mech.coilWeave) {
          var perpX = -c.vy / Math.max(1, mech.coilSpeed);
          var perpY = c.vx / Math.max(1, mech.coilSpeed);
          var weave = Math.cos(c.traveled * 0.045 + c.slotIndex) * 26 * dt;
          stepX += perpX * weave;
          stepY += perpY * weave;
        }
        c.x += stepX;
        c.y += stepY;
        c.traveled += Math.hypot(stepX, stepY);

        if (c.traveled >= c.maxTravel) {
          c.active = false;
          c.spawnDelay = 0.75 + Math.random() * 0.65;
        }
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
          mech.disconnectTimer = Math.max(0, mech.disconnectTimer - dt * 0.45);
        } else {
          mech.disconnectTimer += dt;
        }
      }
      return active;
    }
  };
})(window.Horology);

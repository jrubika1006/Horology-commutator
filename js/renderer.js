window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  H.LOGICAL_WIDTH = 960;
  H.LOGICAL_HEIGHT = 640;
  H.WATCH_CENTER = { x: 480, y: 344 };
  H.WATCH_RADIUS = 248;

  var PALETTE = {
    bgDark: "#0c0806",
    bgWarm: "#1d120c",
    bronze: "#a4642d",
    bronzeDark: "#533015",
    gold: "#d9ad54",
    goldBright: "#f2cf7e",
    cream: "#f5ebd6",
    copper: "#c87542",
    electricBlue: "#38d9ff",
    electricGlow: "#9ff2ff",
    activeGreen: "#2ee58f",
    dangerRed: "#ef4444",
    dangerOrange: "#f97316"
  };

  /**
   * HTML5 Canvas rendering pipeline with HiDPI scaling over a 960x640 logical space.
   */
  H.Renderer = {
    canvas: null,
    ctx: null,
    palette: PALETTE,
    particles: [],
    shakeTimer: 0,

    init: function (canvasElement) {
      this.canvas = canvasElement;
      this.ctx = canvasElement.getContext("2d");
      this.particles = [];
      this.shakeTimer = 0;
      this.resize();
      window.addEventListener("resize", this.resize.bind(this));
    },

    spawnBurst: function (x, y, color, count) {
      var total = count || 10;
      for (var i = 0; i < total; i++) {
        var ang = Math.random() * Math.PI * 2;
        var speed = 40 + Math.random() * 110;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color: color || PALETTE.electricGlow,
          size: 2 + Math.random() * 2.5
        });
      }
    },

    triggerShake: function (duration) {
      this.shakeTimer = duration || 0.3;
    },

    updateEffects: function (dt) {
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      for (var i = this.particles.length - 1; i >= 0; i--) {
        var p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    },

    drawParticles: function () {
      var ctx = this.ctx;
      if (!this.particles.length) return;
      ctx.save();
      for (var i = 0; i < this.particles.length; i++) {
        var p = this.particles[i];
        var alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    resize: function () {
      if (!this.canvas || !this.ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = H.LOGICAL_WIDTH * dpr;
      this.canvas.height = H.LOGICAL_HEIGHT * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    clear: function () {
      var ctx = this.ctx;
      var w = H.LOGICAL_WIDTH;
      var h = H.LOGICAL_HEIGHT;
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.54, 50, w * 0.5, h * 0.54, w * 0.68);
      grad.addColorStop(0, "#241710");
      grad.addColorStop(0.6, "#130c08");
      grad.addColorStop(1, "#070403");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },

    drawPocketwatchBackground: function (elapsedTime) {
      var ctx = this.ctx;
      var cx = H.WATCH_CENTER.x;
      var cy = H.WATCH_CENTER.y;
      var r = H.WATCH_RADIUS;

      ctx.save();

      // Subtle background technical rings outside watch
      ctx.strokeStyle = "rgba(164, 100, 45, 0.14)";
      ctx.lineWidth = 1;
      [310, 370, 440].forEach(function (ringR) {
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Top pocketwatch crown stem & suspension bow
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy - r - 38, 22, 0, Math.PI * 2);
      ctx.stroke();

      var stemGrad = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
      stemGrad.addColorStop(0, "#5c3617");
      stemGrad.addColorStop(0.5, PALETTE.goldBright);
      stemGrad.addColorStop(1, "#5c3617");
      ctx.fillStyle = stemGrad;
      ctx.fillRect(cx - 12, cy - r - 28, 24, 24);
      ctx.fillRect(cx - 18, cy - r - 34, 36, 10);

      // Outer shadow
      ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
      ctx.fillStyle = "#120a06";
      ctx.fill();
      ctx.shadowBlur = 0;

      // Brass/Gold outer bezel
      var bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      bezelGrad.addColorStop(0, "#f2cf7e");
      bezelGrad.addColorStop(0.28, "#b07133");
      bezelGrad.addColorStop(0.55, "#5c3617");
      bezelGrad.addColorStop(0.82, "#d9ad54");
      bezelGrad.addColorStop(1, "#4e2d13");
      ctx.fillStyle = bezelGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
      ctx.fill();

      // Inner dark mechanical cavity
      var cavityGrad = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy, r);
      cavityGrad.addColorStop(0, "#2b1c12");
      cavityGrad.addColorStop(0.65, "#170e09");
      cavityGrad.addColorStop(1, "#0b0705");
      ctx.fillStyle = cavityGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Inner gold rim & brushed dial plates
      ctx.strokeStyle = "rgba(242, 207, 126, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(164, 100, 45, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 26, 0, Math.PI * 2);
      ctx.stroke();

      // 60 tick marks around watch dial
      for (var i = 0; i < 60; i++) {
        var ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
        var isMajor = i % 5 === 0;
        var inner = isMajor ? r - 22 : r - 13;
        var outer = r - 6;
        ctx.strokeStyle = isMajor ? PALETTE.goldBright : "rgba(217, 173, 84, 0.45)";
        ctx.lineWidth = isMajor ? 2.5 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
        ctx.stroke();
      }

      // 4 brass bezel screws at diagonals
      for (var s = 0; s < 4; s++) {
        var sang = Math.PI / 4 + (s * Math.PI) / 2;
        var sx = cx + Math.cos(sang) * (r + 8);
        var sy = cy + Math.sin(sang) * (r + 8);
        ctx.fillStyle = "#3c2310";
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 3, sy);
        ctx.lineTo(sx + 3, sy);
        ctx.stroke();
      }

      // Ambient sweeping second-hand shimmer in background
      var sweepAng = (elapsedTime * 0.4) - Math.PI / 2;
      ctx.strokeStyle = "rgba(217, 173, 84, 0.14)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweepAng) * (r - 34), cy + Math.sin(sweepAng) * (r - 34));
      ctx.stroke();

      ctx.restore();
    },

    drawGear: function (gear) {
      var ctx = this.ctx;
      var r = gear.radius;
      var teeth = gear.teeth;
      var outerR = r + 7;
      var innerR = r - 4;
      var rimR = r * 0.74;
      var hubR = r * 0.25;
      var isGold = gear.color === "gold";

      ctx.save();
      ctx.translate(gear.x, gear.y);
      ctx.rotate(gear.angle);

      // Gear teeth silhouette
      ctx.beginPath();
      for (var i = 0; i < teeth; i++) {
        var step = (Math.PI * 2) / teeth;
        var a0 = i * step;
        var a1 = a0 + step * 0.22;
        var a2 = a0 + step * 0.52;
        var a3 = a0 + step * 0.74;
        if (i === 0) {
          ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        } else {
          ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        }
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();

      var grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, outerR);
      if (isGold) {
        grad.addColorStop(0, "#f5d78c");
        grad.addColorStop(0.55, "#c8943a");
        grad.addColorStop(1, "#6f4b18");
      } else {
        grad.addColorStop(0, "#d48a4c");
        grad.addColorStop(0.55, "#945624");
        grad.addColorStop(1, "#4c280e");
      }
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 224, 158, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cutout interior
      ctx.fillStyle = "#160d08";
      ctx.beginPath();
      ctx.arc(0, 0, rimR, 0, Math.PI * 2);
      ctx.fill();

      // Spokes
      ctx.strokeStyle = isGold ? "#c8943a" : "#945624";
      ctx.lineWidth = Math.max(4, r * 0.11);
      for (var s = 0; s < gear.spokes; s++) {
        var sa = (s * Math.PI * 2) / gear.spokes;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * rimR, Math.sin(sa) * rimR);
        ctx.stroke();
      }

      // Center hub and axle pin
      ctx.fillStyle = isGold ? PALETTE.goldBright : PALETTE.bronze;
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1a1009";
      ctx.beginPath();
      ctx.arc(0, 0, hubR * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    drawGears: function (gears) {
      if (!gears || !gears.length) return;
      for (var i = 0; i < gears.length; i++) {
        this.drawGear(gears[i]);
      }
    },

    getNodePositions: function (mech) {
      var cx = H.WATCH_CENTER.x;
      var cy = H.WATCH_CENTER.y;
      var frameAng = mech ? mech.gravityAnimAngle : 0;
      var nodeDist = 186;
      return {
        positive: {
          x: cx + Math.cos(frameAng + Math.PI) * nodeDist,
          y: cy + Math.sin(frameAng + Math.PI) * nodeDist,
          angle: frameAng + Math.PI
        },
        negative: {
          x: cx + Math.cos(frameAng) * nodeDist,
          y: cy + Math.sin(frameAng) * nodeDist,
          angle: frameAng
        }
      };
    },

    drawCommutatorMechanism: function (mech, elapsedTime) {
      if (!mech) return;
      var ctx = this.ctx;
      var cx = H.WATCH_CENTER.x;
      var cy = H.WATCH_CENTER.y;
      var nodes = this.getNodePositions(mech);
      var elapsed = elapsedTime || 0;

      ctx.save();

      // Base insulated copper circuit tracks from center ring to nodes
      ctx.lineCap = "round";
      ctx.strokeStyle = "#4d2b14";
      ctx.lineWidth = 10;
      [nodes.positive, nodes.negative].forEach(function (node) {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(node.angle) * 86, cy + Math.sin(node.angle) * 86);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
      });

      // Outer escapement pallet ring around commutator
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-mech.rotorAngle * 0.5);
      ctx.strokeStyle = mech.isConnected ? "rgba(56, 217, 255, 0.45)" : "rgba(239, 68, 68, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.stroke();

      for (var t = 0; t < 16; t++) {
        var ta = (t / 16) * Math.PI * 2;
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ta - 0.06) * 88, Math.sin(ta - 0.06) * 88);
        ctx.lineTo(Math.cos(ta + 0.02) * 97, Math.sin(ta + 0.02) * 97);
        ctx.lineTo(Math.cos(ta + 0.08) * 88, Math.sin(ta + 0.08) * 88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Central split-ring commutator rotor
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mech.rotorAngle);

      // Positive half (+ copper-gold)
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0.08, Math.PI - 0.08);
      ctx.arc(0, 0, 28, Math.PI - 0.08, 0.08, true);
      ctx.closePath();
      var posGrad = ctx.createRadialGradient(0, 20, 10, 0, 0, 64);
      posGrad.addColorStop(0, "#f5d78c");
      posGrad.addColorStop(1, "#b86b28");
      ctx.fillStyle = posGrad;
      ctx.fill();
      ctx.strokeStyle = "#f9e3a8";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Negative half (- gunmetal bronze)
      ctx.beginPath();
      ctx.arc(0, 0, 62, Math.PI + 0.08, Math.PI * 2 - 0.08);
      ctx.arc(0, 0, 28, Math.PI * 2 - 0.08, Math.PI + 0.08, true);
      ctx.closePath();
      var negGrad = ctx.createRadialGradient(0, -20, 10, 0, 0, 64);
      negGrad.addColorStop(0, "#75665a");
      negGrad.addColorStop(1, "#332822");
      ctx.fillStyle = negGrad;
      ctx.fill();
      ctx.strokeStyle = "#a3907c";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Split gap & polarity glyphs
      ctx.fillStyle = "#190e07";
      ctx.font = "bold 16px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", 0, 45);
      ctx.fillStyle = "#f5ebd6";
      ctx.fillText("-", 0, -45);

      // Clear insulator pips at the split boundary so timing is easy to read
      ctx.fillStyle = PALETTE.cream;
      ctx.beginPath();
      ctx.arc(46, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(-46, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Center axle
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1c110a";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Copper electrical contact nodes
      [
        { node: nodes.positive, label: "+" },
        { node: nodes.negative, label: "-" }
      ].forEach(function (entry) {
        var n = entry.node;
        ctx.fillStyle = "#3a1e0e";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 20, 0, Math.PI * 2);
        ctx.fill();

        var nodeGrad = ctx.createRadialGradient(n.x - 4, n.y - 4, 3, n.x, n.y, 16);
        nodeGrad.addColorStop(0, "#f2b880");
        nodeGrad.addColorStop(0.65, PALETTE.copper);
        nodeGrad.addColorStop(1, "#6b3416");
        ctx.fillStyle = nodeGrad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = PALETTE.cream;
        ctx.font = "bold 15px Trebuchet MS, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(entry.label, n.x, n.y + 0.5);
      });

      this.drawBrushContacts(mech, nodes, elapsed);
      this.drawElectricalCurrent(mech, nodes, elapsed);
      this.drawMainspringCoils(mech, elapsed);
      this.drawGravityIndicator(mech);

      ctx.restore();
    },

    drawMainspringCoils: function (mech, elapsed) {
      if (!mech || !mech.coils || !mech.coils.length) return;
      var ctx = this.ctx;

      ctx.save();
      // Clip coils cleanly to pocketwatch interior
      ctx.beginPath();
      ctx.arc(H.WATCH_CENTER.x, H.WATCH_CENTER.y, H.WATCH_RADIUS - 3, 0, Math.PI * 2);
      ctx.clip();

      for (var i = 0; i < mech.coils.length; i++) {
        var c = mech.coils[i];
        if (!c.active) continue;

        // Telegraph trajectory line while warning or traveling
        ctx.save();
        ctx.strokeStyle = c.warningTimer > 0
          ? "rgba(249, 115, 22, " + (0.35 + 0.35 * Math.sin(elapsed * 18)) + ")"
          : "rgba(239, 68, 68, 0.22)";
        ctx.lineWidth = c.warningTimer > 0 ? 2.5 : 1.5;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(c.startX, c.startY);
        ctx.lineTo(c.targetX + (c.targetX - c.startX), c.targetY + (c.targetY - c.startY));
        ctx.stroke();
        ctx.restore();

        // Draw coiled spiral spring obstacle
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.spin);

        ctx.shadowColor = PALETTE.dangerRed;
        ctx.shadowBlur = 16;

        // Outer danger ring
        ctx.fillStyle = "rgba(239, 68, 68, 0.22)";
        ctx.beginPath();
        ctx.arc(0, 0, c.radius + 5, 0, Math.PI * 2);
        ctx.fill();

        // Spiral spring coil
        ctx.strokeStyle = PALETTE.dangerOrange;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        var turns = 2.6;
        var steps = 36;
        for (var s = 0; s <= steps; s++) {
          var t = s / steps;
          var ang = t * Math.PI * 2 * turns;
          var sr = 3 + t * (c.radius - 3);
          var sx = Math.cos(ang) * sr;
          var sy = Math.sin(ang) * sr;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        // Hot core rivet
        ctx.fillStyle = PALETTE.dangerRed;
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();
    },

    drawGravityIndicator: function (mech) {
      if (!H.Mechanics) return;
      var ctx = this.ctx;
      var cx = H.WATCH_CENTER.x;
      var cy = H.WATCH_CENTER.y;
      var indicatorR = H.WATCH_RADIUS - 34;
      // gravityAnimAngle 0 corresponds to DOWN (+PI/2 in canvas coords)
      var angle = Math.PI / 2 + mech.gravityAnimAngle;
      var ax = cx + Math.cos(angle) * indicatorR;
      var ay = cy + Math.sin(angle) * indicatorR;

      ctx.save();
      if (mech.gravityFlashTimer > 0) {
        ctx.strokeStyle = "rgba(56, 217, 255, " + (mech.gravityFlashTimer / 0.55) * 0.7 + ")";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, H.WATCH_RADIUS - 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.electricBlue;
      ctx.shadowColor = PALETTE.electricBlue;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    drawElectricalCurrent: function (mech, nodes, elapsed) {
      if (!H.Mechanics) return;
      var ctx = this.ctx;
      var geom = H.Mechanics.getBrushGeometry(mech, H.WATCH_CENTER);

      ctx.save();
      if (mech.isConnected) {
        var pulse = 0.65 + 0.35 * Math.sin(elapsed * 12);
        var pathPoints = [
          { from: nodes.positive, mid: { x: geom.armA.elbowX, y: geom.armA.elbowY }, to: { x: geom.armA.tipX, y: geom.armA.tipY }, dir: 1 },
          { from: { x: geom.armB.tipX, y: geom.armB.tipY }, mid: { x: geom.armB.elbowX, y: geom.armB.elbowY }, to: nodes.negative, dir: 1 }
        ];

        ctx.shadowColor = PALETTE.electricBlue;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = PALETTE.electricBlue;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";

        pathPoints.forEach(function (seg) {
          ctx.beginPath();
          ctx.moveTo(seg.from.x, seg.from.y);
          ctx.lineTo(seg.mid.x, seg.mid.y);
          ctx.lineTo(seg.to.x, seg.to.y);
          ctx.stroke();

          // Traveling cyan energy orbs along the circuit path
          for (var p = 0; p < 3; p++) {
            var t = ((elapsed * 1.45 + p / 3) % 1);
            var px, py;
            if (t < 0.5) {
              var k = t * 2;
              px = seg.from.x + (seg.mid.x - seg.from.x) * k;
              py = seg.from.y + (seg.mid.y - seg.from.y) * k;
            } else {
              var k2 = (t - 0.5) * 2;
              px = seg.mid.x + (seg.to.x - seg.mid.x) * k2;
              py = seg.mid.y + (seg.to.y - seg.mid.y) * k2;
            }
            ctx.fillStyle = PALETTE.electricGlow;
            ctx.beginPath();
            ctx.arc(px, py, 3.6 * pulse, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Electric arc bridge across commutator tips
        ctx.strokeStyle = "rgba(159, 242, 255, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(H.WATCH_CENTER.x, H.WATCH_CENTER.y, 64, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Red/orange disconnect danger pulse around contact tips
        var warn = 0.5 + 0.5 * Math.sin(elapsed * 16);
        ctx.strokeStyle = "rgba(239, 68, 68, " + (0.45 + warn * 0.45) + ")";
        ctx.lineWidth = 4;
        ctx.shadowColor = PALETTE.dangerRed;
        ctx.shadowBlur = 18;
        [geom.armA, geom.armB].forEach(function (arm) {
          ctx.beginPath();
          ctx.arc(arm.tipX, arm.tipY, 15 + warn * 5, 0, Math.PI * 2);
          ctx.stroke();
        });
      }

      // Contact flip sparks
      if (mech.sparkTimer > 0) {
        var alpha = mech.sparkTimer / 0.28;
        ctx.strokeStyle = "rgba(159, 242, 255, " + alpha + ")";
        ctx.lineWidth = 2;
        [geom.armA, geom.armB].forEach(function (arm) {
          for (var s = 0; s < 5; s++) {
            var sa = arm.angle + (s - 2) * 0.45 + elapsed * 8;
            ctx.beginPath();
            ctx.moveTo(arm.tipX, arm.tipY);
            ctx.lineTo(arm.tipX + Math.cos(sa) * 18, arm.tipY + Math.sin(sa) * 18);
            ctx.stroke();
          }
        });
      }
      ctx.restore();
    },

    drawBrushContacts: function (mech, nodes, elapsed) {
      if (!H.Mechanics) return;
      var ctx = this.ctx;
      var geom = H.Mechanics.getBrushGeometry(mech, H.WATCH_CENTER);
      var arms = [
        { arm: geom.armA, node: nodes.positive, polarity: "+" },
        { arm: geom.armB, node: nodes.negative, polarity: "-" }
      ];
      var activeColor = mech.isConnected ? PALETTE.activeGreen : PALETTE.dangerRed;

      arms.forEach(function (item) {
        var arm = item.arm;

        // Flexible copper lead from fixed node to moving brush elbow
        ctx.strokeStyle = "#b87439";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(item.node.x, item.node.y);
        ctx.lineTo(arm.elbowX, arm.elbowY);
        ctx.stroke();

        // Escapement pallet brush lever arm
        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(arm.elbowX, arm.elbowY);
        ctx.lineTo(arm.tipX, arm.tipY);
        ctx.stroke();

        // Pivot rivet at elbow
        ctx.fillStyle = "#2b180c";
        ctx.beginPath();
        ctx.arc(arm.elbowX, arm.elbowY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Copper carbon brush shoe touching the commutator ring
        ctx.fillStyle = PALETTE.copper;
        ctx.beginPath();
        ctx.arc(arm.tipX, arm.tipY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });
    },

    drawMechanicalBridges: function (stateSnapshot) {
      var ctx = this.ctx;
      var cx = H.WATCH_CENTER.x;
      var cy = H.WATCH_CENTER.y;
      var cfg = stateSnapshot.levelConfig;
      var elapsed = stateSnapshot.elapsedTime || 0;

      ctx.save();

      if (cfg && cfg.showBalanceWheel) {
        // Brass balance bridge spanning upper watch interior
        ctx.strokeStyle = "rgba(217, 173, 84, 0.35)";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, 138, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Oscillating balance wheel at top jewel bearing
        var bx = cx;
        var by = cy - 138;
        var osc = Math.sin(elapsed * 3.4) * 0.85;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(osc);
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(26, 0);
        ctx.moveTo(0, -26);
        ctx.lineTo(0, 26);
        ctx.stroke();
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (cfg && cfg.finaleGlow) {
        var gPulse = 0.25 + 0.15 * Math.sin(elapsed * 4);
        ctx.strokeStyle = "rgba(242, 207, 126, " + gPulse + ")";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, H.WATCH_RADIUS - 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (cfg && stateSnapshot.state === "PLAYING") {
        ctx.fillStyle = "rgba(242, 207, 126, 0.55)";
        ctx.font = "bold 12px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(cfg.roman + ". " + cfg.name.toUpperCase(), cx, cy + H.WATCH_RADIUS - 42);
      }

      ctx.restore();
    },

    render: function (stateSnapshot) {
      if (!this.ctx) return;
      var elapsed = stateSnapshot ? stateSnapshot.elapsedTime : 0;
      this.clear();

      this.ctx.save();
      if (this.shakeTimer > 0) {
        var mag = (this.shakeTimer / 0.3) * 7;
        this.ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      this.drawPocketwatchBackground(elapsed);
      if (stateSnapshot) {
        this.drawMechanicalBridges(stateSnapshot);
      }
      if (stateSnapshot && stateSnapshot.gears) {
        this.drawGears(stateSnapshot.gears);
      }
      if (stateSnapshot && stateSnapshot.mechanics) {
        this.drawCommutatorMechanism(stateSnapshot.mechanics, elapsed);
      }
      this.drawParticles();
      this.ctx.restore();
    }
  };
})(window.Horology);

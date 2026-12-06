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

    init: function (canvasElement) {
      this.canvas = canvasElement;
      this.ctx = canvasElement.getContext("2d");
      this.resize();
      window.addEventListener("resize", this.resize.bind(this));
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

    render: function (stateSnapshot) {
      if (!this.ctx) return;
      var elapsed = stateSnapshot ? stateSnapshot.elapsedTime : 0;
      this.clear();
      this.drawPocketwatchBackground(elapsed);
    }
  };
})(window.Horology);

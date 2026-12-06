window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  H.LOGICAL_WIDTH = 960;
  H.LOGICAL_HEIGHT = 640;

  var PALETTE = {
    bgDark: "#0c0806",
    bgWarm: "#1d120c",
    bronze: "#a4642d",
    bronzeDark: "#533015",
    gold: "#d9ad54",
    goldBright: "#f2cf7e",
    cream: "#f5ebd6",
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
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.65);
      grad.addColorStop(0, "#24160f");
      grad.addColorStop(0.65, "#120b08");
      grad.addColorStop(1, "#080504");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },

    render: function (stateSnapshot) {
      if (!this.ctx) return;
      this.clear();

      // Baseline center anchor marker until pocketwatch layers are added
      var ctx = this.ctx;
      var cx = H.LOGICAL_WIDTH * 0.5;
      var cy = H.LOGICAL_HEIGHT * 0.52;
      var pulse = 0.5 + 0.5 * Math.sin((stateSnapshot ? stateSnapshot.elapsedTime : 0) * 2.5);

      ctx.save();
      ctx.strokeStyle = "rgba(217, 173, 84, " + (0.2 + pulse * 0.25) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 220, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };
})(window.Horology);

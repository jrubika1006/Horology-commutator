window.Horology = window.Horology || {};

(function (H) {
  "use strict";

  function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var lenSq = dx * dx + dy * dy;
    if (lenSq === 0) {
      return Math.hypot(px - x1, py - y1);
    }
    var t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    var projX = x1 + t * dx;
    var projY = y1 + t * dy;
    return Math.hypot(px - projX, py - projY);
  }

  /**
   * Handles collision checks between dangerous mainspring coils and the brush contact arms.
   */
  H.Collision = {
    checkCoils: function (mech, watchCenter) {
      if (!mech || !mech.coils || !mech.coils.length || !H.Mechanics) {
        return null;
      }

      var geom = H.Mechanics.getBrushGeometry(mech, watchCenter);
      var arms = [geom.armA, geom.armB];
      var armRadius = 7;

      for (var i = 0; i < mech.coils.length; i++) {
        var coil = mech.coils[i];
        if (!coil.active || coil.warningTimer > 0) continue;

        var hitThreshold = (coil.radius - 2) + armRadius;
        for (var a = 0; a < arms.length; a++) {
          var arm = arms[a];
          var dist = pointToSegmentDistance(
            coil.x,
            coil.y,
            arm.elbowX,
            arm.elbowY,
            arm.tipX,
            arm.tipY
          );
          if (dist <= hitThreshold) {
            return {
              coil: coil,
              arm: arm
            };
          }
        }
      }

      return null;
    }
  };
})(window.Horology);

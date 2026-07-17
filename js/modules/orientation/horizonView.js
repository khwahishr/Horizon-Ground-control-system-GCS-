/**
 * Horizon GCS – 2D Artificial Horizon Module
 * js/modules/orientation/horizonView.js
 *
 * Renders a performant 2D cockpit attitude indicator on a Canvas.
 * Styled with high-contrast neutral tones and a red aircraft accent.
 */

'use strict';

var HorizonView = (function () {
  var canvas = null;
  var ctx = null;

  // Visual state
  var roll = 0;   // Degrees
  var pitch = 0;  // Degrees
  var yaw = 0;    // Degrees

  function init() {
    canvas = document.getElementById('canvas-orientation');
    if (!canvas) {
      console.warn('[HorizonView] Orientation canvas not found.');
      return;
    }

    ctx = canvas.getContext('2d');
    resizeCanvas();

    // Re-draw when window resizes
    window.addEventListener('resize', resizeCanvas);

    EventBus.on('telemetry:parsed', onTelemetryParsed);
    draw(); // Initial static frame
    console.info('[HorizonView] Attitude indicator initialized.');
  }

  function resizeCanvas() {
    if (!canvas) return;
    var container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    draw();
  }

  function onTelemetryParsed(packet) {
    roll = packet.payload.roll !== null ? packet.payload.roll : 0;
    pitch = packet.payload.pitch !== null ? packet.payload.pitch : 0;
    yaw = packet.payload.yaw !== null ? packet.payload.yaw : 0;
    draw();
  }

  function draw() {
    if (!ctx || !canvas) return;

    var w = canvas.width;
    var h = canvas.height;
    var cx = w / 2;
    var cy = h / 2;
    var r = Math.min(w, h) * 0.45; // Attitude indicator radius

    ctx.clearRect(0, 0, w, h);

    // 1. Draw outer instrument bezel ring
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Save context for clipping mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.clip();

    // 2. Draw ground and sky (affected by roll and pitch)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-roll * Math.PI / 180);

    // Pitch offset: 1 degree pitch = proportional translation scaled to radius
    var pitchOffset = (pitch / 90) * r * 1.5;
    ctx.translate(0, pitchOffset);

    // Sky (steel blue-gray — clearly distinct from white panel background)
    ctx.fillStyle = '#8AAFCF';
    ctx.fillRect(-w, -h * 2, w * 2, h * 2);

    // Ground (dark brown / earth tone)
    ctx.fillStyle = '#5C4033';
    ctx.fillRect(-w, 0, w * 2, h * 2);

    // Horizon line (bright white, thick)
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();

    // Pitch ladder lines
    ctx.lineWidth = 1.5;

    var steps = [-20, -10, 10, 20];
    for (var i = 0; i < steps.length; i++) {
      var stepVal = steps[i];
      var stepY = -(stepVal / 90) * r * 1.5;
      var isInSky = stepVal > 0;

      // Line color — white on ground, dark on sky for contrast
      ctx.strokeStyle = isInSky ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.moveTo(-25, stepY);
      ctx.lineTo(25, stepY);
      ctx.stroke();

      // Tick text — white with dark outline for readability on both sky and ground
      ctx.font = 'bold 10px Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Draw dark outline first, then white fill on top
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeText(Math.abs(stepVal).toString(), -38, stepY);
      ctx.strokeText(Math.abs(stepVal).toString(), 38, stepY);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(Math.abs(stepVal).toString(), -38, stepY);
      ctx.fillText(Math.abs(stepVal).toString(), 38, stepY);
    }

    ctx.restore(); // Undo roll/pitch translate/rotate

    // 3. Draw bank angle tick marks (fixed scale on top of instrument)
    ctx.strokeStyle = '#555555';
    ctx.lineWidth = 1.5;
    var angles = [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60];
    for (var j = 0; j < angles.length; j++) {
      var angleRad = (angles[j] - 90) * Math.PI / 180;
      var tickLength = (angles[j] % 30 === 0) ? 10 : 5;
      var x1 = cx + (r - 2) * Math.cos(angleRad);
      var y1 = cy + (r - 2) * Math.sin(angleRad);
      var x2 = cx + (r - 2 - tickLength) * Math.cos(angleRad);
      var y2 = cy + (r - 2 - tickLength) * Math.sin(angleRad);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Roll indicator arrow pointing to bank scale
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-roll * Math.PI / 180);
    ctx.fillStyle = '#D32F2F'; // Red pointer
    ctx.beginPath();
    ctx.moveTo(0, -(r - 12));
    ctx.lineTo(-7, -(r - 24));
    ctx.lineTo(7, -(r - 24));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore(); // Undo clipping mask context

    // 4. Draw fixed central aircraft symbol (does not rotate)
    ctx.strokeStyle = '#D32F2F';
    ctx.fillStyle = '#D32F2F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Left wing
    ctx.moveTo(cx - r * 0.4, cy);
    ctx.lineTo(cx - r * 0.15, cy);
    ctx.stroke();

    // Center dot (filled)
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Right wing
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.15, cy);
    ctx.lineTo(cx + r * 0.4, cy);
    ctx.stroke();

    // Center alignment marks (small vertical ticks)
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.moveTo(cx + 12, cy + 12);
    ctx.lineTo(cx + 12, cy);
    ctx.stroke();
  }

  function reset() {
    roll = 0;
    pitch = 0;
    yaw = 0;
    draw();
  }

  return {
    init: init,
    reset: reset
  };
})();

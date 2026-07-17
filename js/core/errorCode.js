/**
 * Horizon GCS – Error Code System
 * js/core/errorCode.js
 *
 * Computes the 4-digit error code from the latest telemetry packet
 * and emits severity-tagged updates for the UI.
 *
 * Digit 1: Descent Rate   — 0 = within 8–10 m/s, 1 = outside
 * Digit 2: GPS Availability — 0 = available, 1 = unavailable
 * Digit 3: Payload Separation — 0 = separated OK, 1 = failure/not separated
 * Digit 4: Emergency Parachute — 0 = inactive, 1 = activated
 *
 * Severity:
 *   'nominal'  — all digits 0 (green)
 *   'warning'  — only non-critical digits (2 or 3) are 1 (yellow)
 *   'critical' — digit 1 or 4 is 1 (red)
 *
 * Subscribes to: EventBus 'telemetry:parsed'
 * Emits:         EventBus 'telemetry:errorCodeUpdated'
 */

'use strict';

var ErrorCode = (function () {

  var DESCENT_RATE_MIN = 8;
  var DESCENT_RATE_MAX = 10;

  /** @type {{ digits: number[], severity: string }} */
  var current = {
    digits: [0, 0, 0, 0],
    severity: 'nominal',
  };

  /**
   * Compute the 4-digit error code from a telemetry packet.
   * @param {object} packet — parsed TelemetryPacket
   * @returns {{ digits: number[], severity: string }}
   */
  function compute(packet) {
    var c = packet.container;
    var p = packet.payload;

    // Digit 1: Descent Rate fault
    var d1 = 0;
    if (c.descentRate !== null && c.descentRate !== undefined) {
      if (c.descentRate < DESCENT_RATE_MIN || c.descentRate > DESCENT_RATE_MAX) {
        d1 = 1;
      }
    }
    // If descent rate is null (missing data), treat as unknown — keep 0
    // to avoid false alarms before telemetry begins flowing.

    // Digit 2: GPS Availability
    var d2 = 0;
    if (p.gpsLat === null || p.gpsLon === null) {
      d2 = 1;
    }

    // Digit 3: Payload Separation
    // Convention: firmware sends 1 = separated OK, 0 = not separated
    // Digit = 1 means failure, so invert: separationStatus !== 1 → fault
    var d3 = 0;
    if (p.separationStatus !== null && p.separationStatus !== undefined) {
      if (p.separationStatus !== 1) {
        d3 = 1;
      }
    }

    // Digit 4: Emergency Parachute
    // 1 = activated (fault/emergency condition)
    var d4 = 0;
    if (p.parachuteStatus === 1) {
      d4 = 1;
    }

    var digits = [d1, d2, d3, d4];

    // Determine severity
    var severity = 'nominal';
    if (d1 === 1 || d4 === 1) {
      severity = 'critical';
    } else if (d2 === 1 || d3 === 1) {
      severity = 'warning';
    }

    return { digits: digits, severity: severity };
  }

  /**
   * Process a telemetry packet: compute error code and emit if changed.
   * @param {object} packet
   */
  function update(packet) {
    var result = compute(packet);

    // Only emit if digits or severity actually changed
    var changed = (
      result.severity !== current.severity ||
      result.digits[0] !== current.digits[0] ||
      result.digits[1] !== current.digits[1] ||
      result.digits[2] !== current.digits[2] ||
      result.digits[3] !== current.digits[3]
    );

    current = result;

    if (changed) {
      EventBus.emit('telemetry:errorCodeUpdated', current);
    }
  }

  /**
   * Get the current error code state (for initial UI render).
   * @returns {{ digits: number[], severity: string }}
   */
  function getCurrent() {
    return current;
  }

  /**
   * Reset to nominal (used when telemetry is reset).
   */
  function reset() {
    current = { digits: [0, 0, 0, 0], severity: 'nominal' };
    EventBus.emit('telemetry:errorCodeUpdated', current);
  }

  /**
   * Initialize: subscribe to parsed telemetry events.
   */
  function init() {
    EventBus.on('telemetry:parsed', function onParsed(packet) {
      update(packet);
    });
    console.info('[ErrorCode] Initialized. Monitoring descent rate, GPS, separation, parachute.');
  }

  return {
    init: init,
    compute: compute,  // Exposed for testing
    getCurrent: getCurrent,
    reset: reset,
  };

})();

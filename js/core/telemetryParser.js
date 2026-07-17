/**
 * Horizon GCS – Telemetry Parser
 * js/core/telemetryParser.js
 *
 * Parses raw CSV telemetry lines into structured TelemetryPacket objects.
 * Separates container and payload fields.
 * Malformed packets are skipped and logged — never crash the UI.
 *
 * Expected CSV format (19 comma-separated fields):
 *   TEAM_ID, MISSION_TIME, PACKET_COUNT, PACKET_TYPE,
 *   ALTITUDE, PRESSURE, TEMPERATURE, DESCENT_RATE, BATTERY_VOLTAGE,
 *   GPS_LAT, GPS_LON, GPS_ALT,
 *   PAYLOAD_TEMP, PAYLOAD_ALT, SEPARATION_STATUS, PARACHUTE_STATUS,
 *   ROLL, PITCH, YAW
 *
 * Subscribes to: EventBus 'telemetry:rawPacket'
 * Emits:         EventBus 'telemetry:parsed'
 */

'use strict';

var TelemetryParser = (function () {

  var EXPECTED_FIELD_COUNT = 19;
  var malformedCount = 0;

  /**
   * Safely parse a string to a float, returning null if invalid.
   * @param {string} str
   * @returns {number|null}
   */
  function safeFloat(str) {
    if (str === undefined || str === null || str.trim() === '') return null;
    var num = parseFloat(str);
    return isNaN(num) ? null : num;
  }

  /**
   * Safely parse a string to an integer, returning null if invalid.
   * @param {string} str
   * @returns {number|null}
   */
  function safeInt(str) {
    if (str === undefined || str === null || str.trim() === '') return null;
    var num = parseInt(str, 10);
    return isNaN(num) ? null : num;
  }

  /**
   * Parse a raw CSV line into a structured TelemetryPacket.
   * @param {string} rawLine — single CSV line from the serial stream
   * @returns {object|null} — parsed packet or null if malformed
   */
  function parse(rawLine) {
    if (typeof rawLine !== 'string' || rawLine.trim() === '') {
      return null;
    }

    var fields = rawLine.trim().split(',');

    // Field count validation
    if (fields.length < EXPECTED_FIELD_COUNT) {
      malformedCount++;
      console.warn(
        '[TelemetryParser] Malformed packet (' + malformedCount + '): expected ' +
        EXPECTED_FIELD_COUNT + ' fields, got ' + fields.length + '. Skipping.',
        rawLine.substring(0, 80)
      );
      return null;
    }

    // Parse all fields with safe conversions
    var packet = {
      // Metadata
      teamId:       fields[0].trim(),
      missionTime:  safeFloat(fields[1]),
      packetCount:  safeInt(fields[2]),
      packetType:   fields[3].trim(),

      // Container telemetry
      container: {
        altitude:     safeFloat(fields[4]),
        pressure:     safeFloat(fields[5]),
        temperature:  safeFloat(fields[6]),
        descentRate:  safeFloat(fields[7]),
        batteryVoltage: safeFloat(fields[8]),
      },

      // Payload telemetry
      payload: {
        gpsLat:           safeFloat(fields[9]),
        gpsLon:           safeFloat(fields[10]),
        gpsAlt:           safeFloat(fields[11]),
        payloadTemp:      safeFloat(fields[12]),
        payloadAlt:       safeFloat(fields[13]),
        separationStatus: safeInt(fields[14]),
        parachuteStatus:  safeInt(fields[15]),
        roll:             safeFloat(fields[16]),
        pitch:            safeFloat(fields[17]),
        yaw:              safeFloat(fields[18]),
      },

      // Timestamp from browser for logging/graphs
      receivedAt: Date.now(),
    };

    return packet;
  }

  /**
   * Initialize: subscribe to raw packets from the connection layer.
   */
  function init() {
    EventBus.on('telemetry:rawPacket', function onRawPacket(rawLine) {
      var packet = parse(rawLine);
      if (packet !== null) {
        EventBus.emit('telemetry:parsed', packet);
      }
      // If null, packet was malformed — already logged in parse().
    });
    console.info('[TelemetryParser] Initialized. Listening for raw packets.');
  }

  return {
    init: init,
    parse: parse,        // Exposed for direct use / testing
    getMalformedCount: function () { return malformedCount; },
  };

})();

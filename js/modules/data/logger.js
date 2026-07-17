/**
 * Horizon GCS – Telemetry Logger Module
 * js/modules/data/logger.js
 *
 * Listens to telemetry data streams and maintains a flattened, time-stamped
 * buffer in memory ready for spreadsheet (CSV) exports.
 * Strictly neutral styling, no blue colors.
 */

'use strict';

var Logger = (function () {
  /** @type {object[]} Array of flattened telemetry records */
  var logBuffer = [];

  function init() {
    EventBus.on('telemetry:parsed', onTelemetryParsed);
    console.info('[Logger] Initialized and subscribed to parsed telemetry.');
  }

  /**
   * Flatten telemetry packet and push to the log buffer.
   * @param {object} packet - Parsed TelemetryPacket
   */
  function onTelemetryParsed(packet) {
    var c = packet.container;
    var p = packet.payload;

    // Calculate current error code representation (nominal code string for logs)
    var errorCodeStr = '0000';
    if (typeof ErrorCode !== 'undefined') {
      var currentError = ErrorCode.getCurrent();
      if (currentError && currentError.digits) {
        errorCodeStr = currentError.digits.join('');
      }
    }

    var record = {
      Timestamp: new Date(packet.receivedAt).toISOString(),
      MissionTime: packet.missionTime !== null ? packet.missionTime : '',
      PacketCount: packet.packetCount !== null ? packet.packetCount : '',
      PacketType: packet.packetType || '',
      
      // Container sensors
      Altitude: c.altitude !== null ? c.altitude : '',
      Pressure: c.pressure !== null ? c.pressure : '',
      Temperature: c.temperature !== null ? c.temperature : '',
      DescentRate: c.descentRate !== null ? c.descentRate : '',
      BatteryVoltage: c.batteryVoltage !== null ? c.batteryVoltage : '',
      ErrorCode: errorCodeStr,

      // Payload sensors
      GPS_Latitude: p.gpsLat !== null ? p.gpsLat : '',
      GPS_Longitude: p.gpsLon !== null ? p.gpsLon : '',
      GPS_Altitude: p.gpsAlt !== null ? p.gpsAlt : '',
      PayloadTemperature: p.payloadTemp !== null ? p.payloadTemp : '',
      PayloadAltitude: p.payloadAlt !== null ? p.payloadAlt : '',
      SeparationStatus: p.separationStatus !== null ? p.separationStatus : '',
      ParachuteStatus: p.parachuteStatus !== null ? p.parachuteStatus : '',
      Roll: p.roll !== null ? p.roll : '',
      Pitch: p.pitch !== null ? p.pitch : '',
      Yaw: p.yaw !== null ? p.yaw : ''
    };

    logBuffer.push(record);
  }

  /**
   * Get reference to current log list.
   * @returns {object[]}
   */
  function getLog() {
    return logBuffer;
  }

  /**
   * Reset in-memory log list.
   */
  function resetLog() {
    logBuffer = [];
    console.info('[Logger] In-memory telemetry log buffer cleared.');
  }

  return {
    init: init,
    getLog: getLog,
    resetLog: resetLog
  };
})();

/**
 * Horizon GCS – Telemetry Store
 * js/core/telemetryStore.js
 *
 * Maintains the latest telemetry snapshot and a capped history buffer
 * for use by graphs, data export, and UI panels.
 *
 * Subscribes to: EventBus 'telemetry:parsed'
 */

'use strict';

var TelemetryStore = (function () {

  var MAX_HISTORY = 300;  // ~5 minutes at 1 Hz

  /** @type {object|null} Most recent parsed packet. */
  var latest = null;

  /** @type {object[]} Rolling history of parsed packets. */
  var history = [];

  /** @type {number} Total packets received this session. */
  var packetCount = 0;

  /**
   * Add a parsed telemetry packet to the store.
   * @param {object} packet — structured TelemetryPacket from telemetryParser
   */
  function push(packet) {
    latest = packet;
    packetCount++;

    history.push(packet);
    // Trim oldest entries when history exceeds cap
    if (history.length > MAX_HISTORY) {
      history.shift();
    }
  }

  /**
   * Get the most recent packet.
   * @returns {object|null}
   */
  function getLatest() {
    return latest;
  }

  /**
   * Get the full history array (reference — do not mutate).
   * @returns {object[]}
   */
  function getHistory() {
    return history;
  }

  /**
   * Get total packet count for this session.
   * @returns {number}
   */
  function getPacketCount() {
    return packetCount;
  }

  /**
   * Extract time-series data for a specific field.
   * Used by graph modules to get plottable arrays.
   *
   * @param {'container'|'payload'} section — which telemetry section
   * @param {string} fieldName — field name within the section (e.g. 'altitude')
   * @returns {{ times: number[], values: number[] }}
   */
  function getFieldHistory(section, fieldName) {
    var times = [];
    var values = [];
    for (var i = 0; i < history.length; i++) {
      var pkt = history[i];
      if (pkt[section] && pkt[section][fieldName] !== null && pkt[section][fieldName] !== undefined) {
        times.push(pkt.receivedAt);
        values.push(pkt[section][fieldName]);
      }
    }
    return { times: times, values: values };
  }

  /**
   * Clear all stored data (for Reset Packet button).
   */
  function clear() {
    latest = null;
    history = [];
    packetCount = 0;
    console.info('[TelemetryStore] Cleared. History and latest reset.');
  }

  /**
   * Initialize: subscribe to parsed telemetry events.
   */
  function init() {
    EventBus.on('telemetry:parsed', function onParsed(packet) {
      push(packet);
    });
    console.info('[TelemetryStore] Initialized. History cap: ' + MAX_HISTORY + ' packets.');
  }

  return {
    init: init,
    getLatest: getLatest,
    getHistory: getHistory,
    getPacketCount: getPacketCount,
    getFieldHistory: getFieldHistory,
    clear: clear,
  };

})();

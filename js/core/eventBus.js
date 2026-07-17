/**
 * Horizon GCS – Event Bus
 * js/core/eventBus.js
 *
 * Lightweight publish/subscribe system that decouples all modules.
 * Modules emit and subscribe to named events instead of holding
 * direct references to each other.
 *
 * Events used across the app:
 *   'telemetry:rawPacket'        — raw CSV line from serial/websocket
 *   'telemetry:parsed'           — structured TelemetryPacket object
 *   'telemetry:errorCodeUpdated' — { digits, severity } from errorCode
 *   'connection:statusChanged'   — { state, message } from serialManager
 */

'use strict';

var EventBus = (function () {

  /** @type {Object<string, Function[]>} */
  var listeners = {};

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {Function} callback
   */
  function on(event, callback) {
    if (typeof callback !== 'function') {
      console.error('[EventBus] on() requires a function callback for event:', event);
      return;
    }
    if (!listeners[event]) {
      listeners[event] = [];
    }
    listeners[event].push(callback);
  }

  /**
   * Unsubscribe from an event.
   * @param {string} event
   * @param {Function} callback
   */
  function off(event, callback) {
    if (!listeners[event]) return;
    listeners[event] = listeners[event].filter(function (fn) {
      return fn !== callback;
    });
  }

  /**
   * Publish an event with optional data.
   * @param {string} event
   * @param {*} data
   */
  function emit(event, data) {
    if (!listeners[event]) return;
    // Iterate over a copy so that listeners added/removed during
    // emission don't cause issues.
    var cbs = listeners[event].slice();
    for (var i = 0; i < cbs.length; i++) {
      try {
        cbs[i](data);
      } catch (err) {
        console.error('[EventBus] Error in listener for "' + event + '":', err);
      }
    }
  }

  /**
   * Remove all listeners (useful for testing/reset).
   */
  function clear() {
    listeners = {};
  }

  return {
    on: on,
    off: off,
    emit: emit,
    clear: clear,
  };

})();

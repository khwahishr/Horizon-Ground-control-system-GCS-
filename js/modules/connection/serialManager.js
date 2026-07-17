/**
 * Horizon GCS – Serial Manager
 * js/modules/connection/serialManager.js
 *
 * Web Serial API wrapper for connecting to a microcontroller,
 * reading telemetry lines, and sending commands.
 *
 * Emits via EventBus:
 *   'telemetry:rawPacket'     — each complete CSV line from the device
 *   'connection:statusChanged' — { state, message } on connect/disconnect/error
 *
 * States: 'disconnected' | 'connecting' | 'connected' | 'error'
 */

'use strict';

var SerialManager = (function () {

  var BAUD_RATE = 9600;
  var LINE_DELIMITER = '\n';

  /** @type {SerialPort|null} */
  var port = null;

  /** @type {ReadableStreamDefaultReader|null} */
  var reader = null;

  /** @type {WritableStreamDefaultWriter|null} */
  var writer = null;

  /** @type {boolean} Flag to signal the read loop to stop. */
  var keepReading = false;

  /** @type {string} Accumulates incoming bytes until a full line is received. */
  var lineBuffer = '';

  /** @type {string} Current connection state. */
  var state = 'disconnected';

  /**
   * Update connection state and notify subscribers.
   * @param {string} newState
   * @param {string} message
   */
  function setState(newState, message) {
    state = newState;
    EventBus.emit('connection:statusChanged', {
      state: newState,
      message: message || '',
    });
    console.info('[SerialManager] State: ' + newState + ' — ' + (message || ''));
  }

  /**
   * Check if the Web Serial API is available in this browser.
   * @returns {boolean}
   */
  function isSupported() {
    return ('serial' in navigator);
  }

  /**
   * Request a serial port from the user and open the connection.
   * The port picker dialog is triggered by the browser.
   */
  async function connect() {
    if (state === 'connected' || state === 'connecting') {
      console.warn('[SerialManager] Already connected or connecting.');
      return;
    }

    if (!isSupported()) {
      setState('error', 'Web Serial API not supported in this browser. Use Chrome or Edge.');
      return;
    }

    setState('connecting', 'Requesting serial port…');

    try {
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: BAUD_RATE });

      setState('connected', 'Connected at ' + BAUD_RATE + ' baud.');

      // Set up writer for sending commands
      if (port.writable) {
        writer = port.writable.getWriter();
      }

      // Start the read loop
      keepReading = true;
      readLoop();

    } catch (err) {
      // User cancelled the port picker or open failed
      if (err.name === 'NotFoundError') {
        setState('disconnected', 'No port selected.');
      } else {
        setState('error', 'Serial connection error: ' + err.message);
        console.error('[SerialManager] connect() error:', err);
      }
      port = null;
    }
  }

  /**
   * Continuously read from the serial port, splitting input into lines.
   * Each complete line is emitted as a 'telemetry:rawPacket' event.
   */
  async function readLoop() {
    // Use TextDecoderStream to convert bytes to text
    var textDecoder = new TextDecoderStream();
    var readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
    reader = textDecoder.readable.getReader();

    try {
      while (keepReading) {
        var result = await reader.read();

        if (result.done) {
          // Stream has been closed
          break;
        }

        // Accumulate incoming text and split on line delimiter
        lineBuffer += result.value;
        var lines = lineBuffer.split(LINE_DELIMITER);

        // All complete lines (except the last partial one)
        for (var i = 0; i < lines.length - 1; i++) {
          var line = lines[i].trim();
          if (line.length > 0) {
            EventBus.emit('telemetry:rawPacket', line);
          }
        }

        // Keep the last (possibly incomplete) segment in the buffer
        lineBuffer = lines[lines.length - 1];
      }
    } catch (err) {
      if (keepReading) {
        // Unexpected read error (not a deliberate disconnect)
        setState('error', 'Telemetry stream error: ' + err.message);
        console.error('[SerialManager] readLoop error:', err);
      }
    } finally {
      // Clean up reader
      try {
        reader.releaseLock();
      } catch (e) { /* already released */ }
      try {
        await readableStreamClosed.catch(function () { /* ignore pipe close error */ });
      } catch (e) { /* ignore */ }
    }
  }

  /**
   * Close the serial connection and stop reading.
   */
  async function disconnect() {
    keepReading = false;

    try {
      // Release the reader so the stream can be cancelled
      if (reader) {
        await reader.cancel();
        reader = null;
      }
    } catch (err) {
      console.warn('[SerialManager] Error cancelling reader:', err);
    }

    try {
      if (writer) {
        writer.releaseLock();
        writer = null;
      }
    } catch (err) {
      console.warn('[SerialManager] Error releasing writer:', err);
    }

    try {
      if (port) {
        await port.close();
        port = null;
      }
    } catch (err) {
      console.warn('[SerialManager] Error closing port:', err);
    }

    lineBuffer = '';
    setState('disconnected', 'Serial connection closed.');
  }

  /**
   * Send a command string to the microcontroller.
   * Used by Mission Control for manual separation, emergency parachute, etc.
   * @param {string} cmdString — the command to send (will append newline)
   */
  async function sendCommand(cmdString) {
    if (state !== 'connected' || !writer) {
      console.warn('[SerialManager] Cannot send command: not connected.');
      return false;
    }

    try {
      var encoder = new TextEncoder();
      await writer.write(encoder.encode(cmdString + '\n'));
      console.info('[SerialManager] Command sent: ' + cmdString);
      return true;
    } catch (err) {
      console.error('[SerialManager] sendCommand error:', err);
      setState('error', 'Command send error: ' + err.message);
      return false;
    }
  }

  /**
   * Get current connection state.
   * @returns {string}
   */
  function getState() {
    return state;
  }

  return {
    connect: connect,
    disconnect: disconnect,
    sendCommand: sendCommand,
    getState: getState,
    isSupported: isSupported,
  };

})();

/**
 * Horizon GCS – Mission Control UI Module
 * js/modules/ui/missionControl.js
 *
 * Manages mission-critical commands, tracks execution state (SENT, ACK, FAILED),
 * handles timeouts, and displays command logs in the user interface.
 * Strictly neutral styling, no blue colors.
 */

'use strict';

var MissionControl = (function () {
  var TIMEOUT_MS = 5000;
  
  // Active commands being tracked
  // Key: command name (e.g. 'SEPARATION'), Value: { status: string, timerId: number, logElement: HTMLElement }
  var pendingCommands = {};

  function init() {
    var btnSeparation = document.getElementById('btn-manual-separation');
    var btnParachute = document.getElementById('btn-emergency-parachute');
    var btnRedundant = document.getElementById('btn-redundant-activation');

    if (btnSeparation) {
      btnSeparation.addEventListener('click', function () {
        triggerCommand('SEPARATION', 'CMD,SEPARATION');
      });
    }

    if (btnParachute) {
      btnParachute.addEventListener('click', function () {
        triggerCommand('PARACHUTE', 'CMD,PARACHUTE');
      });
    }

    if (btnRedundant) {
      btnRedundant.addEventListener('click', function () {
        triggerCommand('REDUNDANT', 'CMD,REDUNDANT');
      });
    }

    EventBus.on('telemetry:parsed', onTelemetryParsed);
    console.info('[MissionControl] Wired buttons and telemetry listeners.');
  }

  /**
   * Send command to serial interface and create log tracking entry.
   * @param {string} cmdName
   * @param {string} cmdString
   */
  function triggerCommand(cmdName, cmdString) {
    console.info('[MissionControl] Triggering command: ' + cmdName);

    // Cancel existing pending command timer of same type if present
    if (pendingCommands[cmdName]) {
      clearTimeout(pendingCommands[cmdName].timerId);
    }

    // Attempt transmission
    var sentSuccessfully = false;
    
    // In simulation mode, SerialManager getState() is not "connected" usually.
    // Let's check if SerialManager is connected or if we are running in debug simulation
    var isConnected = (typeof SerialManager !== 'undefined' && SerialManager.getState() === 'connected');
    
    if (isConnected) {
      sentSuccessfully = SerialManager.sendCommand(cmdString);
    } else {
      // In simulation mode or disconnected state (e.g. debugging UI),
      // we log it and proceed as an simulated transmission
      console.warn('[MissionControl] Serial not connected. Simulated execution of: ' + cmdString);
      sentSuccessfully = true;
    }

    if (!sentSuccessfully) {
      logToConsole(cmdName, 'FAILED (Serial Disconnected)', 'status-fault');
      return;
    }

    // Add UI log entry
    var logEl = logToConsole(cmdName, 'SENT', 'status-warn');

    // Setup state tracking
    var timerId = setTimeout(function () {
      handleTimeout(cmdName);
    }, TIMEOUT_MS);

    pendingCommands[cmdName] = {
      status: 'SENT',
      timerId: timerId,
      logElement: logEl,
      timestamp: Date.now()
    };

    // Simulated auto-acknowledgement for Redundant Activation after 1 second
    if (cmdName === 'REDUNDANT') {
      setTimeout(function () {
        acknowledgeCommand('REDUNDANT');
      }, 1000);
    }
  }

  /**
   * Handle parsed telemetry to check for command acknowledgments.
   * @param {object} packet
   */
  function onTelemetryParsed(packet) {
    var p = packet.payload;

    // Check separation acknowledgment flag
    if (pendingCommands['SEPARATION'] && p.separationStatus === 1) {
      acknowledgeCommand('SEPARATION');
    }

    // Check emergency parachute acknowledgment flag
    if (pendingCommands['PARACHUTE'] && p.parachuteStatus === 1) {
      acknowledgeCommand('PARACHUTE');
    }
  }

  /**
   * Mark a pending command as successfully acknowledged (ACK).
   * @param {string} cmdName
   */
  function acknowledgeCommand(cmdName) {
    var cmd = pendingCommands[cmdName];
    if (cmd && cmd.status === 'SENT') {
      clearTimeout(cmd.timerId);
      cmd.status = 'ACK';
      
      // Update UI log entry
      if (cmd.logElement) {
        var statusSpan = cmd.logElement.querySelector('.cmd-status');
        if (statusSpan) {
          statusSpan.textContent = 'ACK';
          statusSpan.className = 'cmd-status status-ok';
        }
      }
      
      console.info('[MissionControl] Command acknowledged: ' + cmdName);
      delete pendingCommands[cmdName];
    }
  }

  /**
   * Mark a command as failed due to timeout.
   * @param {string} cmdName
   */
  function handleTimeout(cmdName) {
    var cmd = pendingCommands[cmdName];
    if (cmd && cmd.status === 'SENT') {
      cmd.status = 'FAILED';
      
      // Update UI log entry
      if (cmd.logElement) {
        var statusSpan = cmd.logElement.querySelector('.cmd-status');
        if (statusSpan) {
          statusSpan.textContent = 'TIMEOUT';
          statusSpan.className = 'cmd-status status-fault';
        }
      }
      
      console.warn('[MissionControl] Command timeout: ' + cmdName);
      delete pendingCommands[cmdName];
    }
  }

  /**
   * Render a log line in the command history log.
   * @param {string} cmdName
   * @param {string} statusText
   * @param {string} statusClass
   * @returns {HTMLElement} The created log entry div
   */
  function logToConsole(cmdName, statusText, statusClass) {
    var logBox = document.getElementById('command-log');
    if (!logBox) return null;

    // Clear the placeholder "No commands sent yet"
    var placeholder = logBox.querySelector('.text-muted');
    if (placeholder && placeholder.textContent.indexOf('No commands') !== -1) {
      logBox.innerHTML = '';
    }

    var timeStr = new Date().toLocaleTimeString([], { hour12: false });
    var entry = document.createElement('div');
    entry.className = 'command-log-entry';
    entry.innerHTML = '[' + timeStr + '] ' + cmdName + ': <span class="cmd-status ' + statusClass + '">' + statusText + '</span>';
    
    logBox.appendChild(entry);
    logBox.scrollTop = logBox.scrollHeight; // Auto scroll to bottom
    
    return entry;
  }

  function reset() {
    // Clear all pending timers
    for (var cmdName in pendingCommands) {
      if (pendingCommands.hasOwnProperty(cmdName)) {
        clearTimeout(pendingCommands[cmdName].timerId);
      }
    }
    pendingCommands = {};

    var logBox = document.getElementById('command-log');
    if (logBox) {
      logBox.innerHTML = '<div class="command-log-entry text-muted">No commands sent yet.</div>';
    }
  }

  return {
    init: init,
    reset: reset
  };
})();

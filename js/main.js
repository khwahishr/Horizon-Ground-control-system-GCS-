/**
 * Horizon GCS – Main Application Entry Point
 * js/main.js
 *
 * Responsibilities:
 * - Gather DOM references for all dashboard elements.
 * - Initialize all core modules (EventBus, TelemetryParser, TelemetryStore, ErrorCode).
 * - Initialize connection layer (SerialManager).
 * - Wire telemetry data flow into UI panels and error code display.
 * - Set up global error-handling hooks (per rules.md §5).
 * - Provide simulation helper for testing without hardware.
 *
 * Module wiring order:
 *   1. EventBus         (pub/sub backbone)
 *   2. TelemetryParser   (subscribes to 'telemetry:rawPacket')
 *   3. TelemetryStore    (subscribes to 'telemetry:parsed')
 *   4. ErrorCode         (subscribes to 'telemetry:parsed')
 *   5. UI subscribers    (subscribe to 'telemetry:parsed', 'telemetry:errorCodeUpdated', 'connection:statusChanged')
 *   6. SerialManager     (emits 'telemetry:rawPacket', 'connection:statusChanged')
 *
 * Future modules that will subscribe to the EventBus:
 *   - js/modules/graphs/*.js       → subscribe to 'telemetry:parsed'
 *   - js/modules/map/gpsMap.js     → subscribe to 'telemetry:parsed'
 *   - js/modules/orientation/*.js  → subscribe to 'telemetry:parsed'
 *   - js/modules/ui/missionControl.js → uses SerialManager.sendCommand()
 *   - js/modules/data/logger.js    → subscribes to 'telemetry:parsed'
 */

'use strict';

/* ============================================================
   1. DOM REFERENCES
   Centralized object for all dashboard element references.
   ============================================================ */

var DOM = {
  // Top Bar
  topBar: document.getElementById('top-bar'),
  btnStart: document.getElementById('btn-start'),
  btnStop: document.getElementById('btn-stop'),
  btnExportCsv: document.getElementById('btn-export-csv'),
  exportGraphSelect: document.getElementById('export-graph-select'),
  btnSyncTime: document.getElementById('btn-sync-time'),
  btnResetPacket: document.getElementById('btn-reset-packet'),
  connectionStatusDot: document.getElementById('connection-status-dot'),
  connectionStatusText: document.getElementById('connection-status-text'),

  // Container Telemetry
  panelContainerTelemetry: document.getElementById('panel-container-telemetry'),
  containerStatusDot: document.getElementById('container-status-dot'),
  ctAltitude: document.getElementById('ct-altitude'),
  ctPressure: document.getElementById('ct-pressure'),
  ctTemperature: document.getElementById('ct-temperature'),
  ctDescentRate: document.getElementById('ct-descent-rate'),
  ctBattery: document.getElementById('ct-battery'),

  // Error Code
  errorCodeSection: document.getElementById('error-code-section'),
  errorDigits: [
    document.getElementById('err-digit-1'),
    document.getElementById('err-digit-2'),
    document.getElementById('err-digit-3'),
    document.getElementById('err-digit-4'),
  ],
  errorCodeBadge: document.getElementById('error-code-badge'),

  // Payload Telemetry
  panelPayloadTelemetry: document.getElementById('panel-payload-telemetry'),
  payloadStatusDot: document.getElementById('payload-status-dot'),
  ptGpsLat: document.getElementById('pt-gps-lat'),
  ptGpsLon: document.getElementById('pt-gps-lon'),
  ptTemperature: document.getElementById('pt-temperature'),
  ptAltitude: document.getElementById('pt-altitude'),
  ptSeparation: document.getElementById('pt-separation'),
  ptRoll: document.getElementById('pt-roll'),
  ptPitch: document.getElementById('pt-pitch'),
  ptYaw: document.getElementById('pt-yaw'),

  // Mission Control
  panelMissionControl: document.getElementById('panel-mission-control'),
  btnManualSeparation: document.getElementById('btn-manual-separation'),
  btnEmergencyParachute: document.getElementById('btn-emergency-parachute'),
  btnRedundantActivation: document.getElementById('btn-redundant-activation'),
  commandLog: document.getElementById('command-log'),

  // Simulator
  btnSimulator: document.getElementById('btn-simulator'),

  // Graphs
  panelGraphs: document.getElementById('panel-graphs'),
  chartAltitude: document.getElementById('chart-altitude'),
  chartPressure: document.getElementById('chart-pressure'),
  chartTemperature: document.getElementById('chart-temperature'),
  chartDescentRate: document.getElementById('chart-descent-rate'),
  chartBattery: document.getElementById('chart-battery'),

  // Map
  panelMap: document.getElementById('panel-map'),
  mapContainer: document.getElementById('map-container'),
  mapCoords: document.getElementById('map-coords'),

  // Orientation
  panelOrientation: document.getElementById('panel-orientation'),
  orientationContainer: document.getElementById('orientation-container'),
  canvasOrientation: document.getElementById('canvas-orientation'),
  orientationValues: document.getElementById('orientation-values'),

  // Video
  panelVideo: document.getElementById('panel-video'),
  videoStream: document.getElementById('video-stream'),
  videoCameraSelect: document.getElementById('video-camera-select'),
  btnVideoStart: document.getElementById('btn-video-start'),
  btnVideoStop: document.getElementById('btn-video-stop'),
  videoStatus: document.getElementById('video-status'),
};


/* ============================================================
   2. GLOBAL ERROR HANDLING (rules.md §5)
   Never silently swallow errors; surface them to console
   and optionally to in-app status area.
   ============================================================ */

window.onerror = function handleGlobalError(message, source, lineno, colno, error) {
  console.error('[Horizon GCS] Uncaught error:', {
    message: message,
    source: source,
    lineno: lineno,
    colno: colno,
    error: error,
  });
  return false;
};

window.addEventListener('unhandledrejection', function handleUnhandledRejection(event) {
  console.error('[Horizon GCS] Unhandled promise rejection:', event.reason);
});


/* ============================================================
   3. HELPER: FORMAT TELEMETRY VALUES FOR DISPLAY
   ============================================================ */

/**
 * Format a numeric value for display, returning '—' if null/undefined.
 * @param {number|null} value
 * @param {number} [decimals=1] — number of decimal places
 * @returns {string}
 */
function formatValue(value, decimals) {
  if (value === null || value === undefined) return '—';
  if (typeof decimals !== 'number') decimals = 1;
  return value.toFixed(decimals);
}


/* ============================================================
   4. UI UPDATE SUBSCRIBERS
   These functions subscribe to EventBus events and update
   the DOM elements when new telemetry data arrives.
   ============================================================ */

/**
 * Update Container Telemetry panel values.
 * Subscribes to: 'telemetry:parsed'
 */
function updateContainerPanel(packet) {
  var c = packet.container;
  DOM.ctAltitude.textContent = formatValue(c.altitude);
  DOM.ctPressure.textContent = formatValue(c.pressure);
  DOM.ctTemperature.textContent = formatValue(c.temperature);
  DOM.ctDescentRate.textContent = formatValue(c.descentRate);
  DOM.ctBattery.textContent = formatValue(c.batteryVoltage, 2);

  // Highlight descent rate in red if outside safe range (per rules.md §5.2)
  if (c.descentRate !== null && (c.descentRate < 8 || c.descentRate > 10)) {
    DOM.ctDescentRate.classList.add('status-fault');
  } else {
    DOM.ctDescentRate.classList.remove('status-fault');
  }
}

/**
 * Update Payload Telemetry panel values.
 * Subscribes to: 'telemetry:parsed'
 */
function updatePayloadPanel(packet) {
  var p = packet.payload;
  DOM.ptGpsLat.textContent = formatValue(p.gpsLat, 6);
  DOM.ptGpsLon.textContent = formatValue(p.gpsLon, 6);
  DOM.ptTemperature.textContent = formatValue(p.payloadTemp);
  DOM.ptAltitude.textContent = formatValue(p.payloadAlt);
  DOM.ptRoll.textContent = formatValue(p.roll);
  DOM.ptPitch.textContent = formatValue(p.pitch);
  DOM.ptYaw.textContent = formatValue(p.yaw);

  // Separation status: 1 = separated (OK), 0 = not separated
  if (p.separationStatus === 1) {
    DOM.ptSeparation.textContent = 'Separated';
    DOM.ptSeparation.className = 'telemetry-value status-ok';
  } else if (p.separationStatus === 0) {
    DOM.ptSeparation.textContent = 'Not Separated';
    DOM.ptSeparation.className = 'telemetry-value status-fault';
  } else {
    DOM.ptSeparation.textContent = '—';
    DOM.ptSeparation.className = 'telemetry-value';
  }

  // Update map coordinates display (even before Leaflet is initialized)
  if (p.gpsLat !== null && p.gpsLon !== null) {
    DOM.mapCoords.textContent = formatValue(p.gpsLat, 6) + ', ' + formatValue(p.gpsLon, 6);
  }

  // Update orientation values display
  DOM.orientationValues.textContent =
    'Roll: ' + formatValue(p.roll) + '°' +
    ' Pitch: ' + formatValue(p.pitch) + '°' +
    ' Yaw: ' + formatValue(p.yaw) + '°';
}

/**
 * Update the Error Code display (digits + severity badge).
 * Subscribes to: 'telemetry:errorCodeUpdated'
 */
function updateErrorCodeDisplay(errorState) {
  var digits = errorState.digits;
  var severity = errorState.severity;

  // Update each digit's text and styling
  for (var i = 0; i < 4; i++) {
    DOM.errorDigits[i].textContent = digits[i].toString();
    if (digits[i] === 1) {
      DOM.errorDigits[i].classList.add('error-digit--fault');
    } else {
      DOM.errorDigits[i].classList.remove('error-digit--fault');
    }
  }

  // Update the severity badge
  DOM.errorCodeBadge.classList.remove('error-code-status--warn', 'error-code-status--fault');
  if (severity === 'nominal') {
    DOM.errorCodeBadge.textContent = 'NOMINAL';
    // Default green styling from main.css
  } else if (severity === 'warning') {
    DOM.errorCodeBadge.textContent = 'WARNING';
    DOM.errorCodeBadge.classList.add('error-code-status--warn');
  } else if (severity === 'critical') {
    DOM.errorCodeBadge.textContent = 'CRITICAL';
    DOM.errorCodeBadge.classList.add('error-code-status--fault');
  }
}

/**
 * Update the top bar connection status dot and text.
 * Subscribes to: 'connection:statusChanged'
 */
function updateConnectionStatus(status) {
  DOM.connectionStatusText.textContent = status.message || status.state;

  // Update status dot color based on state
  DOM.connectionStatusDot.classList.remove('status-dot--ok', 'status-dot--warn', 'status-dot--fault');
  switch (status.state) {
    case 'connected':
      DOM.connectionStatusDot.classList.add('status-dot--ok');
      break;
    case 'connecting':
      DOM.connectionStatusDot.classList.add('status-dot--warn');
      break;
    case 'error':
      DOM.connectionStatusDot.classList.add('status-dot--fault');
      break;
    default:
      // 'disconnected' — default gray dot (no extra class)
      break;
  }

  // Toggle Start/Stop button enabled states
  var isConnected = (status.state === 'connected');
  DOM.btnStart.disabled = isConnected;
  DOM.btnStop.disabled = !isConnected;
}


/* ============================================================
   5. RESET TELEMETRY PANELS TO PLACEHOLDERS
   Used when Reset Packet is clicked or connection drops.
   ============================================================ */

function resetTelemetryUI() {
  // Container panel
  DOM.ctAltitude.textContent = '—';
  DOM.ctPressure.textContent = '—';
  DOM.ctTemperature.textContent = '—';
  DOM.ctDescentRate.textContent = '—';
  DOM.ctDescentRate.classList.remove('status-fault');
  DOM.ctBattery.textContent = '—';

  // Payload panel
  DOM.ptGpsLat.textContent = '—';
  DOM.ptGpsLon.textContent = '—';
  DOM.ptTemperature.textContent = '—';
  DOM.ptAltitude.textContent = '—';
  DOM.ptSeparation.textContent = '—';
  DOM.ptSeparation.className = 'telemetry-value';
  DOM.ptRoll.textContent = '—';
  DOM.ptPitch.textContent = '—';
  DOM.ptYaw.textContent = '—';

  // Map / Orientation header values
  DOM.mapCoords.textContent = '—, —';
  DOM.orientationValues.textContent = 'Roll: —° Pitch: —° Yaw: —°';

  // Error code back to nominal
  ErrorCode.reset();

  // Reset visualization modules
  if (typeof AltitudeGraph !== 'undefined') AltitudeGraph.reset();
  if (typeof PressureGraph !== 'undefined') PressureGraph.reset();
  if (typeof TemperatureGraph !== 'undefined') TemperatureGraph.reset();
  if (typeof DescentRateGraph !== 'undefined') DescentRateGraph.reset();
  if (typeof BatteryGraph !== 'undefined') BatteryGraph.reset();
  if (typeof GpsMap !== 'undefined') GpsMap.reset();
  if (typeof HorizonView !== 'undefined') HorizonView.reset();

  // Reset ui & video modules
  if (typeof MissionControl !== 'undefined') MissionControl.reset();
  if (typeof VideoStream !== 'undefined') VideoStream.stop();
  if (typeof Logger !== 'undefined') Logger.resetLog();
}


/* ============================================================
   6. MODULE INITIALIZATION
   ============================================================ */

/**
 * Initialize Top Bar controls.
 * Wires Start/Stop to SerialManager and data export/reset buttons.
 */
/** @type {boolean} Tracks whether simulation mode is currently active */
var _simulationActive = false;

function initTopBar() {
  // ── Start button: serial connection only ──
  DOM.btnStart.addEventListener('click', function onStart() {
    console.info('[TopBar] Start Telemetry clicked.');
    SerialManager.connect();
  });

  // ── Stop button: stops whatever is active (serial or simulation) ──
  DOM.btnStop.addEventListener('click', function onStop() {
    console.info('[TopBar] Stop Telemetry clicked.');
    if (_simulationActive) {
      _stopSimulator();
    } else {
      SerialManager.disconnect();
    }
  });

  // ── Simulator toggle button ──
  DOM.btnSimulator.addEventListener('click', function onSimulator() {
    if (_simulationActive) {
      _stopSimulator();
    } else {
      _startSimulator();
    }
  });

  DOM.btnExportCsv.addEventListener('click', function onExportCsv() {
    console.info('[TopBar] Export CSV clicked.');
    if (typeof CsvExport !== 'undefined' && typeof Logger !== 'undefined') {
      CsvExport.exportTelemetryLog(Logger.getLog());
    }
  });

  DOM.exportGraphSelect.addEventListener('change', function onExportGraphSelect() {
    var value = DOM.exportGraphSelect.value;
    if (!value) return;
    console.info('[TopBar] Export Graph selected:', value);
    if (typeof GraphExport !== 'undefined') {
      GraphExport.exportGraphByKey(value);
    }
    DOM.exportGraphSelect.value = '';
  });

  DOM.btnSyncTime.addEventListener('click', function onSyncTime() {
    console.info('[TopBar] Sync PC Time clicked. Base time set to:', new Date().toISOString());
    window.__horizonMissionTimeBase = Date.now();
  });

  DOM.btnResetPacket.addEventListener('click', function onResetPacket() {
    console.info('[TopBar] Reset Packet clicked.');
    TelemetryStore.clear();
    resetTelemetryUI();
  });

  console.info('[Horizon GCS] Top Bar initialized.');
}

/**
 * Start the telemetry simulator and update UI to reflect active state.
 */
function _startSimulator() {
  // Stop serial if currently connected
  if (SerialManager.getState() === 'connected') {
    SerialManager.disconnect();
  }
  _simulationActive = true;
  HorizonDebug.startSimulation(1000);
  DOM.btnSimulator.classList.add('active');
  DOM.btnSimulator.textContent = '■ Stop Sim';
  console.info('[TopBar] Simulator activated.');
}

/**
 * Stop the telemetry simulator and reset UI.
 */
function _stopSimulator() {
  _simulationActive = false;
  HorizonDebug.stopSimulation();
  DOM.btnSimulator.classList.remove('active');
  DOM.btnSimulator.textContent = '⟳ Simulator';
  console.info('[TopBar] Simulator deactivated.');
}

/**
 * Initialize the telemetry pipeline:
 * Core modules → EventBus subscribers → UI wiring.
 */
function initTelemetryPipeline() {
  // Initialize core modules (they self-subscribe to EventBus)
  TelemetryParser.init();
  TelemetryStore.init();
  ErrorCode.init();
  if (typeof Logger !== 'undefined') Logger.init();

  // Subscribe UI update functions to EventBus
  EventBus.on('telemetry:parsed', updateContainerPanel);
  EventBus.on('telemetry:parsed', updatePayloadPanel);
  EventBus.on('telemetry:errorCodeUpdated', updateErrorCodeDisplay);
  EventBus.on('connection:statusChanged', updateConnectionStatus);

  console.info('[Horizon GCS] Telemetry pipeline initialized.');
}

/**
 * Initialize Mission Control panel.
 * Future module: js/modules/ui/missionControl.js
 */
function initMissionControl() {
  if (typeof MissionControl !== 'undefined') {
    MissionControl.init();
  } else {
    console.warn('[Horizon GCS] MissionControl module not found.');
  }
}

/**
 * Initialize Graphs section.
 * Future modules: js/modules/graphs/*.js (Phase 4)
 */
function initGraphs() {
  if (typeof Chart !== 'undefined') {
    console.info('[Horizon GCS] Chart.js library loaded (v' + Chart.version + '). Initializing graphs.');
    if (typeof AltitudeGraph !== 'undefined') AltitudeGraph.init();
    if (typeof PressureGraph !== 'undefined') PressureGraph.init();
    if (typeof TemperatureGraph !== 'undefined') TemperatureGraph.init();
    if (typeof DescentRateGraph !== 'undefined') DescentRateGraph.init();
    if (typeof BatteryGraph !== 'undefined') BatteryGraph.init();
  } else {
    console.warn('[Horizon GCS] Chart.js not loaded. Graphs will not render.');
  }
}

/**
 * Initialize GPS Map.
 * Future module: js/modules/map/gpsMap.js (Phase 4)
 */
function initMap() {
  if (typeof L !== 'undefined') {
    console.info('[Horizon GCS] Leaflet.js library loaded (v' + L.version + '). Initializing GPS Map.');
    if (typeof GpsMap !== 'undefined') GpsMap.init();
  } else {
    console.warn('[Horizon GCS] Leaflet.js not loaded. GPS map will not render.');
  }
}

/**
 * Initialize Orientation visualization.
 * Future module: js/modules/orientation/horizonView.js (Phase 4)
 */
function initOrientation() {
  console.info('[Horizon GCS] Initializing orientation visualization.');
  if (typeof HorizonView !== 'undefined') HorizonView.init();
}

/**
 * Initialize Video streaming panel.
 * Future module: js/modules/video/videoStream.js (Phase 5)
 */
function initVideo() {
  if (typeof VideoStream !== 'undefined') {
    VideoStream.init();
  } else {
    console.warn('[Horizon GCS] VideoStream module not found.');
  }
}


/* ============================================================
   7. TELEMETRY SIMULATION (Debug Helper)
   Generates realistic CanSat telemetry packets for testing
   the full pipeline without a serial device.
   Simulates: launch → ascent → apogee → parachute descent → landing.
   Activated via console:
     HorizonDebug.startSimulation()
     HorizonDebug.stopSimulation()
   ============================================================ */

var HorizonDebug = (function () {
  var timer = null;
  var packetIndex = 0;

  // Launch site (New Delhi area)
  var baseLat = 28.6139;
  var baseLon = 77.2090;

  // Mission parameters
  var ascentTime  = 25;     // seconds to apogee
  var maxAltitude = 720;    // apogee altitude (m AGL)
  var descentRateConst = 8.5; // steady descent rate (m/s)
  var groundTemp  = 28;     // ground temperature (°C)

  // Wind drift (toward NE at ~6 m/s)
  var windDirRad = 50 * Math.PI / 180;
  var windDriftLon = 6 * Math.sin(windDirRad) * 0.000008;
  var windDriftLat = 6 * Math.cos(windDirRad) * 0.000008;

  function generatePacket() {
    packetIndex++;
    var t = packetIndex;

    // ---- FLIGHT PROFILE ----
    var altitude, descentRate;

    if (t <= ascentTime) {
      // Ascent: smooth sine-shaped climb, fast at first then tapering
      var progress = t / ascentTime;
      altitude = maxAltitude * Math.sin(progress * Math.PI / 2);
      // Derivative of sin gives cosine; peak climb rate at liftoff, zero at apogee
      var peakClimb = maxAltitude * Math.PI / (2 * ascentTime); // ~45 m/s
      descentRate = -(peakClimb * Math.cos(progress * Math.PI / 2));
    } else if (t <= ascentTime + 5) {
      // Apogee / parachute deployment
      var apogeeElapsed = t - ascentTime;
      altitude = maxAltitude - apogeeElapsed * 2;
      descentRate = 2 + apogeeElapsed * 0.5;
    } else {
      // Parachute descent: steady ~8.5 m/s to ground
      var descentElapsed = t - ascentTime - 5;
      altitude = Math.max(0, maxAltitude - 10 - descentElapsed * descentRateConst);
      descentRate = descentRateConst + (Math.random() - 0.5) * 0.6;
    }

    // Small altitude noise (sensor jitter)
    altitude = Math.max(0, altitude + (Math.random() - 0.5) * 0.8);

    // ---- DERIVED CONTAINER TELEMETRY ----
    // Pressure (standard atmosphere: ~12 hPa per 100m)
    var pressure = 1013.25 - altitude * 0.12;
    pressure += (Math.random() - 0.5) * 0.3;

    // Temperature (lapse rate -6.5°C/km, plus noise)
    var temperature = groundTemp - altitude * 0.0065;
    temperature += (Math.random() - 0.5) * 0.4;

    // Battery: slowly decays, drops faster under ascent load
    var batteryLoad = (t <= ascentTime) ? 1.4 : 0.8;
    var battery = Math.max(3.3, 4.2 - t * 0.003 * batteryLoad);
    battery += (Math.random() - 0.5) * 0.02;

    // ---- GPS TRAJECTORY ----
    // During ascent: less drift. During descent: full wind drift
    var driftScale = (t <= ascentTime) ? (t / ascentTime) * 0.3 : 0.3 + (t - ascentTime) * 0.035;
    var gpsLat = baseLat + windDriftLat * driftScale * t + (Math.random() - 0.5) * 0.00003;
    var gpsLon = baseLon + windDriftLon * driftScale * t + (Math.random() - 0.5) * 0.00003;
    var gpsAlt = altitude + (Math.random() - 0.5) * 1.5;

    // ---- PAYLOAD TELEMETRY ----
    var payloadTemp = temperature + 1.5 + (Math.random() - 0.5) * 0.6;
    var payloadAlt = altitude + (Math.random() - 0.5) * 1.0;

    // Separation occurs early in ascent (t ~ 8s)
    var separated = (t > 8) ? 1 : 0;
    // Parachute deploys near apogee
    var parachuteDeployed = (t > ascentTime + 2) ? 1 : 0;

    // ---- ORIENTATION ----
    // Under parachute: slow oscillation + steady rotation
    var roll  = 3.0 * Math.sin(t * 0.15) + 2.0 * Math.sin(t * 0.07) + (Math.random() - 0.5) * 1.5;
    var pitch = 2.5 * Math.cos(t * 0.12) + 1.5 * Math.sin(t * 0.05) + (Math.random() - 0.5) * 1.5;
    var yaw   = (t * 0.8 + 15.0 * Math.sin(t * 0.03)) % 360;

    // ---- BUILD CSV LINE ----
    var line = [
      'TEAM01',                         // TEAM_ID
      t.toFixed(1),                    // MISSION_TIME
      packetIndex,                      // PACKET_COUNT
      'TLM',                           // PACKET_TYPE
      altitude.toFixed(2),             // ALTITUDE
      pressure.toFixed(2),             // PRESSURE
      temperature.toFixed(2),          // TEMPERATURE
      descentRate.toFixed(2),          // DESCENT_RATE
      battery.toFixed(2),             // BATTERY_VOLTAGE
      gpsLat.toFixed(6),              // GPS_LAT
      gpsLon.toFixed(6),              // GPS_LON
      gpsAlt.toFixed(2),             // GPS_ALT
      payloadTemp.toFixed(2),         // PAYLOAD_TEMP
      payloadAlt.toFixed(2),          // PAYLOAD_ALT
      separated,                       // SEPARATION_STATUS
      parachuteDeployed,               // PARACHUTE_STATUS
      roll.toFixed(2),                // ROLL
      pitch.toFixed(2),               // PITCH
      yaw.toFixed(2),                 // YAW
    ].join(',');

    return line;
  }

  function startSimulation(intervalMs) {
    if (timer !== null) {
      console.warn('[HorizonDebug] Simulation already running.');
      return;
    }
    intervalMs = intervalMs || 1000;
    packetIndex = 0;

    EventBus.emit('connection:statusChanged', {
      state: 'connected',
      message: 'Simulation — CanSat flight',
    });

    timer = setInterval(function () {
      var line = generatePacket();
      EventBus.emit('telemetry:rawPacket', line);
    }, intervalMs);

    console.info('[HorizonDebug] Simulation started. Interval: ' + intervalMs + 'ms. Type HorizonDebug.stopSimulation() to stop.');
  }

  function stopSimulation() {
    if (timer === null) {
      console.warn('[HorizonDebug] No simulation running.');
      return;
    }
    clearInterval(timer);
    timer = null;
    packetIndex = 0;

    EventBus.emit('connection:statusChanged', {
      state: 'disconnected',
      message: 'Simulation stopped.',
    });

    console.info('[HorizonDebug] Simulation stopped.');
  }

  function isRunning() {
    return timer !== null;
  }

  return {
    startSimulation: startSimulation,
    stopSimulation: stopSimulation,
    isRunning: isRunning,
  };
})();


/* ============================================================
   8. APPLICATION BOOTSTRAP
   ============================================================ */

document.addEventListener('DOMContentLoaded', function onDOMReady() {
  console.info('[Horizon GCS] Application starting...');

  try {
    initTopBar();
    initTelemetryPipeline();
    initMissionControl();
    initGraphs();
    initMap();
    initOrientation();
    initVideo();
  } catch (error) {
    console.error('[Horizon GCS] Initialization failed:', error);
  }

  console.info('[Horizon GCS] All modules initialized. Dashboard ready.');
  console.info('[Horizon GCS] To test without hardware: HorizonDebug.startSimulation()');

  // Auto-start simulation if ?simulate=true is in the URL (for testing)
  if (window.location.search.indexOf('simulate=true') !== -1) {
    console.info('[Horizon GCS] Auto-starting simulation (URL parameter detected).');
    _startSimulator();
  }
});

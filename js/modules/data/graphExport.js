/**
 * Horizon GCS – Graph Export Module
 * js/modules/data/graphExport.js
 *
 * Facilitates exporting Chart.js graphs as PNG images.
 * Supports individual graph export and bulk export of all graphs.
 */

'use strict';

var GraphExport = (function () {

  var GRAPH_MODULES = {
    'altitude':      { module: 'AltitudeGraph',      label: 'Altitude' },
    'pressure':      { module: 'PressureGraph',      label: 'Pressure' },
    'temperature':   { module: 'TemperatureGraph',   label: 'Temperature' },
    'descent-rate':  { module: 'DescentRateGraph',   label: 'Descent Rate' },
    'battery':       { module: 'BatteryGraph',       label: 'Battery Voltage' }
  };

  function getChartInstance(graphKey) {
    var info = GRAPH_MODULES[graphKey];
    if (!info) return null;
    var mod = window[info.module];
    if (!mod || typeof mod.getChart !== 'function') return null;
    return mod.getChart();
  }

  function exportSingleGraph(graphKey) {
    var info = GRAPH_MODULES[graphKey];
    if (!info) {
      notifyUI('Export failed: Unknown graph', true);
      return;
    }

    var chartInstance = getChartInstance(graphKey);
    if (!chartInstance) {
      notifyUI('Export failed: ' + info.label + ' chart not initialized', true);
      return;
    }

    try {
      var canvas = chartInstance.canvas;
      var originalBg = canvas.style.backgroundColor;
      canvas.style.backgroundColor = '#16233C';

      var imageBase64 = chartInstance.toBase64Image('image/png', 1);

      canvas.style.backgroundColor = originalBg;

      var filename = 'HorizonGCS_' + graphKey + '_chart_' + getFormattedTimestamp() + '.png';

      var link = document.createElement('a');
      link.href = imageBase64;
      link.setAttribute('download', filename);
      link.style.position = 'absolute';
      link.style.left = '-9999px';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      notifyUI('Exported: ' + filename, false);
      console.info('[GraphExport] ' + info.label + ' graph exported as PNG.');
    } catch (err) {
      console.error('[GraphExport] Image export failed:', err);
      notifyUI('Graph Export failed', true);
    }
  }

  function exportAllGraphs() {
    var exported = 0;
    for (var key in GRAPH_MODULES) {
      if (GRAPH_MODULES.hasOwnProperty(key)) {
        var chartInstance = getChartInstance(key);
        if (!chartInstance) continue;

        try {
          var canvas = chartInstance.canvas;
          var originalBg = canvas.style.backgroundColor;
          canvas.style.backgroundColor = '#16233C';

          var imageBase64 = chartInstance.toBase64Image('image/png', 1);

          canvas.style.backgroundColor = originalBg;

          var filename = 'HorizonGCS_' + key + '_chart_' + getFormattedTimestamp() + '.png';

          var link = document.createElement('a');
          link.href = imageBase64;
          link.setAttribute('download', filename);
          link.style.position = 'absolute';
          link.style.left = '-9999px';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          exported++;
        } catch (err) {
          console.error('[GraphExport] Failed to export ' + key + ':', err);
        }
      }
    }
    notifyUI('Exported ' + exported + ' graph(s)', false);
    console.info('[GraphExport] Exported ' + exported + ' graph(s).');
  }

  function exportGraphByKey(graphKey) {
    if (graphKey === 'all') {
      exportAllGraphs();
    } else if (GRAPH_MODULES[graphKey]) {
      exportSingleGraph(graphKey);
    } else {
      notifyUI('Export failed: Unknown graph', true);
    }
  }

  function getFormattedTimestamp() {
    var now = new Date();
    var pad = function (num) {
      return (num < 10 ? '0' : '') + num;
    };
    return now.getFullYear() +
      pad(now.getMonth() + 1) +
      pad(now.getDate()) + '_' +
      pad(now.getHours()) +
      pad(now.getMinutes()) +
      pad(now.getSeconds());
  }

  function notifyUI(msg, isError) {
    var statusText = document.getElementById('connection-status-text');
    var statusDot = document.getElementById('connection-status-dot');

    if (!statusText || !statusDot) return;

    var originalText = statusText.textContent;
    var originalClass = statusDot.className;

    statusText.textContent = msg;
    statusDot.className = 'status-dot ' + (isError ? 'status-dot--fault' : 'status-dot--ok');

    setTimeout(function () {
      statusText.textContent = originalText;
      statusDot.className = originalClass;
    }, 3000);
  }

  return {
    exportAltitudeGraph: function () { exportSingleGraph('altitude'); },
    exportAltitudeData: function () { /* kept for backwards compat */ },
    exportGraphByKey: exportGraphByKey
  };
})();

/**
 * Horizon GCS – CSV Export Module
 * js/modules/data/csvExport.js
 *
 * Converts in-memory telemetry records to standard tabular CSV strings
 * and triggers a native browser download using Blob.
 * Strictly neutral styling, no blue colors.
 */

'use strict';

var CsvExport = (function () {

  /**
   * Export an array of flat telemetry records to a CSV file.
   * @param {object[]} logArray - Array of telemetry records from logger.getLog()
   */
  function exportTelemetryLog(logArray) {
    if (!logArray || logArray.length === 0) {
      console.warn('[CsvExport] Attempted to export empty log.');
      notifyUI('Export failed: No logged telemetry data', true);
      return;
    }

    try {
      // 1. Extract headers (fields of first object)
      var headers = Object.keys(logArray[0]);
      var csvRows = [];
      
      // Add header row
      csvRows.push(headers.join(','));

      // 2. Add data rows
      for (var i = 0; i < logArray.length; i++) {
        var record = logArray[i];
        var rowValues = [];
        for (var j = 0; j < headers.length; j++) {
          var val = record[headers[j]];
          
          // Escape quotes and commas if any string contains them
          if (typeof val === 'string' && (val.indexOf(',') !== -1 || val.indexOf('"') !== -1)) {
            val = '"' + val.replace(/"/g, '""') + '"';
          }
          rowValues.push(val);
        }
        csvRows.push(rowValues.join(','));
      }

      var csvString = csvRows.join('\n');

      // 3. Create Blob and trigger native browser download
      var blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      
      var timestamp = getFormattedTimestamp();
      var filename = 'HorizonGCS_telemetry_' + timestamp + '.csv';

      var link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      
      link.click();
      
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      notifyUI('CSV Exported: ' + filename, false);
      console.info('[CsvExport] Log successfully exported containing ' + logArray.length + ' rows.');
    } catch (err) {
      console.error('[CsvExport] Export failed:', err);
      notifyUI('CSV Export error occurred', true);
    }
  }

  /**
   * Format current date/time to YYYYMMDD_HHMMSS
   * @returns {string}
   */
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

  /**
   * Briefly flashes a message in the top bar connection status area.
   * @param {string} msg
   * @param {boolean} isError
   */
  function notifyUI(msg, isError) {
    var statusText = document.getElementById('connection-status-text');
    var statusDot = document.getElementById('connection-status-dot');
    
    if (!statusText || !statusDot) return;

    var originalText = statusText.textContent;
    var originalClass = statusDot.className;

    statusText.textContent = msg;
    statusDot.className = 'status-dot ' + (isError ? 'status-dot--fault' : 'status-dot--ok');

    // Restore original connection status after 3 seconds
    setTimeout(function () {
      statusText.textContent = originalText;
      statusDot.className = originalClass;
    }, 3000);
  }

  return {
    exportTelemetryLog: exportTelemetryLog
  };
})();

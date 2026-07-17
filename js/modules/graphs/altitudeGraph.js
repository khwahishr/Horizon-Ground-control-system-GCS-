/**
 * Horizon GCS – Altitude Graph Module
 * js/modules/graphs/altitudeGraph.js
 *
 * Visualizes Altitude over time using Chart.js.
 * Strictly neutral styling, no blue shades.
 */

'use strict';

var AltitudeGraph = (function () {
  var chart = null;
  var MAX_POINTS = 300;

  function init() {
    var ctx = document.getElementById('chart-altitude');
    if (!ctx) {
      console.warn('[AltitudeGraph] Canvas element not found.');
      return;
    }

    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Altitude',
          data: [],
          borderColor: '#64B5F6',
          borderWidth: 1.5,
          pointRadius: 0,
          pointHoverRadius: 3,
          fill: false,
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            display: false,
            grid: { display: false }
          },
          y: {
            grid: { color: '#253A54' },
            ticks: {
              color: '#A8B5C8',
              font: { family: 'Roboto, sans-serif', size: 10 }
            }
          }
        }
      }
    });

    // Subscribe to parsed telemetry
    EventBus.on('telemetry:parsed', onTelemetryParsed);
    console.info('[AltitudeGraph] Initialized successfully.');
  }

  function onTelemetryParsed(packet) {
    if (!chart) return;

    var val = packet.container.altitude;
    if (val === null || val === undefined) return;

    var timeLabel = packet.missionTime !== null ? packet.missionTime + 's' : '';

    chart.data.labels.push(timeLabel);
    chart.data.datasets[0].data.push(val);

    if (chart.data.labels.length > MAX_POINTS) {
      chart.data.labels.shift();
      chart.data.datasets[0].data.shift();
    }

    chart.update('none'); // Update smoothly without full animation transitions for performance
  }

  function reset() {
    if (chart) {
      chart.data.labels = [];
      chart.data.datasets[0].data = [];
      chart.update();
    }
  }

  return {
    init: init,
    reset: reset,
    getChart: function () { return chart; }
  };
})();

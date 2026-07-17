/**
 * Horizon GCS – Descent Rate Graph Module
 * js/modules/graphs/descentRateGraph.js
 *
 * Visualizes Descent Rate over time using Chart.js.
 * Strictly neutral styling, no blue shades.
 */

'use strict';

var DescentRateGraph = (function () {
  var chart = null;
  var MAX_POINTS = 300;

  function init() {
    var ctx = document.getElementById('chart-descent-rate');
    if (!ctx) {
      console.warn('[DescentRateGraph] Canvas element not found.');
      return;
    }

    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Descent Rate',
          data: [],
          borderColor: '#FFD54F',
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

    EventBus.on('telemetry:parsed', onTelemetryParsed);
    console.info('[DescentRateGraph] Initialized successfully.');
  }

  function onTelemetryParsed(packet) {
    if (!chart) return;

    var val = packet.container.descentRate;
    if (val === null || val === undefined) return;

    var timeLabel = packet.missionTime !== null ? packet.missionTime + 's' : '';

    chart.data.labels.push(timeLabel);
    chart.data.datasets[0].data.push(val);

    // In descentRateGraph, let's color the line or segments if out of range, or color points?
    // Actually, design.md rules say: "use red/green/yellow only where they convey meaning (e.g., thresholds)".
    // So we can dynamically highlight the border color of the dataset if the latest value is out of range!
    if (val < 8 || val > 10) {
      chart.data.datasets[0].borderColor = '#EF5350'; // Red for warning
    } else {
      chart.data.datasets[0].borderColor = '#FFD54F'; // Normal amber
    }

    if (chart.data.labels.length > MAX_POINTS) {
      chart.data.labels.shift();
      chart.data.datasets[0].data.shift();
    }

    chart.update('none');
  }

  function reset() {
    if (chart) {
      chart.data.labels = [];
      chart.data.datasets[0].data = [];
      chart.data.datasets[0].borderColor = '#FFD54F';
      chart.update();
    }
  }

  return {
    init: init,
    reset: reset,
    getChart: function () { return chart; }
  };
})();

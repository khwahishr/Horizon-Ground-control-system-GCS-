/**
 * Horizon GCS – Temperature Graph Module
 * js/modules/graphs/temperatureGraph.js
 *
 * Visualizes Temperature over time using Chart.js.
 * Strictly neutral styling, no blue shades.
 */

'use strict';

var TemperatureGraph = (function () {
  var chart = null;
  var MAX_POINTS = 300;

  function init() {
    var ctx = document.getElementById('chart-temperature');
    if (!ctx) {
      console.warn('[TemperatureGraph] Canvas element not found.');
      return;
    }

    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Temperature',
          data: [],
          borderColor: '#FF8A65',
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
    console.info('[TemperatureGraph] Initialized successfully.');
  }

  function onTelemetryParsed(packet) {
    if (!chart) return;

    var val = packet.container.temperature;
    if (val === null || val === undefined) return;

    var timeLabel = packet.missionTime !== null ? packet.missionTime + 's' : '';

    chart.data.labels.push(timeLabel);
    chart.data.datasets[0].data.push(val);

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
      chart.update();
    }
  }

  return {
    init: init,
    reset: reset,
    getChart: function () { return chart; }
  };
})();

/**
 * Horizon GCS – Battery Voltage Graph Module
 * js/modules/graphs/batteryGraph.js
 *
 * Visualizes Battery Voltage over time using Chart.js.
 * Strictly neutral styling, no blue shades.
 */

'use strict';

var BatteryGraph = (function () {
  var chart = null;
  var MAX_POINTS = 300;

  function init() {
    var ctx = document.getElementById('chart-battery');
    if (!ctx) {
      console.warn('[BatteryGraph] Canvas element not found.');
      return;
    }

    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Battery Voltage',
          data: [],
          borderColor: '#CE93D8',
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
    console.info('[BatteryGraph] Initialized successfully.');
  }

  function onTelemetryParsed(packet) {
    if (!chart) return;

    var val = packet.container.batteryVoltage;
    if (val === null || val === undefined) return;

    var timeLabel = packet.missionTime !== null ? packet.missionTime + 's' : '';

    chart.data.labels.push(timeLabel);
    chart.data.datasets[0].data.push(val);

    // If battery is low (e.g. < 3.5V), turn line red
    if (val < 3.5) {
      chart.data.datasets[0].borderColor = '#EF5350';
    } else {
      chart.data.datasets[0].borderColor = '#CE93D8';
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
      chart.data.datasets[0].borderColor = '#CE93D8';
      chart.update();
    }
  }

  return {
    init: init,
    reset: reset,
    getChart: function () { return chart; }
  };
})();

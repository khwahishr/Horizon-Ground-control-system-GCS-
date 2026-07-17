/**
 * Horizon GCS – GPS Tracking Map Module
 * js/modules/map/gpsMap.js
 *
 * Renders the payload's real-time GPS position and trajectory path
 * using Leaflet.js and OpenStreetMap.
 * Strict neutral styling, no blue accents.
 */

'use strict';

var GpsMap = (function () {
  var map = null;
  var marker = null;
  var pathPolyline = null;
  var pathCoords = [];

  // Delhi coordinates as a default fall back before receiving data
  var DEFAULT_LAT = 28.6139;
  var DEFAULT_LON = 77.2090;

  // Custom SVG marker - clean red dot, no blue
  var customIcon = L.divIcon({
    className: 'gps-custom-dot-marker',
    html: '<div style="width: 14px; height: 14px; background-color: #D32F2F; border: 2px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.4);"></div>',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  function init() {
    var container = document.getElementById('map-container');
    if (!container) {
      console.warn('[GpsMap] Map container element not found.');
      return;
    }

    // Ensure Leaflet is loaded
    if (typeof L === 'undefined') {
      console.error('[GpsMap] Leaflet.js library is not available.');
      return;
    }

    try {
      // Create map instance
      map = L.map('map-container', {
        zoomControl: true,
        attributionControl: false
      }).setView([DEFAULT_LAT, DEFAULT_LON], 15);

      // Add OpenStreetMap tile layer (light/neutral theme fits our styling best)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(map);

      // Create empty polyline for path history
      pathPolyline = L.polyline([], {
        color: '#444444', // Dark gray/black line
        weight: 3,
        opacity: 0.8
      }).addTo(map);

      EventBus.on('telemetry:parsed', onTelemetryParsed);
      console.info('[GpsMap] Map initialized successfully.');
    } catch (e) {
      console.error('[GpsMap] Initialization failed:', e);
    }
  }

  function onTelemetryParsed(packet) {
    if (!map) return;

    var lat = packet.payload.gpsLat;
    var lon = packet.payload.gpsLon;

    // Verify valid coordinates (per rules.md §5.2)
    if (lat === null || lon === null || isNaN(lat) || isNaN(lon) || lat === 0 || lon === 0) {
      // Invalid GPS data - keep last known or do nothing
      return;
    }

    var latlng = [lat, lon];
    pathCoords.push(latlng);
    pathPolyline.setLatLngs(pathCoords);

    if (!marker) {
      // Create marker at new position
      marker = L.marker(latlng, { icon: customIcon }).addTo(map);
      map.panTo(latlng);
    } else {
      // Move marker smoothly
      marker.setLatLng(latlng);
    }

    // Auto center map on current position if it's the first few packets,
    // or let it follow the trajectory
    if (pathCoords.length === 1 || pathCoords.length % 5 === 0) {
      map.panTo(latlng);
    }
  }

  function reset() {
    pathCoords = [];
    if (pathPolyline) {
      pathPolyline.setLatLngs([]);
    }
    if (marker && map) {
      map.removeLayer(marker);
      marker = null;
    }
    if (map) {
      map.setView([DEFAULT_LAT, DEFAULT_LON], 15);
    }
  }

  return {
    init: init,
    reset: reset
  };
})();

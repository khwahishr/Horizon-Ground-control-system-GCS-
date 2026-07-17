/**
 * Horizon GCS – Video Stream Module
 * js/modules/video/videoStream.js
 *
 * Coordinates live camera feeds via browser MediaDevices APIs, handles 
 * source selection dropdown, starts/stops streams, and manages access errors.
 * Strictly neutral styling, no blue colors.
 */

'use strict';

var VideoStream = (function () {
  /** @type {MediaStream|null} */
  var activeStream = null;

  function init() {
    var btnStart = document.getElementById('btn-video-start');
    var btnStop = document.getElementById('btn-video-stop');
    var cameraSelect = document.getElementById('video-camera-select');
    var statusText = document.getElementById('video-status');

    if (!btnStart || !btnStop || !cameraSelect || !statusText) {
      console.warn('[VideoStream] Video UI elements not found.');
      return;
    }

    // Check MediaDevices support (rules.md §5.1)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      updateStatus('MediaDevices API not supported', 'status-fault');
      btnStart.disabled = true;
      cameraSelect.disabled = true;
      return;
    }

    // Populate camera select dropdown
    enumerateCameras();

    // Event listeners
    btnStart.addEventListener('click', startStream);
    btnStop.addEventListener('click', stopStream);

    console.info('[VideoStream] MediaDevices check passed and listeners bound.');
  }

  /**
   * Enumerate available video inputs and populate dropdown options.
   */
  async function enumerateCameras() {
    var cameraSelect = document.getElementById('video-camera-select');
    if (!cameraSelect) return;

    try {
      // Prompt permissions implicitly or retrieve listed labels if permission was already granted
      var devices = await navigator.mediaDevices.enumerateDevices();
      var videoDevices = devices.filter(function (device) {
        return device.kind === 'videoinput';
      });

      // Clear existing options except default placeholder
      cameraSelect.innerHTML = '<option value="">Select Camera</option>';

      if (videoDevices.length === 0) {
        updateStatus('No cameras detected', 'status-warn');
        return;
      }

      for (var i = 0; i < videoDevices.length; i++) {
        var option = document.createElement('option');
        option.value = videoDevices[i].deviceId;
        option.textContent = videoDevices[i].label || 'Camera ' + (i + 1);
        cameraSelect.appendChild(option);
      }
    } catch (err) {
      console.error('[VideoStream] Device enumeration failed:', err);
    }
  }

  /**
   * Acquire camera feed from getUserMedia and output to <video> tag.
   */
  async function startStream() {
    var btnStart = document.getElementById('btn-video-start');
    var btnStop = document.getElementById('btn-video-stop');
    var cameraSelect = document.getElementById('video-camera-select');
    var videoTag = document.getElementById('video-stream');

    if (!videoTag) return;

    var selectedDeviceId = cameraSelect ? cameraSelect.value : '';

    var constraints = {
      audio: false,
      video: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true
    };

    updateStatus('Acquiring camera feed…', 'status-warn');

    try {
      // Request media stream
      activeStream = await navigator.mediaDevices.getUserMedia(constraints);
      videoTag.srcObject = activeStream;
      videoTag.play();

      updateStatus('Streaming', 'status-ok');
      
      btnStart.disabled = true;
      btnStop.disabled = false;

      // Re-enumerate to get labels if first-time permission was granted
      enumerateCameras();
    } catch (err) {
      console.error('[VideoStream] startStream failed:', err);
      
      // UI error messages (rules.md §5.1 / 5.3)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        updateStatus('Camera permission denied', 'status-fault');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        updateStatus('Selected camera not found', 'status-fault');
      } else {
        updateStatus('Video error: access failed', 'status-fault');
      }
      
      btnStart.disabled = false;
      btnStop.disabled = true;
    }
  }

  /**
   * Stop active stream track components and reset DOM tags.
   */
  function stopStream() {
    var btnStart = document.getElementById('btn-video-start');
    var btnStop = document.getElementById('btn-video-stop');
    var videoTag = document.getElementById('video-stream');

    if (activeStream) {
      var tracks = activeStream.getTracks();
      for (var i = 0; i < tracks.length; i++) {
        tracks[i].stop();
      }
      activeStream = null;
    }

    if (videoTag) {
      videoTag.srcObject = null;
    }

    updateStatus('Stopped', '');
    btnStart.disabled = false;
    btnStop.disabled = true;
  }

  /**
   * Update text and class style on status label.
   */
  function updateStatus(text, statusClass) {
    var statusText = document.getElementById('video-status');
    if (!statusText) return;

    statusText.textContent = text;
    statusText.className = 'text-muted ' + statusClass;
  }

  return {
    init: init,
    stop: stopStream
  };
})();

# Horizon GCS – Map & Orientation Testing Specification
## File: tests/map-orientation-test.md

This document defines manual test procedures for validating the Leaflet mapping component and the Canvas artificial horizon cockpit instrument.

---

## Test Scenario 1: GPS Mapping and Trajectory

*   **Goal**: Confirm Leaflet renders and plots path lines correctly.
*   **Procedure**:
    1.  Open GCS with simulation active (`?simulate=true`).
    2.  Observe the GPS Map panel.
*   **Expected Outcome**: 
    *   OpenStreetMap tile layers load correctly.
    *   A red circle dot marker is placed at the payload's current coordinates.
    *   A dark gray polyline tracks the historical coordinates.
    *   The map automatically centers on coordinate updates.
    *   The coordinate header shows latitude and longitude in degrees.

---

## Test Scenario 2: Cockpit Horizon Rotation & Pitch Translation

*   **Goal**: Validate the artificial horizon instrument changes orientation smoothly matching telemetry.
*   **Procedure**:
    1.  Open GCS in simulation mode.
    2.  Compare the numerical values of Roll (`pt-roll`) and Pitch (`pt-pitch`) to the attitude drawing.
*   **Expected Outcome**:
    *   The background sky/ground boundary rotates in the opposite direction of the roll angle (e.g. +15° roll rotates drawing -15°).
    *   The background moves up/down matching the pitch value.
    *   The central red aircraft symbol remains fixed.
    *   The roll indicator pointer aligns with the bank tick marks.

---

## Test Scenario 3: Map and Instrument Reset Actions

*   **Goal**: Confirm that clicking Reset levels the instrument and clears the map layers.
*   **Procedure**:
    1.  With simulation active and plotting path/angles, click **Reset Packet**.
*   **Expected Outcome**:
    *   The Leaflet map path polyline is deleted, and the position marker is removed.
    *   The artificial horizon resets to a level state (0° roll, 0° pitch).
    *   Header texts return to `—, —` and `Roll: —° Pitch: —° Yaw: —°`.

# Horizon GCS – Graphs Testing Specification
## File: tests/graphs-test.md

This document defines manual test procedures for validating the real-time line charts, thresholds, and performance optimizations.

---

## Test Scenario 1: Chart Drawing and Sliding Window

*   **Goal**: Validate that all 5 line charts plot incoming telemetry values up to a 300-point buffer limit.
*   **Procedure**:
    1.  Load the dashboard using `?simulate=true`.
    2.  Allow the simulation to run past 300 seconds (300 packets).
    3.  Inspect chart scroll/draw patterns.
*   **Expected Outcome**: The charts plot values in real-time. Once the length exceeds 300 data points, older points are shifted off, maintaining a 5-minute sliding window without slowing down the page rendering.

---

## Test Scenario 2: Warning Threshold Alerts

*   **Goal**: Confirm that chart lines dynamically change color when sensor thresholds are breached.
*   **Procedure**:
    1.  Start the simulation.
    2.  Wait until simulated Descent Rate goes out of range (under 8 m/s or over 10 m/s).
    3.  Wait until simulated Battery Voltage drops under 3.5V.
*   **Expected Outcome**: 
    *   When the descent rate is abnormal, the Descent Rate graph border color dynamically turns red (`#D32F2F`), and the digital text readout turns red.
    *   When the battery drops below 3.5V, the Battery graph border turns red.
    *   Once values return to normal limits, the colors return to their neutral gray/black styling.

---

## Test Scenario 3: Graph Reset Actions

*   **Goal**: Confirm that clicking Reset clears the chart buffers cleanly.
*   **Procedure**:
    1.  Allow simulation to plot some data.
    2.  Click the **Reset Packet** button in the Top Bar.
*   **Expected Outcome**: All 5 chart canvas grids are cleared, the data arrays are reset to empty, and the graphs return to a clean initialization state.

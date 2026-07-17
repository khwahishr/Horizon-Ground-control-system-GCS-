# Horizon GCS – Telemetry Testing Specification
## File: tests/telemetry-test.md

This document defines manual test procedures for validating the serial connection, packet parsing, store buffers, and telemetry display.

---

## Test Scenario 1: Web Serial Feature Detection

*   **Goal**: Confirm browser alert behaviors when Web Serial API is unavailable.
*   **Procedure**:
    1.  Open the application in a browser that doesn't support Web Serial (e.g., standard iOS Safari or older Firefox versions).
    2.  Check the Top Bar status.
*   **Expected Outcome**: The status shows: `Web Serial API not supported in this browser. Use Chrome or Edge.` and the status indicator dot turns red.

---

## Test Scenario 2: Connection Lifecycle

*   **Goal**: Validate connection start, hold, and closure sequences.
*   **Procedure**:
    1.  Open the dashboard in Google Chrome.
    2.  Click **Start**.
    3.  Select the active USB COM Port from the browser pop-up.
    4.  Verify the status transitions to `Connected`.
    5.  Wait for data flow, then click **Stop**.
*   **Expected Outcome**: On Start, the browser port selection dialog prompts. On connection, the status dot turns green and text displays `Connected at 9600 baud`. On Stop, data updates pause, the port closes cleanly, and status updates to `Serial connection closed.`

---

## Test Scenario 3: Malformed Packet Resilience

*   **Goal**: Verify that malformed or incomplete CSV rows do not trigger unhandled exceptions.
*   **Procedure**:
    1.  Inject a CSV packet containing fewer than 19 values (e.g. `TEAM01,1.0,1,TLM,450.2`).
    2.  Check the developer console.
*   **Expected Outcome**: The telemetry parser logs a console warning: `[TelemetryParser] Malformed packet: expected 19 fields... Skipping.`, the malformed counter increments, and the UI remains active with no unhandled exceptions.

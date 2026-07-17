# Horizon GCS – Commands and Actions Testing Specification
## File: tests/commands-test.md

This document defines manual test procedures for validating GCS mission control button triggers, logs, status alerts, and timeouts.

---

## Test Scenario 1: Separation Acknowledgment

*   **Goal**: Confirm telemetry triggers transition from `SENT` to `ACK`.
*   **Procedure**:
    1.  Launch the dashboard with simulation active (`?simulate=true`).
    2.  Click **Manual Separation**.
    3.  Check the command log panel.
*   **Expected Outcome**: 
    *   On click, an entry is logged: `[HH:MM:SS] SEPARATION: SENT` (amber color).
    *   Within 1-2 seconds, the entry changes to: `[HH:MM:SS] SEPARATION: ACK` (green color), indicating the simulated separation status was received as `1`.

---

## Test Scenario 2: Command Timeout Failure

*   **Goal**: Validate that lack of confirmation results in a `TIMEOUT` state.
*   **Procedure**:
    1.  Open GCS but keep simulation/serial stopped (no telemetry flowing).
    2.  Click **Manual Separation**.
    3.  Wait 5 seconds.
*   **Expected Outcome**: 
    *   On click, entry registers `SEPARATION: SENT`.
    *   After 5 seconds of zero data, the status updates to `SEPARATION: TIMEOUT` (red font color).

---

## Test Scenario 3: Log Reset Actions

*   **Goal**: Confirm the log clears cleanly.
*   **Procedure**:
    1.  Trigger several commands to populate the log.
    2.  Click **Reset Packet**.
*   **Expected Outcome**: The scrollable command log is wiped clear and returns to displaying `No commands sent yet.`

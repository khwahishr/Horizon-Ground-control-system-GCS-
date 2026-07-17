# Product Requirements Document (PRD)
## CanSat Ground Control Software (GCS)
## File: prd.md

---

## 1. Overview

### 1.1 Product Name
CanSat Ground Control Software (GCS) – Single-Page Mission Operator Dashboard.

### 1.2 Summary / Problem Statement
Design and develop a professional, single-page Ground Control Software (GCS) for a CanSat mission that enables mission operators (students) to monitor telemetry in real time, visualize mission parameters, track GPS trajectory, manage mission controls, and simulate aerospace mission operations in a browser-based environment.[web:1][web:2]  
The interface must resemble professional aerospace ground stations with high readability, modular sections, and robust real-time behavior while remaining visually simple (primarily black and white with limited accent colors).[web:6]

### 1.3 Goals
- Provide an integrated, mission-oriented dashboard for real-time CanSat telemetry monitoring and control.[web:1][web:2]  
- Enable students to test and simulate complete mission operations using a microcontroller-based telemetry source.  
- Offer clear visualization of mission state, faults, and trajectory to support understanding of aerospace ground system design principles.[web:6]

### 1.4 Target Release Context
- Academic / competition project: CanSat mission training and evaluation.  
- Deployed as a static web application (HTML/CSS/JS) run locally in modern browsers (Chrome/Edge/Firefox with Web Serial/WebSocket support).[web:1][web:2]

---

## 2. Target Users and Use Cases

### 2.1 Target Users
- Undergraduate and graduate students participating in CanSat missions and aerospace-related competitions.  
- Faculty mentors and lab instructors supervising CanSat experiments and ground station exercises.  
- Early-career engineers and hobbyists learning mission operations, telemetry handling, and real-time visualization in a browser-based environment.[web:6]

### 2.2 Primary Use Cases
- **UC1: Live Mission Monitoring**  
  Mission operators connect to the CanSat telemetry source via Web Serial/WebSocket and view real-time telemetry values, graphs, GPS track, orientation, and mission status.

- **UC2: Mission Control Commands**  
  Operators send mission-critical commands (manual separation, emergency parachute deployment, redundant activation) to the CanSat and receive immediate feedback on command execution.

- **UC3: Fault Detection and Mission Health Monitoring**  
  Operators monitor a 4-digit error code system that reflects descent rate, GPS availability, payload separation status, and emergency parachute activation with color-coded indicators.

- **UC4: Data Logging and Export**  
  Operators log telemetry data for the entire mission, export it as CSV, and capture graph images or data for further analysis and reporting.

- **UC5: Simulation and Testing**  
  Students use the microcontroller from the WeGyanik Kit to stream dummy telemetry for end-to-end testing of reception, visualization, error handling, and mission operations before an actual mission.

---

## 3. Product Scope

### 3.1 In Scope
- Single-page GCS dashboard UI implemented with HTML5, CSS3 (Grid/Flexbox), and JavaScript.  
- Real-time telemetry reception via Web Serial API and/or WebSocket.  
- Mission control commands sent from browser to microcontroller/CanSat.  
- Chart-based visualization of mission parameters (altitude, pressure, temperature, descent rate, battery voltage) using Chart.js or equivalent.  
- Live GPS tracking map using Leaflet.js and OpenStreetMap.  
- Orientation visualization using Roll, Pitch, Yaw via 2D artificial horizon or 3D model (Three.js/WebGL).  
- Live video streaming using browser MediaDevices APIs.  
- Telemetry logging and export features (CSV, graph exports).  
- Error code system for mission faults (4 digits) with clear semantics and color-coded status.  
- Integration with microcontroller-based dummy telemetry from WeGyanik Kit for testing.[web:1][web:2][web:6]

### 3.2 Out of Scope
- Backend server infrastructure or persistent cloud storage (local/browser-based storage only).  
- Advanced authentication or role-based access control.  
- Mobile-optimized layout (primary focus is desktop/laptop operator consoles).  
- Mission planning tools, trajectory prediction, or advanced analytics beyond basic graphs.

---

## 4. High-Level Design and UX

### 4.1 Design Principles
- **Single-page, mission-oriented layout** with clearly separated functional sections: telemetry, graphs, controls, tracking map, orientation visualization, and video.[web:2][web:6]  
- **High readability**: consistent typography, spacing, and alignment to support quick operator comprehension under time pressure.  
- **Minimalistic visual style**: predominantly black and white UI with selective vibrant accent colors (red, yellow, green) for status, warnings, and actionable controls.  
- **Real-time responsiveness**: smooth, non-blocking updates for telemetry, graphs, and visualizations without flicker or lag.

### 4.2 Layout Structure (Single Page)

Recommended top-level layout (indicative):

- **Top Control Bar** (horizontal at the top):  
  - Mission operation controls: Start/Stop Telemetry, Export CSV, Export Graph, Sync PC Time, Reset Packet.  
- **Left Column / Main Telemetry Region**:  
  - Container telemetry panel.  
  - Payload telemetry panel.  
  - Error code system indicators and mission status summary.  
- **Center / Graphs & Orientation**:  
  - Real-time charts for altitude, pressure, temperature, descent rate, battery voltage.  
  - Orientation visualization (artificial horizon / 3D attitude visualization).  
- **Right Column / Tracking & Video**:  
  - Live GPS tracking map with trajectory/path history.  
  - Live video streaming panel with camera selection and stream controls.

Layout implementation via **CSS Grid** (for main page structure) and **Flexbox** (for components inside panels).[web:2][web:8]

### 4.3 UI Style Guide

- **Color Palette**  
  - Background: black or near-black (#000–#111).  
  - Primary text and panel borders: white / light gray.  
  - Status colors:  
    - Green: normal/OK states, successful commands.  
    - Yellow: warnings, marginal conditions.  
    - Red: faults, critical alerts, emergency states.  
- **Typography**  
  - Sans-serif font (e.g., Roboto, Open Sans).  
  - Clear hierarchy: headings (section titles), labels, values.  
- **Interaction**  
  - Buttons with clear labels and hover/focus states.  
  - Color-coded indicators for error digits and command statuses.  
  - Smooth animations only where beneficial (e.g., blinking or pulsing for critical alarms, modest CSS animations for status transitions).

---

## 5. Functional Requirements

### 5.1 Top Control Bar

**FR-1: Telemetry Stream Controls**
- The system must provide **Start** and **Stop** buttons to control telemetry streaming from the microcontroller/CanSat.[web:1][web:2]  
- On Start, the system opens a Web Serial/WebSocket connection and begins receiving packets.  
- On Stop, the system closes the connection and pauses updates while preserving the displayed data.

**FR-2: Data Export Controls**
- Provide **Export CSV** button to export logged telemetry data into a CSV file using the Blob/File APIs.[web:8]  
- Provide **Export Graph** button to export graph data or graph images (e.g., PNG export of Chart.js canvases).

**FR-3: Time and Packet Controls**
- Provide **Sync PC Time** button to synchronize mission timeline or timestamp reference with the current PC time (e.g., store base time for relative timestamps).  
- Provide **Reset Packet** button to reset packet counters, sequence IDs, or clear telemetry buffers for a fresh test run.

### 5.2 Mission Control Panel

**FR-4: Mission-Critical Commands**
- Provide UI controls (buttons/toggles) for:  
  - **Manual Separation**  
  - **Emergency Parachute Deployment**  
  - **Redundant Activation**  
- Commands must send structured messages via Web Serial/WebSocket to the microcontroller/CanSat.

**FR-5: Command Execution Feedback**
- Display real-time command execution status per command (e.g., Pending, Sent, Acknowledged, Failed).  
- Use color-coded indicators and short text messages to communicate success/failure clearly.  
- Log commands (type, time, result) into a local command history area.

### 5.3 Telemetry Display

**FR-6: Telemetry Reception and Parsing**
- Continuously receive telemetry packets from the microcontroller using Web Serial API or WebSocket.  
- Implement robust packet parsing (string parsing or binary parsing) to extract sensor fields.

**FR-7: Container vs Payload Telemetry**
- Display **container telemetry** and **payload telemetry** in separate panels with clear labels.  
- Typical fields include (examples, configurable per mission):  
  - Container: altitude, pressure, temperature, descent rate, battery voltage, error codes.  
  - Payload: GPS coordinates, payload temperature, payload altitude, separation status, orientation (Roll, Pitch, Yaw).

**FR-8: Continuous Value Updates**
- Update telemetry values on the dashboard in real time as new packets arrive.  
- Avoid layout jumps; maintain stable panel structure while changing values.

### 5.4 Error Code System

**FR-9: 4-Digit Error Code System**
Implement a **4-digit error code**, where each digit represents a mission condition and is either 0 (no error) or 1 (error/fault), as follows:

1. Digit 1 – Descent Rate  
   - 0: Descent rate is within safe range (8–10 m/s).  
   - 1: Descent rate is outside safe range.

2. Digit 2 – GPS Availability  
   - 0: GPS data available.  
   - 1: GPS data unavailable.

3. Digit 3 – Payload Separation  
   - 0: Payload separated successfully.  
   - 1: Payload separation failure.

4. Digit 4 – Emergency Parachute  
   - 0: Parachute inactive.  
   - 1: Emergency parachute activated.

Examples:  
- `0000` → All systems normal.  
- `1000` → Descent rate fault detected.  
- `0100` → GPS data unavailable.  
- `0010` → Payload separation failure.  
- `0001` → Emergency parachute activated.  
- `1111` → All fault conditions active.

**FR-10: Dynamic Monitoring and Display**
- Continuously compute or read these digits from telemetry.  
- Display the 4-digit code prominently (e.g., “Error Code: 0100”) with color-coded status:  
  - Green when all digits are 0.  
  - Yellow when non-critical digits are 1.  
  - Red when critical digits are 1 (e.g., descent rate, emergency parachute).  
- Optionally display per-digit indicators with labels (e.g., Descent Rate: OK/FAULT).

### 5.5 Real-Time Graphs

**FR-11: Chart-based Parameter Visualizations**
- Implement continuous graphs using Chart.js or similar for at least:  
  - Altitude  
  - Pressure  
  - Temperature  
  - Descent Rate  
  - Battery Voltage[web:2]  

**FR-12: Real-Time Updates and History**
- Append new data points on each telemetry packet.  
- Maintain a sliding window of recent values (configurable; e.g., last 5–10 minutes) for readability.  
- Ensure smooth animation without performance bottlenecks.

### 5.6 Tracking Map

**FR-13: Live GPS Map**
- Use Leaflet.js with OpenStreetMap tiles to display current payload GPS coordinates on a map.[web:2]  
- Show a marker for current position and a polyline/path representing trajectory history.

**FR-14: Continuous Path Updates**
- On each new GPS telemetry update, move the marker and append the position to the path.  
- Provide zoom/pan controls and maintain a mission-centric view.

### 5.7 Orientation Visualization

**FR-15: Attitude Visualization**
- Use Roll, Pitch, and Yaw values from telemetry to render an orientation visualization.  
- Supported options:  
  - 2D artificial horizon (attitude indicator).  
  - 3D model (e.g., CanSat or simple cube) rendered via Three.js/WebGL.

**FR-16: Real-Time Orientation Motion**
- Update visualization on each telemetry packet.  
- Maintain smooth transitions and avoid jitter through interpolation or throttling if needed.

### 5.8 Live Video Streaming

**FR-17: Camera Integration**
- Use the browser **MediaDevices** API to access cameras.  
- Provide camera selection (if multiple video input devices are available).  

**FR-18: Stream Controls and Status**
- Provide **Start Stream** and **Stop Stream** buttons.  
- Display stream status (e.g., “Streaming”, “Stopped”, “Camera error”).  
- Render video in an HTML `<video>` element panel side-by-side with other mission views.

### 5.9 Data Management Features

**FR-19: Telemetry Logging**
- Continuously log telemetry packets in memory during mission.  
- Store data in an internal structure suitable for export (e.g., arrays of objects).

**FR-20: CSV Export**
- Export telemetry logs as CSV using Blob/File APIs with well-structured headers and readable column names.[web:8]  

**FR-21: Graph Export**
- Allow export of graphs either as:  
  - Image files (e.g., PNG export from Chart.js canvases), or  
  - CSV of graphed data (time-series per parameter).

**FR-22: Packet Reset and Storage Management**
- Implement packet reset to clear logs and counters when requested from top control bar.  
- Ensure exports remain organized, with file naming conventions including mission name, date/time, and parameter type.

---

## 6. Technical Requirements

### 6.1 Frontend Technologies
- **HTML5** for structure.  
- **CSS3 with Grid and Flexbox** for layout and responsive design.  
- **JavaScript (ES6+)** for logic, telemetry parsing, UI updates.  
- Optional bundler or framework (e.g., vanilla JS or lightweight structure) as long as single-page constraints are met.

### 6.2 Libraries and APIs
- **Chart.js** (or equivalent) for real-time graphs.[web:2]  
- **Leaflet.js + OpenStreetMap** for live map tracking.  
- **Three.js / WebGL** for orientation visualization.  
- **MediaDevices API** for live video streaming.  
- **Web Serial API** (Chrome-based) and/or WebSocket for telemetry and command communication.  
- **Blob/File APIs** for CSV and graph data export.

### 6.3 Performance and Reliability
- Must support smooth real-time updates at telemetry rates typical for CanSat missions (e.g., 1–10 Hz).  
- Avoid blocking operations on the main thread; where possible, use asynchronous APIs and event-driven updates.  
- Handle connection errors, packet drops, or malformed packets gracefully with visible warnings rather than crashes.

### 6.4 Browser Support
- Target latest versions of Chrome and Edge (Web Serial support), with fallback for WebSocket-only configurations where possible.[web:1][web:2]  

---

## 7. Testing Strategy

### 7.1 Telemetry Source
- Use the microcontroller provided in the **WeGyanik Kit** as the real-time telemetry streaming device.  
- Implement dummy telemetry packet generation firmware using Arduino IDE or similar toolchains.[web:6]  

### 7.2 Test Scenarios

- **TS1: Connection and Telemetry Reception**
  - Verify that Start button establishes connection and begins streaming telemetry.  
  - Confirm continuous parsing and panel updates without visual glitches.

- **TS2: Graph Update Tests**
  - Validate that altitude, pressure, temperature, descent rate, and battery voltage graphs update in real time and maintain history.  
  - Stress test with increased dummy telemetry rates.

- **TS3: Error Code System Tests**
  - Simulate descent rate out of range, GPS loss, payload separation failure, and emergency parachute activation.  
  - Confirm correct error digit changes and color-coded indications.

- **TS4: Map and Orientation Tests**
  - Generate synthetic GPS trajectories and orientation changes.  
  - Validate path rendering, marker movement, and attitude visualization responsiveness.

- **TS5: Mission Control Command Tests**
  - Send manual separation, emergency parachute deployment, and redundant activation commands.  
  - Verify command acknowledgments and status messages via telemetry.

- **TS6: Video and Export Tests**
  - Test camera access, stream start/stop, and status messages.  
  - Verify CSV export of telemetry and graph export functionality with realistic datasets.

---

## 8. Non-Functional Requirements

### 8.1 Usability
- Layout and labeling must enable a first-time user to identify critical mission information within seconds.  
- Use consistent fonts, colors, and spacing across all sections.

### 8.2 Accessibility
- Support keyboard navigation for main controls and buttons.  
- Provide sufficient contrast between text and background given the black-and-white dominant palette.

### 8.3 Maintainability
- Modular, readable code structure: separate modules/files for telemetry handling, graphs, map, orientation, video, and UI controls.  
- Clear naming conventions and documentation comments for future student teams to extend or adapt the GCS.

---

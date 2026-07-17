# Horizon GCS – Project Phases
## File: phases.md

---

## 1. Phase Overview

Horizon GCS is developed in multiple phases to ensure structured progress from concept to a fully tested, mission-ready single-page Ground Control Software.  
Each phase has specific objectives, primary tasks, and expected deliverables.

---

## 2. Phase 1 – Concept & Requirements

### 2.1 Objectives
- Understand CanSat mission operations and GCS needs.  
- Finalize product requirements, architecture, rules, and scope for Horizon GCS.[web:32][web:35]

### 2.2 Key Tasks
- Study CanSat mission documentation and telemetry/control expectations.  
- Define and refine:
  - `prd.md` (Product Requirements Document).  
  - `architecture.md` (App flow, modules, folder structure).  
  - `rules.md` (technology choices, coding rules, AI boundaries).  
- Identify telemetry packet format and command protocol (draft `api.md`).

### 2.3 Deliverables
- Approved `prd.md`, `architecture.md`, `rules.md`.  
- Initial `api.md` with telemetry fields and command definitions.  
- Basic project skeleton in `Horizon GCS/` (empty folders and placeholder files).

---

## 3. Phase 2 – UI & Layout Prototype

### 3.1 Objectives
- Build the static single-page UI layout for Horizon GCS without full telemetry integration.  
- Achieve the desired aerospace-style, black-and-white dashboard with accent colors.[web:35][web:40]

### 3.2 Key Tasks
- Implement `index.html` with all major sections:
  - Top Control Bar.  
  - Telemetry panels (container and payload).  
  - Graph area.  
  - GPS map area.  
  - Orientation visualization area.  
  - Video streaming area.
- Implement layout and styling:
  - `css/main.css`, `css/layout.css`, and component-level CSS files.  
  - Define basic typography, spacing, colors (black/white + red/yellow/green accents).
- Create simple placeholder content (mock values, “No data yet” states) for each panel.

### 3.3 Deliverables
- Static but visually complete Horizon GCS dashboard layout.  
- Screenshots or short demonstration of UI sections.  
- Updated documentation if layout changes affect architecture.

---

## 4. Phase 3 – Telemetry Core & Error Code System

### 4.1 Objectives
- Implement telemetry communication, parsing, and storage.  
- Implement the 4-digit error code system based on real/ dummy telemetry.[web:38][web:39]

### 4.2 Key Tasks
- Implement `serialManager.js` and optionally `websocketManager.js`:
  - Connect, read raw packets, handle connection errors.  
- Implement `telemetryParser.js`:
  - Parse raw packets into structured telemetry objects.  
  - Separate container and payload telemetry fields.
- Implement `telemetryStore.js`:
  - Maintain recent telemetry history for graphs and logging.
- Implement `errorCode.js`:
  - Compute the 4-digit error code (descent rate, GPS availability, payload separation, emergency parachute).  
  - Provide events/Callbacks for UI updates.

### 4.3 Deliverables
- Working telemetry pipeline with dummy microcontroller data.  
- Real-time updates of basic telemetry values in the UI.  
- Correct, dynamically updating error code section with sample scenarios.

---

## 5. Phase 4 – Visualization Modules (Graphs, Map, Orientation)

### 5.1 Objectives
- Build real-time visualizations for mission parameters: graphs, GPS tracking, and orientation.[web:31][web:40]

### 5.2 Key Tasks

#### Graphs
- Implement Chart.js graphs in `graphs/` modules for:
  - Altitude.  
  - Pressure.  
  - Temperature.  
  - Descent rate.  
  - Battery voltage.
- Wire graphs to telemetry data via `telemetryStore.js` and event bus.

#### Map
- Implement Leaflet-based GPS map in `gpsMap.js`.  
- Configure OpenStreetMap tiles and initial view.  
- Update marker position and path polyline on GPS telemetry events.

#### Orientation
- Implement artificial horizon or Three.js-based orientation module:
  - Map Roll, Pitch, Yaw values to visual rotation.  
  - Ensure smooth updates and readable orientation cue.

### 5.3 Deliverables
- Fully functional visual modules updating live with dummy telemetry: charts, map, orientation.  
- Demonstration scenario showing trajectory changes and attitude changes over time.

---

## 6. Phase 5 – Mission Controls & Live Video

### 6.1 Objectives
- Implement mission-critical control commands and live video streaming integration.[web:31][web:38]

### 6.2 Key Tasks

#### Mission Control
- Implement `missionControl.js`:
  - Manual Separation.  
  - Emergency Parachute Deployment.  
  - Redundant Activation.
- Implement command message structure and send via `serialManager.js` / `websocketManager.js`.  
- Display command status (Pending, Acknowledged, Failed) and maintain a command history.

#### Live Video
- Implement `videoStream.js`:
  - Use MediaDevices API to list available cameras.  
  - Implement Start/Stop stream buttons and render video in UI.  
  - Handle permission errors and device unavailability gracefully.

### 6.3 Deliverables
- Working mission control panel sending commands and reflecting status in UI.  
- Live video streaming capability integrated into Horizon GCS layout.  
- Updated documentation for command protocol and video handling.

---

## 7. Phase 6 – Data Management & Export

### 7.1 Objectives
- Implement telemetry logging, CSV export, graph export, and packet reset functionality.[web:31][web:40]

### 7.2 Key Tasks
- Implement `logger.js`:
  - Append each telemetry packet to in-memory structures with timestamps.  
- Implement `csvExport.js`:
  - Generate CSV files from logged telemetry data using Blob/File APIs.  
  - Apply clean headers and file naming conventions (mission-name_date_time.csv).
- Implement `graphExport.js`:
  - Export chart data or chart images (e.g., PNG) for analysis or reports.
- Wire Top Control Bar buttons:
  - **Export CSV**, **Export Graph**, **Reset Packet**, **Sync PC Time**.

### 7.3 Deliverables
- Functional data logging and export features.  
- Test exports containing realistic telemetry from dummy missions.  
- Clear demonstration of reset behavior and time synchronization.

---

## 8. Phase 7 – Integration, Testing & Refinement

### 8.1 Objectives
- Integrate all modules and validate Horizon GCS end-to-end with the microcontroller.  
- Improve robustness, performance, and usability based on tests.[web:36][web:37]

### 8.2 Key Tasks
- Run integrated tests using the WeGyanik Kit microcontroller:
  - Telemetry streaming under different simulated mission conditions.  
  - Error code transitions and fault indications.  
  - Graphs, map, orientation, and video working together.
- Execute test scenarios from `tests/`:
  - Telemetry-test, graphs-test, map-orientation-test, commands-test.  
- Fix bugs, improve error handling, and refine UI (labels, spacing, color usage).  
- Validate performance (no major lag at expected telemetry rates).

### 8.3 Deliverables
- Integrated Horizon GCS version with all core features stable.  
- Updated docs (including any changes to API, architecture, rules).  
- Test reports summarizing scenarios and outcomes.

---

## 9. Phase 8 – Documentation, Demo & Submission

### 9.1 Objectives
- Finalize documentation and prepare demonstration material for academic/competition submission.[web:35][web:40]

### 9.2 Key Tasks
- Complete and polish:
  - `prd.md`, `architecture.md`, `rules.md`, `phases.md`.  
  - `api.md` (final telemetry & command formats).  
  - `tests/` documentation and any additional guides (e.g., `ai_usage.md`).
- Prepare:
  - Short demo script (step-by-step mission simulation).  
  - Screenshots and/or video walkthrough of Horizon GCS in action.
- Verify repository structure and cleanliness of code for review.

### 9.3 Deliverables
- Fully documented Horizon GCS project in the `Horizon GCS/` folder.  
- Demo assets ready for presentation or evaluation.  
- Final submission package as per competition or academic guidelines.

---
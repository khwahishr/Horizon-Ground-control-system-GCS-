# Horizon GCS – Architecture Document
## File: architecture.md

---

## 1. Overview

### 1.1 System Summary
Horizon GCS is a browser-based, single-page Ground Control Software for a CanSat mission, providing real-time telemetry monitoring, mission control, error-code-based fault detection, graph visualization, GPS mapping, attitude visualization, live video streaming, and data export.[web:11][web:13][web:19]  
The application runs entirely on the client side (frontend-only architecture) and communicates with a microcontroller-based telemetry source via Web Serial API and/or WebSocket.

### 1.2 Architectural Style
- **Client-side single-page application (SPA)** using vanilla JavaScript and structured modules.  
- **Event-driven telemetry pipeline**: telemetry packets arrive as asynchronous events, are parsed into data models, and propagate updates into UI components.  
- **Modular feature-oriented organization**: separate modules for telemetry, graphs, map, orientation, video, mission controls, and data management.

---

## 2. High-Level Architecture

### 2.1 Runtime Components

- **UI Layer**
  - Static HTML layout for the single-page dashboard (top control bar, telemetry panels, graphs, map, orientation, video).  
  - CSS Grid/Flexbox-based layout for positioning sections and enforcing a minimalistic aerospace-style design.

- **Telemetry Communication Layer**
  - Web Serial API (primary) to connect with the microcontroller from the WeGyanik Kit.  
  - Optional WebSocket client wrapper if telemetry is exposed via a socket server instead of direct serial.[web:11][web:16]  

- **Telemetry Processing Layer**
  - Packet parser converting raw serial/string data into structured JavaScript objects.  
  - Differentiates container telemetry and payload telemetry.  
  - Computes derived metrics (e.g., error code digits) and routes updates to downstream modules.

- **Visualization and Control Modules**
  - **Graphs Module** (Chart.js): renders and updates charts for altitude, pressure, temperature, descent rate, battery voltage.[web:14][web:19]  
  - **Map Module** (Leaflet + OpenStreetMap): shows GPS position and trajectory.  
  - **Orientation Module** (Three.js / artificial horizon): visualizes Roll, Pitch, Yaw in real time.  
  - **Video Module** (MediaDevices API): manages camera selection and streaming.  
  - **Mission Control Module**: sends commands (manual separation, emergency parachute, redundant activation) and displays command status.

- **Data Management Module**
  - Telemetry logging (in-memory buffers).  
  - CSV export and graph export using Blob/File APIs.  
  - Packet reset and session management.

### 2.2 Data Flow (App Flow)

1. **Connection & Initialization**
   - User opens Horizon GCS in a supported browser.  
   - User clicks **Start Telemetry** in the Top Control Bar.  
   - Telemetry Communication Layer initializes Web Serial (or WebSocket) connection and begins reading packets.

2. **Telemetry Reception**
   - Raw telemetry packets arrive asynchronously from microcontroller.  
   - Telemetry Processing Layer parses the packets into structured data objects (e.g., `TelemetryPacket`).

3. **Data Distribution**
   - Parsed telemetry is dispatched via an internal event bus or callback mechanism to:  
     - Telemetry Display (container and payload panels).  
     - Error Code System (4-digit computation).  
     - Graphs Module (time-series updates).  
     - Map Module (GPS updates).  
     - Orientation Module (Roll/Pitch/Yaw updates).  
     - Mission Control Module (command acknowledgments).

4. **UI Update**
   - Each module updates its own view using DOM manipulation and chart/map/orientation library APIs.  
   - Values, indicators, and visuals change in real time while preserving layout.

5. **Command Flow**
   - User triggers a command (e.g., **Manual Separation**).  
   - Mission Control Module constructs a command frame and sends it via Web Serial/WebSocket to the microcontroller.  
   - Microcontroller responds with command status in telemetry; Telemetry Processing Layer maps response to a UI status indicator.

6. **Error Monitoring**
   - Error Code System continuously evaluates relevant telemetry fields (descent rate, GPS availability, payload separation, parachute status).  
   - It updates the 4-digit code and color-coded indicators accordingly.

7. **Video Streaming**
   - User selects camera and clicks **Start Stream**.  
   - Video Module uses MediaDevices to capture and render live video in the dashboard.  
   - Stream status is updated in the UI.

8. **Data Logging & Export**
   - Telemetry packets are appended to logging buffers.  
   - When the user clicks **Export CSV** or **Export Graph**, Data Management Module generates files via Blob/File API and triggers download.

9. **Stop & Reset**
   - User clicks **Stop Telemetry** to close the connection and freeze updates.  
   - User may click **Reset Packet** to clear counters and logs for a new simulation or mission run.

---

## 3. Tech Stack

### 3.1 Core Technologies

- **HTML5** – Static structure of Horizon GCS single-page dashboard.  
- **CSS3 (Grid & Flexbox)** – Layout and styling; black-and-white base with red/yellow/green accents.  
- **JavaScript (ES6+)** – Main language for logic, telemetry handling, UI updates.

### 3.2 Libraries and APIs

- **Chart.js** – Real-time charts for mission parameters (altitude, pressure, temperature, descent rate, battery voltage).[web:14][web:19]  
- **Leaflet.js + OpenStreetMap** – GPS tracking map and trajectory visualization.  
- **Three.js / WebGL** (or custom canvas-based artificial horizon) – Orientation visualization using Roll/Pitch/Yaw.  
- **MediaDevices API** – Camera selection and live video streaming.  
- **Web Serial API** – Direct serial communication with microcontroller for telemetry and commands (Chrome/Edge).  
- **WebSocket (optional)** – Alternate communication channel if telemetry is relayed via a server.  
- **Blob API / File API** – CSV and graph export functionality.

### 3.3 Development and Tooling

- **Code Editor** – VS Code or equivalent.  
- **Arduino IDE** – For microcontroller firmware that generates dummy telemetry packets.  
- **Git** – Version control.  
- **Static hosting** (optional) – GitHub Pages or local file server for final deployment.[web:14][web:19]

---

## 4. Folder and File Structure

Project root: `Horizon GCS/`

```text
Horizon GCS/
├─ index.html
├─ css/
│  ├─ main.css
│  ├─ layout.css
│  ├─ theme.css
│  └─ components/
│     ├─ topbar.css
│     ├─ telemetry.css
│     ├─ graphs.css
│     ├─ map.css
│     ├─ orientation.css
│     └─ video.css
├─ js/
│  ├─ main.js
│  ├─ config.js
│  ├─ core/
│  │  ├─ eventBus.js
│  │  ├─ telemetryParser.js
│  │  ├─ telemetryStore.js
│  │  └─ errorCode.js
│  ├─ modules/
│  │  ├─ connection/
│  │  │  ├─ serialManager.js
│  │  │  └─ websocketManager.js
│  │  ├─ ui/
│  │  │  ├─ topBar.js
│  │  │  ├─ missionControl.js
│  │  │  ├─ telemetryPanel.js
│  │  │  └─ statusIndicators.js
│  │  ├─ graphs/
│  │  │  ├─ altitudeGraph.js
│  │  │  ├─ pressureGraph.js
│  │  │  ├─ temperatureGraph.js
│  │  │  ├─ descentRateGraph.js
│  │  │  └─ batteryGraph.js
│  │  ├─ map/
│  │  │  └─ gpsMap.js
│  │  ├─ orientation/
│  │  │  ├─ horizonView.js
│  │  │  └─ threeOrientation.js
│  │  ├─ video/
│  │  │  └─ videoStream.js
│  │  └─ data/
│  │     ├─ logger.js
│  │     ├─ csvExport.js
│  │     └─ graphExport.js
│  └─ utils/
│     ├─ domUtils.js
│     ├─ formatUtils.js
│     └─ mathUtils.js
├─ assets/
│  ├─ icons/
│  ├─ logos/
│  └─ mock-data/
│     └─ sampleTelemetry.csv
├─ docs/
│  ├─ prd.md
│  ├─ architecture.md
│  ├─ design.md
│  ├─ rules.md
│  └─ phases.md
│  └─ memory.md
├─ firmware/
│  └─ microcontroller/
│     ├─ HorizonTelemetry.ino
│     └─ README.md
└─ tests/
   ├─ telemetry-test.md
   ├─ graphs-test.md
   ├─ map-orientation-test.md
   └─ commands-test.md
```

### 4.1 Key File Responsibilities

- `index.html` – Single-page UI scaffold; includes all root containers (top bar, panels, canvases, map, video).  
- `css/main.css` – Global styles and base theme (black/white + accent colors).  
- `css/layout.css` – Grid/Flex layout definitions for dashboard sections.  
- `js/main.js` – App entry point; initializes modules, wiring, and event listeners.  
- `js/core/eventBus.js` – Lightweight event bus for propagating telemetry updates and command responses.  
- `js/core/telemetryParser.js` – Parsing of raw telemetry frames into structured objects.  
- `js/core/errorCode.js` – Logic for computing and updating the 4-digit error code system.

---

## 5. Module-Level Architecture

### 5.1 Connection Layer

- **serialManager.js**
  - Handles Web Serial API interactions (port selection, open/close, read loop, error handling).[web:11][web:19]  
  - Emits `telemetry:rawPacket` events.

- **websocketManager.js**
  - Optional WebSocket integration for use with server-relayed telemetry.  
  - Emits `telemetry:rawPacket` events.

### 5.2 Telemetry Core

- **telemetryParser.js**
  - Accepts raw packet strings/binary from connection layer.  
  - Produces `TelemetryPacket` objects with fields such as altitude, pressure, temperature, descentRate, batteryVoltage, gpsLat, gpsLon, roll, pitch, yaw, separationStatus, parachuteStatus, etc.  
  - Emits `telemetry:parsed` events.

- **telemetryStore.js**
  - Maintains in-memory history of telemetry packets (for graphs and logging).  
  - Provides APIs for query and export.

- **errorCode.js**
  - Computes the four-digit error code based on latest telemetry values.  
  - Emits `telemetry:errorCodeUpdated` events.

### 5.3 UI Modules

- **topBar.js**
  - Renders and manages Start/Stop telemetry, Export CSV, Export Graph, Sync PC Time, Reset Packet controls.  

- **missionControl.js**
  - Provides UI for sending Manual Separation, Emergency Parachute, Redundant Activation commands.  
  - Talks to `serialManager.js` / `websocketManager.js` for command transmission and listens to telemetry acknowledgments.

- **telemetryPanel.js**
  - Displays container and payload telemetry values, labels, and units.  
  - Subscribes to `telemetry:parsed` events.

- **statusIndicators.js**
  - Renders error code digits and mission status indicators (color-coded).  
  - Subscribes to `telemetry:errorCodeUpdated`.

### 5.4 Visualization Modules

- **graphs submodules (altitudeGraph.js, etc.)**
  - Initialize Chart.js charts and update datasets based on telemetry history.  
  - Subscribes to `telemetry:parsed` or `telemetryStore` updates.

- **gpsMap.js**
  - Initializes Leaflet map.  
  - Updates marker position and path polyline on new GPS coordinates.

- **horizonView.js / threeOrientation.js**
  - Renders artificial horizon or 3D orientation model.  
  - Applies Roll/Pitch/Yaw rotations from telemetry.

### 5.5 Video and Data Modules

- **videoStream.js**
  - Manages MediaDevices API calls, camera selection, and video rendering.  
  - Provides feedback on stream state and errors.

- **logger.js**
  - Appends telemetry packets into logging buffers (session-based).  

- **csvExport.js**
  - Converts logged data into CSV with proper column names and triggers download via Blob/File APIs.[web:14]  

- **graphExport.js**
  - Captures graph canvases (to image) or exports underlying data arrays.

---

## 6. Deployment Architecture

### 6.1 Local Deployment

- The entire application is static and can be run by opening `index.html` directly in a compatible browser or via a lightweight HTTP server.  
- No backend services are strictly required for standard operation; microcontroller connects via USB serial.

### 6.2 Optional Server-Based Telemetry

- For environments where Web Serial is not feasible, a server can expose telemetry via WebSocket.  
- In that case, `websocketManager.js` connects to the server, and the rest of the architecture remains unchanged (same event pipeline).

---

## 7. Design Considerations

### 7.1 Performance

- Ensure telemetry reading loop is asynchronous and does not block rendering.  
- Limit graph history window or decimate data to avoid browser performance degradation at high telemetry rates.[web:11][web:19]  

### 7.2 Extensibility

- Feature-oriented module structure enables easy addition of new parameters, graphs, or command types.  
- Telemetry format changes are handled primarily in `telemetryParser.js` and `config.js`.

### 7.3 Testing Hooks

- Provide mock telemetry generation in `mock-data` and optional simulation scripts for local debugging.  
- Allow switching between real and mock telemetry via configuration flags.

---
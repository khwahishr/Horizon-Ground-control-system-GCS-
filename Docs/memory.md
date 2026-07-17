# Horizon GCS – Project Memory & Progress Log
## File: memory.md

---

## 1. Purpose

This file is a **living project memory** for Horizon GCS.  
It tracks what has been completed, what is currently being worked on, and what is planned next so that any team member can quickly understand the project’s status.[web:51][web:60]

Rules:
- Keep entries short, factual, and time-stamped.  
- Update this file **whenever** a meaningful piece of work is started, completed, or re-scoped.  
- Treat it as the single source of truth for day-to-day progress.

---

## 2. Conventions

- Use sections for:
  - **Completed** – work that is done and merged/committed.  
  - **In Progress** – work currently being actively developed.  
  - **Upcoming** – planned work not yet started.  

- For each item, include:
  - Date (YYYY-MM-DD).  
  - Scope / file(s) touched.  
  - Short description.  

- When an item moves from **In Progress** to **Completed**, copy it into the Completed list (with updated date if needed) and remove it from In Progress.

---

## 3. Current Snapshot (Example State)

> Update this section continuously. The entries below are **examples** and should be replaced with real project status as work progresses.

### 3.1 Completed

- **2026-07-17** – `docs/prd.md`  
  - Product Requirements Document drafted for Horizon GCS (overview, users, scope, functional and technical requirements).  

- **2026-07-17** – `docs/architecture.md`  
  - Architecture document created (app flow, modules, folder structure, tech stack).  

- **2026-07-17** – `docs/rules.md`  
  - Project rules defined (what tech to use/avoid, coding standards, error handling strategy, AI usage boundaries).  

- **2026-07-17** – `docs/phases.md`  
  - Project phases broken down from requirements to final demo and submission.  

- **2026-07-17** – `docs/design.md`  
  - Design system defined (light-mode, black/white base, accent colors without blue, fonts, typography).

- **2026-07-17** – `index.html`, `css/main.css`, `css/layout.css`, `js/main.js`  
  - Phase 2 complete: Static single-page UI scaffold with all major sections (Top Bar, Container/Payload Telemetry, Mission Control, Graphs, GPS Map, Orientation, Video). CSS design tokens from design.md, 3-column CSS Grid layout, and placeholder JS wiring with error-handling hooks. Verified in browser — no blue, all panels visible, console logs clean.

- **2026-07-17** – `js/core/eventBus.js`, `js/core/telemetryParser.js`, `js/core/telemetryStore.js`, `js/core/errorCode.js`, `js/modules/connection/serialManager.js`, `js/main.js`, `index.html`  
  - Phase 3 complete: Telemetry Core & Error Code System. Implemented EventBus pub/sub, CSV telemetry parser (19-field format), in-memory telemetry store (300-packet history), 4-digit error code computation with severity classification, and Web Serial API connection manager. Rewired main.js with live UI updates for both telemetry panels, error code display with color-coded digits/badge, and connection status. Added HorizonDebug.startSimulation() and ?simulate=true auto-start for hardware-free testing. Verified end-to-end: all panel values update live, error codes transition correctly (nominal → warning → critical), Start/Stop/Reset work as expected. Zero JS errors.

- **2026-07-17** – `js/modules/graphs/*.js`, `js/modules/map/gpsMap.js`, `js/modules/orientation/horizonView.js`, `index.html`, `js/main.js`  
  - Phase 4 complete: Visualizations and Maps. Implemented 5 Chart.js line graphs with minimalist layout, auto-scaling, and descent-rate and battery threshold alerts (turning red dynamically). Built Leaflet.js tracking map using neutral OpenStreetMap tiles, custom inline non-blue SVG marker, and trajectory polyline. Created 2D Canvas cockpit attitude indicator representing Pitch and Roll rotation/shifting dynamically with central aircraft alignment. Integrated into bootstrap lifecycle and wired Reset actions. Checked in browser simulation — fully active, zero console errors, fits lightweight SPA specs.

- **2026-07-17** – `js/modules/ui/missionControl.js`, `js/modules/video/videoStream.js`, `index.html`, `js/main.js`  
  - Phase 5 complete: Mission Controls & Live Video. Created missionControl.js to wire manual separation, emergency parachute, and redundant activation commands. Implemented state machine that tracks SENT (amber), ACK (green), and TIMEOUT/FAILED (red after 5 seconds) statuses in a scrolling in-app log. Set up automatic state check against telemetry packet flags (separationStatus/parachuteStatus) and auto-acknowledgment for simulation commands. Created videoStream.js to coordinate live camera streams using browser MediaDevices APIs, including permission handling, source select dropdown, status updates, and track cleanup. Integrated into bootstrap initialization and reset flows in main.js. Verified in browser simulation — commands transition to ACK under active streams, timeout correctly when serial is disconnected, and video controls toggle correctly without console logs.

- **2026-07-17** – `js/modules/data/logger.js`, `js/modules/data/csvExport.js`, `js/modules/data/graphExport.js`, `index.html`, `js/main.js`  
  - Phase 6 complete: Data Management & Export. Created logger.js to listen to eventBus parsed packets, format, and flatten them into timestamped spreadsheet records. Created csvExport.js to parse log records into CSV files, triggering browser downloads with unique datetime naming conventions. Set up dynamic top bar notification flashes to show filename on success, or highlight failures in red status text when logs are empty. Created graphExport.js to pull the Chart.js canvas instance to download custom PNG images via base64, and export altitude dataset time-series arrays. Integrated into bootstrap, wired CSV/graph export buttons, and connected reset hooks to clear buffers. Verified downloads and empty log warnings in browser — zero errors.

### 3.2 In Progress

- (none at this time)

### 3.3 Upcoming

- **2026-07-23** – `tests/*`, `docs/*`  
  - Conduct final validation testing and compile documentation baseline.

---

## 4. Daily/Session Log

> Use this section for chronological entries (journal-style). Each entry summarizes a work session.

Template:

```markdown
## [YYYY-MM-DD] – Work Session

**Current focus file(s):** [e.g., index.html, serialManager.js]

**Completed today:**
- [short bullet list of completed tasks]

**In progress:**
- [short bullet list of tasks still being worked on]

**Notes / decisions:**
- [any architectural or design decisions, blockers, or TODOs]
```

Example:

```markdown
## 2026-07-17 – Work Session

**Current focus file(s):** docs/prd.md, docs/architecture.md, docs/rules.md, docs/phases.md, docs/design.md, docs/memory.md

**Completed today:**
- Drafted prd.md with full feature set and mission requirements.
- Defined architecture.md with modules, data flow, and folder structure.
- Wrote rules.md to constrain tech choices and AI usage.
- Created phases.md to break down project work.
- Established design.md for minimalist light-mode UI.
- Initialized memory.md as progress log template.

**In progress:**
- Planning initial index.html scaffold based on architecture and design docs.

**Notes / decisions:**
- Confirmed that Horizon GCS will be frontend-only with Web Serial/WebSocket.
- Agreed to keep UI strictly black/white with red/green (and optional yellow) accents, no blue.
```

---

## 5. How to Maintain `memory.md`

1. **Update after each meaningful commit or work session.**  
2. Keep language concise; avoid long narrative descriptions.  
3. Ensure the “Current Snapshot” section always reflects reality:
   - Move items between Completed, In Progress, Upcoming as status changes.  
4. Use this file during:
   - Team stand-ups or reviews.  
   - Academic/competition check-ins (to show progress over time).[web:51][web:53][web:60]

---

## 6. Tips

- Treat `memory.md` as a lightweight alternative to a full project status report: fast to update, easy to read.[web:51][web:55]  
- If the project grows, you can add:
  - A **changelog** section for releases.  
  - A **blockers** section to track issues delaying progress.  

---
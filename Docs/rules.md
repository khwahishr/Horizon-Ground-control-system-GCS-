# Horizon GCS – Project Rules
## File: rules.md

---

## 1. Purpose

This document defines **what to use** and **what to avoid** when designing, implementing, and documenting Horizon GCS.  
It covers coding practices, library selection, error handling, and the use of AI tools within an academic/competition context.[web:21][web:29]

---

## 2. General Principles

- Prioritize **clarity, reliability, and reproducibility** over complexity or “clever” code.  
- Favor **simple, well-structured vanilla JavaScript** and clear module boundaries.  
- Keep the UI minimalistic and mission-oriented (black/white base, limited accent colors) to resemble professional ground control stations.[web:21][web:26]  
- Any AI assistance used for this project must be transparently documented and carefully validated by human review.[web:29]

---

## 3. Technology & Library Usage

### 3.1 What to Use

- **Core Web Stack**
  - HTML5, CSS3 (Grid + Flexbox), JavaScript (ES6+).

- **Visualization & Maps**
  - **Chart.js** (or similarly lightweight charting library) for real-time graphs.  
  - **Leaflet.js** with **OpenStreetMap** tiles for GPS tracking and path visualization.[web:30]  
  - **Three.js** or a simple canvas-based artificial horizon for orientation visualization.

- **Communication & Media**
  - **Web Serial API** for direct microcontroller telemetry and command communication (preferred in supported browsers).[web:30]  
  - **WebSocket** for optional server-based telemetry if needed.  
  - **MediaDevices API** for camera selection and live video streaming.

- **Data Management & Export**
  - **Blob API / File API** for CSV and graph data/image export.  

- **Tooling**
  - Arduino IDE for firmware on the microcontroller generating dummy telemetry.  
  - Git for version control, plus simple static hosting (e.g., GitHub Pages) if required.[web:21][web:30]

### 3.2 What to Avoid

- **Heavy Frameworks (Unless Explicitly Approved)**
  - Avoid full SPA frameworks like React, Angular, Vue for this project’s base implementation.  
  - The goal is to keep Horizon GCS **framework-light**, understandable by any student team.

- **Large UI Component Libraries**
  - Avoid heavy CSS/JS UI kits (e.g., Material UI, Bootstrap with all components) that clutter the aerospace-style, minimal UI.  
  - Use only small, targeted UI helpers if absolutely necessary.

- **Unnecessary Backend Complexity**
  - Avoid building complex backend services or databases.  
  - Telemetry should primarily come via Web Serial (and optionally WebSocket), with logging handled in-browser or via file export.

- **Vendor-Locked Map/Video SDKs**
  - Avoid proprietary mapping SDKs if they complicate deployment or add licensing constraints; use OpenStreetMap via Leaflet instead.[web:30]  
  - Avoid third-party video SDKs that go beyond simple browser MediaDevices.

---

## 4. Coding Standards

### 4.1 Structure & Style

- Use **modular file organization** (core, modules, utils) as defined in `architecture.md`.  
- Follow consistent naming:
  - Use `camelCase` for variables and functions.  
  - Use `PascalCase` for classes and constructor functions.  
  - Use descriptive names for telemetry fields (`altitudeMeters`, `batteryVoltage`, `gpsLatitude`).

- Keep functions short and focused; avoid deeply nested callbacks by using Promises/async/await where appropriate.  
- Document module responsibilities at the top of each file with two–three lines of comments.

### 4.2 Telemetry and Commands

- Define a clear telemetry schema (packet format) and command schema; document them in `api.md`.  
- Parsing logic must handle:
  - Missing fields.  
  - Malformed packets.  
  - Version changes (e.g., optional fields) gracefully, with fallbacks or defaults.

- Commands to the microcontroller must:
  - Be structured (e.g., `CMD|TYPE|PARAMS|CRC` pattern).  
  - Have unique identifiers for mapping responses to UI status.

---

## 5. Error Handling Rules

### 5.1 General Error Handling

- Never silently swallow errors – every error should either:
  - Be logged (console or in-app debug panel).  
  - Be surfaced to the user via non-intrusive status messages (e.g., “Serial connection lost. Retrying…”).[web:27]  

- Use **try/catch** around:
  - Web Serial connection open/close operations.  
  - WebSocket initialization and message parsing.  
  - MediaDevices getUserMedia calls.

- Differentiate between:
  - **Recoverable errors** (temporary connection loss, malformed packet) → show warnings and attempt reconnection or continue with best-effort data.  
  - **Non-recoverable errors** (no serial ports, permission denied repeatedly) → show clear error and instructions for the user.

### 5.2 Telemetry Errors

- If a telemetry packet is invalid:
  - Ignore the packet for graph updates but log an error.  
  - Do not update critical indicators with partial/wrong data.  

- If GPS data is missing:
  - Set GPS availability digit to 1 and show a warning in the UI.  
  - Keep the last known GPS position until new valid data arrives.

- If descent rate is outside safe range:
  - Set the first digit of error code to 1.  
  - Highlight descent rate value in red; optionally show a short text warning.

### 5.3 Connection Errors

- Implement **basic retry logic** for Web Serial/WebSocket:
  - On connection drop, attempt limited reconnection attempts with delay.  
  - Inform user while retrying; allow manual re-start.

- For MediaDevices:
  - If camera access fails, show an explicit message (e.g., permission denied, no camera) and fall back to a “No video” placeholder.

### 5.4 UI Error States

- Use consistent UI patterns:
  - Red status badges for critical faults.  
  - Yellow for warnings or marginal conditions.  
  - Neutral/green for normal operation.

- Avoid generic “Something went wrong” messages; specify the subsystem:
  - “Telemetry stream error: cannot read from serial port.”  
  - “Video error: camera not available.”

---

## 6. Boundaries for AI Use

### 6.1 Allowed Uses of AI

- AI tools (e.g., Perplexity, Copilot) may be used for:
  - Initial scaffolding of documentation (PRD, architecture, rules).  
  - Boilerplate code inspiration (e.g., Chart.js initialization, Leaflet setup).  
  - Language polishing of comments and docs.

- Any AI-generated code or text must:
  - Be **reviewed, tested, and edited** by the student team.  
  - Be compatible with the project’s minimalistic architecture and technology rules.[web:29]

### 6.2 Prohibited / Restricted Uses

- Do not:
  - Treat AI-generated telemetry or command logic as authoritative without verification.  
  - Use AI to produce complete modules without understanding them (this is an academic learning project).  
  - Use AI to generate content that violates licensing or copyright (e.g., copying proprietary SDK examples).

- AI must not:
  - Be used to circumvent academic integrity rules or submission guidelines.  
  - Be used to fabricate data, results, or “mission logs” that are reported as real experiments.[web:29]

### 6.3 Transparency & Documentation

- Document AI usage in project docs (e.g., in `docs/ai_usage.md`), including:
  - Which parts (files/sections) were initially generated or heavily assisted by AI.  
  - How they were reviewed and modified by the team.

- The team remains fully responsible for:
  - Technical correctness (telemetry handling, commands, error logic).  
  - Safety, reliability, and ethics of mission operations simulated in Horizon GCS.[web:29]

---

## 7. Testing & Quality Rules

### 7.1 Testing Expectations

- For each major subsystem (telemetry, graphs, map, orientation, video, commands), define manual test scenarios as in `tests/` docs.  
- Simulate faults intentionally:
  - Out-of-range descent rates.  
  - GPS dropouts.  
  - Command failures or timeouts.

- Check that:
  - Error code digits update correctly.  
  - UI states reflect real telemetry.  
  - Data exports contain consistent, readable values.

### 7.2 Performance & Resource Use

- Avoid unnecessary DOM reflows and heavy animations.  
- Limit chart data window or decimate older points to maintain performance.  
- Reuse objects and avoid tight polling loops; rely on event-driven handling wherever possible.[web:21][web:27]

---

## 8. UI & UX Rules

- Maintain a **single-page layout** with clearly grouped sections (top bar, telemetry, graphs, map, orientation, video).  
- Avoid clutter: no excessive widgets, pop-ups, or animations.  
- Use color-coded indicators sparingly and meaningfully, focusing on mission status and faults.  
- Ensure labels are short, descriptive, and consistent across panels.

---

## 9. Governance

- Any deviation from these rules (e.g., introducing a framework or new library) must be:
  - Justified in `docs/decision-log.md`.  
  - Reviewed by the supervising faculty or team lead.

- Rules may evolve, but changes must be:
  - Versioned and documented in this file.  
  - Communicated to all team members before implementation.

---
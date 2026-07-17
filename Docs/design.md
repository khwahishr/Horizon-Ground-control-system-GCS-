# Horizon GCS – Design System
## File: design.md

---

## 1. Design Goals

Horizon GCS should feel like a **professional, minimalist mission dashboard** that is easy to scan under time pressure and friendly for student use.  
The design language focuses on simplicity: light-mode base, strong black/white contrast, very limited accent colors, and clear typography for telemetry and graphs.[web:41][web:45][web:47]

Key goals:
- High **readability** for telemetry values, graphs, and mission status.  
- Minimal visual noise (no decorative elements, gradients, or complex backgrounds).  
- Clear visual hierarchy using typography, spacing, and simple color accents.

---

## 2. Color & Theme

### 2.1 Mode

- **Primary mode:** Light mode.  
- Backgrounds are light, with black/near-black text and minimal accent colors for status and highlights.[web:47][web:50]

### 2.2 Core Palette (No Blues)

- **Backgrounds**
  - Main page background: `#F5F5F5` (light neutral gray).  
  - Panel/card background: `#FFFFFF` (white).  

- **Text**
  - Primary text: `#111111` (almost black).  
  - Secondary text / labels: `#444444` (dark gray).  
  - Disabled/low-priority text: `#888888` (medium gray).

- **Borders & Dividers**
  - Panel borders: `#DDDDDD` (light gray).  
  - Divider lines between sections: `#E0E0E0`.

### 2.3 Accent Colors (No Blue Shades)

Use **1–2 accent colors** only, primarily for status indicators and critical UI elements, and keep them consistent.[web:45][web:47]

Recommended accent set:

- **Accent 1 – Alert / Error**
  - Red: `#D32F2F` (critical faults, error code digits, emergency buttons).  

- **Accent 2 – Success / Active**
  - Green: `#388E3C` (normal OK states, successful commands, connected status).  

Optional subtle warning tint (if needed):
- Amber/Yellow: `#FBC02D` (warnings, marginal conditions).

Rules:
- Use accents **sparingly**, only where they convey critical status (error, warning, success).  
- Do not introduce any **blue** or blue-derived tints (no blue buttons, links, charts, or highlights).

### 2.4 Section-Level Color Usage

- **Top Control Bar**
  - Background: white `#FFFFFF`.  
  - Text/icons: black/dark gray.  
  - Start/Stop and Export buttons:
    - Start: green border/text when active.  
    - Stop: red border/text when active.  

- **Telemetry Panels**
  - Background: white.  
  - Values: black text.  
  - Critical values (e.g., out-of-range descent rate) in red; warnings in amber; normal in green or black.

- **Error Code Display**
  - Code digits: large black text.  
  - Overall status badge:
    - Normal (`0000`): green outline/text.  
    - Warning (some non-critical digits `1`): amber outline/text.  
    - Critical (descent rate or emergency parachute `1`): red outline/text.

- **Graphs**
  - Graph background: white or light gray.  
  - Lines:
    - Altitude: dark gray or black.  
    - Other parameters: monochrome variations (gray scale) where possible; use red/green sparingly for emphasis.

- **Map & Orientation**
  - Map: default Leaflet background (light-neutral tile).  
  - Marker and path:
    - Marker: dark gray or black.  
    - Path: dark gray; highlight current point with accent color if needed.
  - Orientation visualization:
    - Keep base elements neutral (gray/black); use red/green only for extremes or error indicators.

---

## 3. Fonts

### 3.1 Font Families

Use a **clean, widely available sans-serif** font suitable for technical dashboards.[web:42][web:46][web:49]

Recommended stack:

```css
font-family: "Roboto", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

- **Roboto** or **Inter** as primary for modern readability and numeric clarity.  
- System fallback fonts ensure consistent rendering across OSes.

### 3.2 Font Weights

- Headings: `600` (semi-bold).  
- Section titles and panel headers: `500`.  
- Body text and labels: `400`.  
- Numeric values and telemetry metrics: `400` or `500` for emphasis.

Avoid using very heavy weights (700–900) except for rare critical labels (e.g., “EMERGENCY”) to prevent visual noise.

---

## 4. Typography & Hierarchy

### 4.1 Base Typography Scale

Define a small, consistent scale across the dashboard:[web:44][web:49]

- **Root font size:** `16px`.  

Suggested sizes:
- H1 (page title, e.g., “Horizon GCS”): `24px`, semi-bold.  
- H2 (section headers, e.g., “Telemetry”, “Graphs”): `20px`, semi-bold.  
- H3 (panel titles, e.g., “Payload Telemetry”): `18px`, medium.  
- Body text: `14–16px`, regular.  
- Small labels (units, legends): `12–13px`, regular.  
- Key numeric values: `16–18px`, medium (to stand out without being oversized).

### 4.2 Numeric Presentation

Telemetry dashboards are number-heavy; ensure numeric clarity:[web:46][web:49]

- Use monospaced or tabular figures for critical numeric values where possible (e.g., `font-feature-settings: "tnum" 1;` or monospaced font for digits).  
- Align numbers **right** in tables/panels to support easy scanning.  
- Show units (e.g., `m`, `m/s`, `°C`, `V`) in smaller text next to values.

### 4.3 Text Styles & Alignment

- Section titles (e.g., “Container Telemetry”) left-aligned, semi-bold.  
- Values and labels:
  - Label: smaller, gray (`#666666`), e.g., “Altitude”.  
  - Value: larger, darker (black), e.g., `812 m`.  

- Graph axis labels:
  - Use short, clear names (e.g., “Altitude (m)”).  
  - Keep font size around `12px–13px` to avoid clutter.

### 4.4 Spacing & Layout Rules

Minimalism depends heavily on spacing:[web:45][web:47][web:50]

- Use consistent spacing:
  - `8px` for tight grouping within a component.  
  - `16px` for spacing between elements in a panel.  
  - `24px` for separation between panels/sections.

- Avoid:
  - Crowding too many values into one panel.  
  - Overlapping labels or axes.  
  - Large decorative margins that consume valuable space.

---

## 5. UI Components & Micro-Interactions

### 5.1 Buttons

- Shape: simple rectangles with slightly rounded corners (`border-radius: 4px`).  
- Default state:
  - Background: white.  
  - Border: `#CCCCCC`.  
  - Text: black.

- Primary action (e.g., Start Telemetry):
  - Border and text in green accent when active.  

- Danger actions (e.g., Emergency Parachute):
  - Border and text in red.  

Avoid gradients, glows, or heavily stylized buttons; keep interactions clear and functional.

### 5.2 Cards / Panels

- Use simple panels with:
  - White background.  
  - Light gray border.  
  - Header area with slightly darker text.  

- Avoid:
  - Drop shadows beyond a very subtle (`box-shadow: 0 1px 3px rgba(0,0,0,0.08)` if needed).  
  - Background images or textures.

### 5.3 Status Indicators

- Represent status via:
  - Small badges or pills next to labels.  
  - Simple colored dots (`8–10px`) with text (“OK”, “WARN”, “FAULT”).  

- Example:
  - Green dot + “Connected”.  
  - Amber dot + “GPS Weak”.  
  - Red dot + “Telemetry Lost”.

---

## 6. Accessibility & Readability

- Maintain **sufficient contrast**:
  - Text on white/light backgrounds must meet WCAG contrast guidelines (e.g., dark gray vs white).[web:47][web:49]  
- Avoid relying *only* on color:
  - Combine color with text labels and icons for critical states.  
- Consider color-blind users:
  - Use shape or text-coded status along with red/green/yellow.  

Font sizes and spacing must be large enough for comfortable reading on typical laptop screens used in labs/classrooms.

---

## 7. Minimalism Rules (What to Avoid)

To keep Horizon GCS simple and mission-focused:[web:45][web:47][web:48]

- **Avoid:**
  - Any shade or tint of **blue** (no blue links, buttons, charts, or accents).  
  - Gradients, heavy shadows, neon colors, or textured backgrounds.  
  - Animated backgrounds or decorative illustrations.  
  - Overuse of icons; only use icons where they genuinely clarify an action (e.g., play/stop).  
  - Excessive typography variations (max 2 weights per section: regular and semi-bold).

- **Limit:**
  - Color usage to a few key places (status, key actions).  
  - Number of visible KPIs per panel to avoid cognitive overload.

---

## 8. Implementation Notes

- Centralize color and typography tokens in `css/theme.css` for easy tuning.  
- Define CSS utility classes (`.text-muted`, `.value-highlight`, `.status-ok`, `.status-fault`) to keep markup clean.  
- Validate the design by:
  - Printing or screenshotting the dashboard and checking if critical mission status is visible at a glance.  
  - Testing under different ambient lighting conditions on standard monitors.

---
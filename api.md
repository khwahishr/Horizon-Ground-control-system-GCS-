# Horizon GCS – API and Protocol Specification
## File: api.md

This document defines the interface and protocols between the Ground Control Software (GCS) and the CanSat microcontroller/telemetry transmitter.

---

## 1. Telemetry Packet Schema

Telemetry data is streamed in comma-separated value (CSV) formats over Web Serial or WebSockets. Each line represents a single telemetry packet terminated by a newline character (`\n`).

### Packet Format (CSV)
```
TEAM_ID,MISSION_TIME,PACKET_COUNT,PACKET_TYPE,ALTITUDE,PRESSURE,TEMPERATURE,DESCENT_RATE,BATTERY_VOLTAGE,GPS_LAT,GPS_LON,GPS_ALT,PAYLOAD_TEMP,PAYLOAD_ALT,SEPARATION_STATUS,PARACHUTE_STATUS,ROLL,PITCH,YAW
```

### Field Definitions

| Index | Field Name | Data Type | Expected Range / Units | Description |
|---|---|---|---|---|
| **0** | `TEAM_ID` | String | e.g. `TEAM01` | Unique identifier for the CanSat mission team. |
| **1** | `MISSION_TIME` | Float | Seconds | Mission relative time, formatted with one decimal place. |
| **2** | `PACKET_COUNT` | Integer | Counter | Sequential packet count to identify connection drops. |
| **3** | `PACKET_TYPE` | String | `TLM` | Identifies packet content (e.g. TLM for general telemetry). |
| **4** | `ALTITUDE` | Float | Meters (m) | Calculated height from pressure sensor relative to launch point. |
| **5** | `PRESSURE` | Float | hPa | Ambient atmospheric pressure from BMP280/similar sensor. |
| **6** | `TEMPERATURE` | Float | °C | Ambient container temperature. |
| **7** | `DESCENT_RATE` | Float | m/s | Calculated descent speed (safe bounds: `8.0` to `10.0` m/s). |
| **8** | `BATTERY_VOLTAGE` | Float | Volts (V) | Main battery voltage (alert threshold: `< 3.5` V). |
| **9** | `GPS_LAT` | Float | Degrees (°) | Latitude coordinate (6 decimal places). |
| **10** | `GPS_LON` | Float | Degrees (°) | Longitude coordinate (6 decimal places). |
| **11** | `GPS_ALT` | Float | Meters (m) | GPS altitude above sea level. |
| **12** | `PAYLOAD_TEMP` | Float | °C | Secondary temperature sensor located on the payload structure. |
| **13** | `PAYLOAD_ALT` | Float | Meters (m) | Altitude from payload-mounted barometer. |
| **14** | `SEPARATION_STATUS` | Integer | `0` or `1` | separation flag: `0` = not separated, `1` = separated successfully. |
| **15** | `PARACHUTE_STATUS` | Integer | `0` or `1` | Parachute flag: `0` = inactive, `1` = emergency parachute activated. |
| **16** | `ROLL` | Float | Degrees (°) | Payload roll angle (from orientation IMU sensor). |
| **17** | `PITCH` | Float | Degrees (°) | Payload pitch angle (from orientation IMU sensor). |
| **18** | `YAW` | Float | Degrees (°) | Payload yaw angle (from orientation IMU sensor). |

---

## 2. Command Protocol

Commands are sent from the GCS browser user interface to the microcontroller. The command strings are sent as text terminated by a newline (`\n`) at a speed of 9600 baud.

### Command Format
`CMD,COMMAND_NAME`

### Standard GCS Commands

| Command | String Frame | Description | Confirmed By |
|---|---|---|---|
| **Manual Separation** | `CMD,SEPARATION\n` | Manually triggers the separation mechanism of the payload from the container. | `SEPARATION_STATUS === 1` in telemetry. |
| **Emergency Parachute** | `CMD,PARACHUTE\n` | Manually deploys the emergency parachute. | `PARACHUTE_STATUS === 1` in telemetry. |
| **Redundant Activation** | `CMD,REDUNDANT\n` | Triggers a backup circuit for backup functions. | Instant UI auto-acknowledgment. |

---

## 3. Parsing and Error Protocol

1. **Length Verification**: Incoming telemetry lines with fewer than 19 fields are discarded.
2. **Missing Sensor Fields**: Missing values should be sent as empty fields in the CSV string (e.g. `,,`). The GCS parser will capture these as `null`, maintaining the visual indicators as `—` without raising exceptions.
3. **Invalid Lat/Lon Coordinates**: GPS fields registering `0` or `null` are treated as "unacquired" signals. GCS status flags turn to GPS warning state but preserve the last known path position.

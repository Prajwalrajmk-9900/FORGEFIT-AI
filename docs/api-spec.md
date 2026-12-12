# ForgeFit AI — REST API Documentation (v1)

## Base URL
`http://localhost:4000/api/v1`

---

## Endpoints Summary

### 1. System Health Status
- **Method**: `GET`
- **Path**: `/health`
- **Response**:
```json
{
  "status": "ONLINE",
  "system": "ForgeFit Neural Engine v3.4",
  "latencyMs": 12,
  "nodesActive": 34,
  "timestamp": "2026-07-28T14:17:00.000Z"
}
```

---

### 2. Live Telemetry Stream
- **Method**: `GET`
- **Path**: `/telemetry/stream`
- **Query Parameters**:
  - `rpe` (number, e.g., 8.5)
  - `sleep` (number, e.g., 7.5)
  - `goal` (string: `hypertrophy` | `power` | `metabolic`)
- **Response**:
```json
{
  "success": true,
  "telemetry": {
    "cnsReadiness": 94,
    "targetVolumeKg": 19800,
    "heartRateBpm": 164,
    "hrvScoreMs": 79,
    "barVelocityTarget": "0.65 m/s (TUT)",
    "cnsStatus": "Optimal Hypertrophy Zone"
  }
}
```

---

### 3. AI Workout Generator
- **Method**: `POST`
- **Path**: `/workouts/generate`
- **Body**:
```json
{
  "prompt": "45-min Posterior Chain focus",
  "targetGoal": "hypertrophy",
  "cnsCapacity": 88
}
```

---

### 4. Biometrics Recalibration
- **Method**: `POST`
- **Path**: `/biometrics/recalibrate`
- **Body**:
```json
{
  "rpe": 8.5,
  "sleepHours": 7.5,
  "goal": "hypertrophy"
}
```

---

### 5. Trial Activation
- **Method**: `POST`
- **Path**: `/trial/activate`
- **Body**:
```json
{
  "name": "Alex Mercer",
  "email": "alex@athlete.com",
  "goal": "hypertrophy"
}
```

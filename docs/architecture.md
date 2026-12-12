# ForgeFit AI — System Architecture Specification

## Overview

ForgeFit AI is an end-to-end neural fitness platform combining on-device computer vision motion tracking, autonomic nervous system telemetry ingestion, real-time workout synthesis, and gram-precision nutritional recalibration.

```
                  ┌─────────────────────────────────────────┐
                  │    Biometric Wearables (Watch/Garmin)   │
                  └────────────────────┬────────────────────┘
                                       │ Real-time HRV Stream
                                       ▼
┌──────────────────────┐    ┌───────────────────────────────────┐    ┌────────────────────────┐
│  On-Device Camera    ├────► ForgeFit Neural Engine v3.4       ├────► Dynamic Workout Plan  │
│  (60 FPS Kinematics) │    │  (WebGPU / On-Device Inference)   │    │  & Macro Target Matrix │
└──────────────────────┘    └───────────────────────────────────┘    └────────────────────────┘
```

---

## Core Subsystems

### 1. Computer Vision Kinematic Subsystem
- **Framerate**: 60 FPS local camera processing.
- **Landmark Nodes**: 34 skeletal joints tracked in real-time.
- **Metrics Calculated**: Bar path velocity ($m/s$), eccentric/concentric tempo, knee/hip flexion angle ($\theta$), and inertia acceleration ($a$).

### 2. Metabolic HRV Load Balancer
- **Data Sources**: Apple HealthKit, Garmin Connect API, WHOOP BLE stream.
- **Algorithm**: Evaluates rolling 7-day Root Mean Square of Successive Differences ($rMSSD$) against baseline.
- **Dynamic Action**: Automatically adjusts set load ($\pm 5\%$) or rest intervals based on autonomic nervous strain.

### 3. Gram-Precision Macro Matrix
- Calculates active mechanical energy expenditure (Kilojoules) dynamically per set to determine exact glycogen replenishment targets.

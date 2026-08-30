import { PotholeEvent, SensorReading } from '../types/ride';

/**
 * Thresholds calibrated for typical smartphone-on-vehicle scenarios.
 * Accelerometer values are in g-force (gravity units).
 * Gyroscope values are in rad/s.
 */
const THRESHOLDS = {
  /** Minimum vertical impact (Z-axis) to consider a pothole event */
  VERTICAL_IMPACT_G: 0.25 ,
  /** Minimum total phone rotation accompanying an impact */
  GYROSCOPE_MAGNITUDE_SPIKE: 0.8,
  /** Below this speed (km/h) we ignore events (e.g. bumping phone while parked) */
  MIN_SPEED_KMH: 5,
  /** Cooldown between consecutive detections (ms) to avoid duplicate events */
  COOLDOWN_MS: 1500,
};

let lastDetectionTime = 0;

/**
 * Analyses a single sensor snapshot and returns a PotholeEvent if
 * the reading satisfies the combined threshold rules, otherwise null.
 *
 * Rules:
 *   1. Vehicle speed must exceed MIN_SPEED_KMH.
 *   2. Gravity-compensated Z-axis acceleration must exceed the impact threshold.
 *   3. Total gyroscope rotation must exceed the rotation threshold.
 *   4. Cooldown period must have elapsed since last detection.
 *
 * Severity is classified by the magnitude of the Z impact.
 */
export function detectPothole(
  reading: SensorReading,
  latitude: number,
  longitude: number,
  speedKmh: number
): PotholeEvent | null {
  const now = Date.now();

  if (speedKmh < THRESHOLDS.MIN_SPEED_KMH) return null;
  if (now - lastDetectionTime < THRESHOLDS.COOLDOWN_MS) return null;

  const absVerticalImpact = Math.abs(reading.verticalAccelerationZ);
  const gyroscopeMagnitude = reading.gyroscopeMagnitude;

  if (
    absVerticalImpact < THRESHOLDS.VERTICAL_IMPACT_G ||
    gyroscopeMagnitude < THRESHOLDS.GYROSCOPE_MAGNITUDE_SPIKE
  ) return null;

  lastDetectionTime = now;

  // Classify severity by Z magnitude
  let severity: PotholeEvent['severity'];
  if (absVerticalImpact >= 1.0) severity = 'high';
  else if (absVerticalImpact >= 0.5) severity = 'medium';
  else severity = 'low';

  return {
    latitude,
    longitude,
    severity,
    sensorData: {
      accelerometerZ: reading.accelerometerZ,
      gyroscopeX: reading.gyroscopeX,
      verticalAccelerationZ: reading.verticalAccelerationZ,
      gyroscopeMagnitude,
      speed: speedKmh,
    },
    timestamp: now,
  };
}

/** Reset cooldown — call when a ride stops */
export function resetDetector() {
  lastDetectionTime = 0;
}

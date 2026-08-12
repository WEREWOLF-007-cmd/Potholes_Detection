import { useState, useEffect, useRef } from 'react';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { SensorReading } from '../types/ride';

const SENSOR_INTERVAL_MS = 100; // 10 readings/sec
const GRAVITY_FILTER_ALPHA = 0.9;

export const useSensors = (active: boolean) => {
  const [reading, setReading] = useState<SensorReading | null>(null);
  const accelRef = useRef({ x: 0, y: 0, z: 0 });
  const gyroRef  = useRef({ x: 0, y: 0, z: 0 });
  const gravityZRef = useRef(0);
  const gravityInitializedRef = useRef(false);

  useEffect(() => {
    if (!active) return;

    Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    Gyroscope.setUpdateInterval(SENSOR_INTERVAL_MS);

    const accelSub = Accelerometer.addListener((data) => {
      accelRef.current = data;
      if (!gravityInitializedRef.current) {
        gravityZRef.current = data.z;
        gravityInitializedRef.current = true;
        return;
      }
      // Remove the slowly changing gravity component. This makes Z-axis
      // impacts detectable even though the accelerometer constantly reports ~1g.
      gravityZRef.current =
        GRAVITY_FILTER_ALPHA * gravityZRef.current +
        (1 - GRAVITY_FILTER_ALPHA) * data.z;
    });

    const gyroSub = Gyroscope.addListener((data) => {
      gyroRef.current = data;
      const gyroscopeMagnitude = Math.hypot(data.x, data.y, data.z);
      // Merge latest accel + gyro into one reading
      setReading({
        accelerometerX: accelRef.current.x,
        accelerometerY: accelRef.current.y,
        accelerometerZ: accelRef.current.z,
        verticalAccelerationZ: accelRef.current.z - gravityZRef.current,
        gyroscopeX: gyroRef.current.x,
        gyroscopeY: gyroRef.current.y,
        gyroscopeZ: gyroRef.current.z,
        gyroscopeMagnitude,
        timestamp: Date.now(),
      });
    });

    return () => {
      accelSub.remove();
      gyroSub.remove();
      gravityInitializedRef.current = false;
    };
  }, [active]);

  return reading;
};

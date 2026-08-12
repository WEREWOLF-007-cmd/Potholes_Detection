import { useState, useRef, useCallback, useEffect } from 'react';
import { Vibration } from 'react-native';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import { useSensors } from './useSensors';
import { detectPothole, resetDetector } from '../utils/potholeDetector';
import { potholeService } from '../services/potholeService';
import { ActiveRide, PotholeEvent, RoutePoint } from '../types/ride';
import { useSettings } from '../context/SettingsContext';
import { Pothole } from '../types/pothole';

const GPS_INTERVAL_MS = 2000;  // GPS update every 2s during ride

const INITIAL_STATS = { duration: 0, distance: 0, avgSpeed: 0, maxSpeed: 0, potholeCount: 0 };

/** Haversine distance in km between two GPS coordinates */
function haversineKm(a: RoutePoint, b: RoutePoint): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const sin2 =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.latitude * Math.PI) / 180) *
      Math.cos((b.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(sin2), Math.sqrt(1 - sin2));
}

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radius of the earth in m
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const useRide = () => {
  const { settings } = useSettings();
  const [ride, setRide] = useState<ActiveRide>({
    startTime: 0,
    route: [],
    stats: { ...INITIAL_STATS },
    isActive: false,
  });
  const [detectedPotholes, setDetectedPotholes] = useState<PotholeEvent[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const rideRef      = useRef(ride);
  const timerRef     = useRef<ReturnType<typeof setInterval> | null>(null);
  const gpsSubRef    = useRef<Location.LocationSubscription | null>(null);
  const currentSpeedRef = useRef(0);
  const currentPosRef   = useRef<{ latitude: number; longitude: number } | null>(null);
  const nearbyPotholesRef = useRef<Pothole[]>([]);
  const warnedPotholeIdsRef = useRef<Set<string>>(new Set());

  rideRef.current = ride;

  // ── Sensor hook ──────────────────────────────────────────────────────────
  const sensorReading = useSensors(ride.isActive);

  // ── Pothole detection on each sensor reading ─────────────────────────────
  useEffect(() => {
    if (!sensorReading || !ride.isActive || !currentPosRef.current) return;

    const speedKmh = (currentSpeedRef.current ?? 0) * 3.6;
    const { latitude, longitude } = currentPosRef.current;

    const event = detectPothole(sensorReading, latitude, longitude, speedKmh);
    if (!event) return;

    setDetectedPotholes((prev) => [...prev, event]);
    setRide((prev) => ({
      ...prev,
      stats: { ...prev.stats, potholeCount: prev.stats.potholeCount + 1 },
    }));

    // Upload to backend (fire-and-forget)
    potholeService.create(event).catch(console.warn);
  }, [sensorReading, ride.isActive]);

  // ── GPS subscription ──────────────────────────────────────────────────────
  const startGPS = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    gpsSubRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: GPS_INTERVAL_MS, distanceInterval: 5 },
      (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        const speedMs = speed ?? 0;
        currentSpeedRef.current = speedMs;
        currentPosRef.current = { latitude, longitude };

        // Fetch nearby potholes if not loaded yet
        if (nearbyPotholesRef.current.length === 0) {
          potholeService.getNearby(latitude, longitude, 5)
            .then(res => {
              if (res && res.potholes) {
                nearbyPotholesRef.current = res.potholes;
              }
            })
            .catch(console.warn);
        }

        // Proximity Warning Check
        if (settings.notificationsEnabled && nearbyPotholesRef.current.length > 0) {
          nearbyPotholesRef.current.forEach((pothole) => {
            const dist = getDistanceMeters(
              latitude,
              longitude,
              pothole.location.latitude,
              pothole.location.longitude
            );
            if (dist <= 50 && !warnedPotholeIdsRef.current.has(pothole._id)) {
              warnedPotholeIdsRef.current.add(pothole._id);
              if (settings.vibrationEnabled) {
                Vibration.vibrate([0, 500, 200, 500]);
              }
              if (settings.voiceAlertsEnabled) {
                Speech.speak("Warning: Pothole ahead!", { rate: 0.9 });
              }
            }
          });
        }

        const newPoint: RoutePoint = { latitude, longitude, speed: speedMs * 3.6, timestamp: Date.now() };

        setRide((prev) => {
          const route = [...prev.route, newPoint];
          const lastPoint = prev.route[prev.route.length - 1];
          const addedKm = lastPoint ? haversineKm(lastPoint, newPoint) : 0;
          const distance = prev.stats.distance + addedKm;
          const maxSpeed = Math.max(prev.stats.maxSpeed, newPoint.speed);
          const avgSpeed = route.length > 1
            ? route.reduce((sum, p) => sum + p.speed, 0) / route.length
            : newPoint.speed;

          return { ...prev, route, stats: { ...prev.stats, distance, maxSpeed, avgSpeed } };
        });
      }
    );
  }, [settings]);

  // ── Timer ─────────────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  // ── Public API ────────────────────────────────────────────────────────────
  const startRide = useCallback(async () => {
    setElapsedSeconds(0);
    setDetectedPotholes([]);
    nearbyPotholesRef.current = [];
    warnedPotholeIdsRef.current = new Set();
    setRide({ startTime: Date.now(), route: [], stats: { ...INITIAL_STATS }, isActive: true });
    resetDetector();
    await startGPS();
    startTimer();
  }, [startGPS, startTimer]);

  const stopRide = useCallback((): ActiveRide => {
    stopTimer();
    gpsSubRef.current?.remove();
    const finalRide = { ...rideRef.current, isActive: false };
    setRide(finalRide);
    return finalRide;
  }, [stopTimer]);

  return { ride, elapsedSeconds, detectedPotholes, startRide, stopRide, sensorReading };
};

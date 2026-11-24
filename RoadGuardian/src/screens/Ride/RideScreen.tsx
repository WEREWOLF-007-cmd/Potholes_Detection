import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  useColorScheme, Alert, StatusBar, Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useRide } from '@/hooks/useRide';
import { rideService } from '@/services/rideService';
import { Colors, Spacing } from '@/constants/theme';

// ── Helpers ──────────────────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
const formatTime = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
const severityColor = (s: string) => ({ low: '#FF9500', medium: '#FF6B00', high: '#FF3B30' }[s] ?? '#FF9500');
const severityEmoji = (s: string) => ({ low: '🟡', medium: '🟠', high: '🔴' }[s] ?? '🟡');
const severityVoice = (s: string) => ({ 
  low: 'Low severity pothole ahead', 
  medium: 'Medium severity pothole ahead', 
  high: 'Warning! High severity pothole ahead!' 
}[s] ?? 'Pothole ahead');

// Haptic patterns for each severity
const hapticPatterns = {
  low: [0, 100],                    // Single short buzz
  medium: [0, 100, 100, 100],       // Double buzz
  high: [0, 200, 100, 200, 100, 200], // Triple long buzz - urgent!
};

// ── Voice Alert System ─────────────────────────────────────────────────────────
const speak = (message: string, priority: 'low' | 'medium' | 'high' = 'high') => {
  // Stop any current speech
  Speech.stop();
  
  Speech.speak(message, {
    language: 'en-IN', // Indian English
    pitch: priority === 'high' ? 1.2 : 1.0,
    rate: priority === 'high' ? 0.9 : 1.0,
    volume: 1.0,
    onDone: () => {},
    onError: (e) => console.warn('Speech error:', e),
  });
};

const triggerHaptic = (severity: string) => {
  const pattern = hapticPatterns[severity as keyof typeof hapticPatterns] || hapticPatterns.low;
  Vibration.vibrate(pattern);
};

const announcePothole = (severity: string) => {
  const message = severityVoice(severity);
  speak(message, severity === 'high' ? 'high' : 'medium');
  triggerHaptic(severity);
};

// ── Metric Card ───────────────────────────────────────────────────────────────
const Metric = ({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) => (
  <View style={styles.metric}>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
    <Text style={styles.metricUnit}>{unit}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </View>
);

// ── Pothole Alert Banner ───────────────────────────────────────────────────────
const PotholeAlert = ({ severity, onDismiss }: { severity: string; onDismiss: () => void }) => {
  const color = severityColor(severity);
  const emoji = severityEmoji(severity);
  
  useEffect(() => {
    announcePothole(severity);
  }, [severity]);
  
  return (
    <View style={[styles.alertBanner, { backgroundColor: color + '20', borderColor: color }]}>
      <View style={styles.alertContent}>
        <ThemedText style={[styles.alertEmoji, { color }]}>{emoji}</ThemedText>
        <View>
          <ThemedText style={[styles.alertTitle, { color }]}>
            {severity === 'high' ? '⚠️ HIGH SEVERITY POTHOLE!' : `${severity.toUpperCase()} Pothole Detected`}
          </ThemedText>
          <ThemedText style={styles.alertSub}>Slow down and avoid if safe</ThemedText>
        </View>
        <TouchableOpacity onPress={onDismiss} style={styles.alertDismiss} activeOpacity={0.7}>
          <Ionicons name="close" size={22} color={color} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Simple ThemedText for inline use
function ThemedText({ style, children }: { style?: any; children: React.ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  return <Text style={[{ color: theme.text }, style]}>{children}</Text>;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function RideScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const [saving, setSaving] = useState(false);
  const [activeAlert, setActiveAlert] = useState<string | null>(null);

  const { ride, elapsedSeconds, detectedPotholes, startRide, stopRide, sensorReading } = useRide();

  // Watch for new pothole detections and trigger alerts
  useEffect(() => {
    if (detectedPotholes.length > 0) {
      const latest = detectedPotholes[detectedPotholes.length - 1];
      if (latest.severity === 'high' || latest.severity === 'medium') {
        setActiveAlert(latest.severity);
        // Auto-dismiss after 5 seconds for medium, 8 for high
        setTimeout(() => setActiveAlert(null), latest.severity === 'high' ? 8000 : 5000);
      }
    }
  }, [detectedPotholes]);

  const handleStart = useCallback(async () => {
    try {
      Vibration.vibrate([0, 100, 50, 100]);
      await startRide();
    } catch {
      Alert.alert('Permission Error', 'Location access is required to start a ride.');
    }
  }, [startRide]);

  const handleStop = useCallback(async () => {
    Alert.alert('End Ride', 'Are you sure you want to stop this ride?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop',
        style: 'destructive',
        onPress: async () => {
          Vibration.vibrate([0, 200, 100, 200]);
          const finalRide = stopRide();
          setSaving(true);
          try {
            await rideService.saveRide(finalRide);
          } catch {
            /* Silently fail — ride is shown locally */
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  }, [stopRide]);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
    Speech.stop();
  }, []);

  const activeColor = ride.isActive ? '#34C759' : '#0274DF';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Active Pothole Alert ── */}
        {activeAlert && <PotholeAlert severity={activeAlert} onDismiss={dismissAlert} />}

        {/* ── Status Banner ── */}
        <View style={[styles.banner, { backgroundColor: activeColor + '18', borderColor: activeColor }]}>
          <View style={[styles.dot, { backgroundColor: activeColor }]} />
          <ThemedText style={[styles.bannerText, { color: activeColor }]}>
            {ride.isActive ? '🟢 Ride Active — Monitoring Road' : '⚪ Ready to Start'}
          </ThemedText>
        </View>

        {/* ── Timer ── */}
        <View style={[styles.timerCard, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText style={[styles.timerLabel, { color: theme.textSecondary }]}>Ride Duration</ThemedText>
          <ThemedText style={[styles.timer, { color: theme.text }]}>{formatTime(elapsedSeconds)}</ThemedText>
        </View>

        {/* ── Live Metrics ── */}
        <View style={[styles.metricsCard, { backgroundColor: theme.backgroundElement }]}>
          <Metric
            label="Distance"
            value={ride.stats.distance.toFixed(2)}
            unit="km"
            color="#0274DF"
          />
          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
          <Metric
            label="Avg Speed"
            value={ride.stats.avgSpeed.toFixed(1)}
            unit="km/h"
            color="#34C759"
          />
          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
          <Metric
            label="Max Speed"
            value={ride.stats.maxSpeed.toFixed(1)}
            unit="km/h"
            color="#FF9500"
          />
          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
          <Metric
            label="Potholes"
            value={String(ride.stats.potholeCount)}
            unit="detected"
            color="#FF3B30"
          />
        </View>

        {/* ── Sensor Live Data ── */}
        {ride.isActive && (
          <View style={[styles.sensorCard, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText style={[styles.sensorTitle, { color: theme.textSecondary }]}>
              🔬 Live Sensor Feed
            </ThemedText>
            {sensorReading ? (
              <View style={styles.sensorGrid}>
                <View style={styles.sensorCol}>
                  <ThemedText style={[styles.sensorLabel, { color: theme.textSecondary }]}>Accel (g)</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>X: {sensorReading.accelerometerX.toFixed(2)}</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>Y: {sensorReading.accelerometerY.toFixed(2)}</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>Z: {sensorReading.accelerometerZ.toFixed(2)}</ThemedText>
                </View>
                <View style={styles.sensorCol}>
                  <ThemedText style={[styles.sensorLabel, { color: theme.textSecondary }]}>Gyro (rad/s)</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>X: {sensorReading.gyroscopeX.toFixed(2)}</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>Y: {sensorReading.gyroscopeY.toFixed(2)}</ThemedText>
                  <ThemedText style={[styles.sensorValue, { color: theme.text }]}>Z: {sensorReading.gyroscopeZ.toFixed(2)}</ThemedText>
                </View>
              </View>
            ) : (
              <ThemedText style={[styles.sensorHint, { color: theme.textSecondary }]}>
                Initializing sensors...
              </ThemedText>
            )}
            {ride.route.length > 0 && (
              <View style={styles.gpsRow}>
                <Ionicons name="location" size={14} color="#0274DF" />
                <ThemedText style={[styles.gpsText, { color: theme.textSecondary }]}>
                  {ride.route[ride.route.length - 1].latitude.toFixed(5)}, {ride.route[ride.route.length - 1].longitude.toFixed(5)}
                </ThemedText>
              </View>
            )}
          </View>
        )}

        {/* ── Detected Potholes Log ── */}
        {detectedPotholes.length > 0 && (
          <View style={{ marginBottom: Spacing.three }}>
            <ThemedText style={[styles.logTitle, { color: theme.text }]}>
              🚨 Detected Events ({detectedPotholes.length})
            </ThemedText>
            {detectedPotholes.slice(-5).reverse().map((p, i) => (
              <View
                key={i}
                style={[styles.logItem, { backgroundColor: theme.backgroundElement, borderLeftColor: severityColor(p.severity) }]}>
                <View style={{ flex: 1 }}>
                  <ThemedText style={[styles.logSeverity, { color: severityColor(p.severity) }]}>
                    {severityEmoji(p.severity)} {p.severity.toUpperCase()} POTHOLE
                  </ThemedText>
                  <ThemedText style={[styles.logCoords, { color: theme.textSecondary }]}>
                    {p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.logSpeed, { color: theme.textSecondary }]}>
                  {p.sensorData.speed.toFixed(1)} km/h
                </ThemedText>
              </View>
            ))}
          </View>
        )}

        {/* ── CTA Button ── */}
        {!ride.isActive ? (
          <TouchableOpacity style={[styles.btn, { backgroundColor: '#0274DF' }]} onPress={handleStart} activeOpacity={0.85}>
            <Ionicons name="play-circle" size={28} color="#fff" />
            <ThemedText style={styles.btnText}>▶  Start Ride</ThemedText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.btn, { backgroundColor: '#FF3B30' }]} onPress={handleStop} activeOpacity={0.85}>
            <Ionicons name="stop-circle" size={28} color="#fff" />
            <ThemedText style={styles.btnText}>{saving ? 'Saving…' : '⏹  Stop Ride'}</ThemedText>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: Spacing.four, paddingBottom: 100 },

  // Active alert banner
  alertBanner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderRadius: 16, 
    borderWidth: 2, 
    padding: 16, 
    marginBottom: Spacing.three,
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 12, 
    elevation: 6,
  },
  alertContent: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  alertEmoji: { fontSize: 32 },
  alertTitle: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  alertSub: { fontSize: 12, opacity: 0.8 },
  alertDismiss: { padding: 8 },

  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: Spacing.three },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bannerText: { fontWeight: '700', fontSize: 14 },

  timerCard: { borderRadius: 20, padding: Spacing.four, alignItems: 'center', marginBottom: Spacing.three },
  timerLabel: { fontSize: 13, marginBottom: 6 },
  timer: { fontSize: 52, fontWeight: '700', letterSpacing: 2, fontVariant: ['tabular-nums'] },

  metricsCard: { flexDirection: 'row', borderRadius: 16, padding: Spacing.three, marginBottom: Spacing.three },
  metric: { flex: 1, alignItems: 'center' },
  metricValue: { fontSize: 22, fontWeight: '700' },
  metricUnit: { fontSize: 11, color: '#888', marginTop: 2 },
  metricLabel: { fontSize: 11, color: '#888', marginTop: 1 },
  divider: { width: 1, marginHorizontal: 4 },

  sensorCard: { borderRadius: 14, padding: Spacing.three, alignItems: 'center', marginBottom: Spacing.three },
  sensorTitle: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  sensorHint: { fontSize: 12 },
  sensorGrid: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', marginBottom: 8 },
  sensorCol: { alignItems: 'center' },
  sensorLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  sensorValue: { fontSize: 12, fontFamily: 'monospace' },
  gpsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(150,150,150,0.2)', width: '100%', justifyContent: 'center' },
  gpsText: { fontSize: 12, fontWeight: '500' },

  logTitle: { fontSize: 15, fontWeight: '700', marginBottom: Spacing.two },
  logItem: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, padding: 12, marginBottom: 8, borderLeftWidth: 4 },
  logSeverity: { fontWeight: '700', fontSize: 13 },
  logCoords: { fontSize: 11, marginTop: 2 },
  logSpeed: { fontSize: 12, fontWeight: '500' },

  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    borderRadius: 18, height: 60, marginTop: Spacing.two,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
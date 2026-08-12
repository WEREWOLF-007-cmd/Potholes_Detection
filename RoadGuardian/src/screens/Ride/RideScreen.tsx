import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  useColorScheme, Alert, StatusBar, Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRide } from '@/hooks/useRide';
import { rideService } from '@/services/rideService';
import { Colors, Spacing } from '@/constants/theme';

// ── Helpers ──────────────────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
const formatTime = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
const severityColor = (s: string) => ({ low: '#FF9500', medium: '#FF6B00', high: '#FF3B30' }[s] ?? '#FF9500');

// ── Metric Card ───────────────────────────────────────────────────────────────
const Metric = ({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) => (
  <View style={styles.metric}>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
    <Text style={styles.metricUnit}>{unit}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
  </View>
);

// ── Main ──────────────────────────────────────────────────────────────────────
export default function RideScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const [saving, setSaving] = useState(false);

  const { ride, elapsedSeconds, detectedPotholes, startRide, stopRide, sensorReading } = useRide();

  const handleStart = useCallback(async () => {
    try {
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

  const activeColor = ride.isActive ? '#34C759' : '#0274DF';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Status Banner ── */}
        <View style={[styles.banner, { backgroundColor: activeColor + '18', borderColor: activeColor }]}>
          <View style={[styles.dot, { backgroundColor: activeColor }]} />
          <Text style={[styles.bannerText, { color: activeColor }]}>
            {ride.isActive ? 'Ride Active — Monitoring Road' : 'Ready to Start'}
          </Text>
        </View>

        {/* ── Timer ── */}
        <View style={[styles.timerCard, { backgroundColor: theme.backgroundElement }]}>
          <Text style={[styles.timerLabel, { color: theme.textSecondary }]}>Ride Duration</Text>
          <Text style={[styles.timer, { color: theme.text }]}>{formatTime(elapsedSeconds)}</Text>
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
            unit="found"
            color="#FF3B30"
          />
        </View>

        {/* ── Sensor Live Data ── */}
        {ride.isActive && (
          <View style={[styles.sensorCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.sensorTitle, { color: theme.textSecondary }]}>
              🔬 Live Sensor Feed
            </Text>
            {sensorReading ? (
              <View style={styles.sensorGrid}>
                <View style={styles.sensorCol}>
                  <Text style={[styles.sensorLabel, { color: theme.textSecondary }]}>Accel (g)</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>X: {sensorReading.accelerometerX.toFixed(2)}</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>Y: {sensorReading.accelerometerY.toFixed(2)}</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>Z: {sensorReading.accelerometerZ.toFixed(2)}</Text>
                </View>
                <View style={styles.sensorCol}>
                  <Text style={[styles.sensorLabel, { color: theme.textSecondary }]}>Gyro (rad/s)</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>X: {sensorReading.gyroscopeX.toFixed(2)}</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>Y: {sensorReading.gyroscopeY.toFixed(2)}</Text>
                  <Text style={[styles.sensorValue, { color: theme.text }]}>Z: {sensorReading.gyroscopeZ.toFixed(2)}</Text>
                </View>
              </View>
            ) : (
              <Text style={[styles.sensorHint, { color: theme.textSecondary }]}>
                Initializing sensors...
              </Text>
            )}
            {ride.route.length > 0 && (
              <View style={styles.gpsRow}>
                <Ionicons name="location" size={14} color="#0274DF" />
                <Text style={[styles.gpsText, { color: theme.textSecondary }]}>
                  {ride.route[ride.route.length - 1].latitude.toFixed(5)}, {ride.route[ride.route.length - 1].longitude.toFixed(5)}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ── Detected Potholes Log ── */}
        {detectedPotholes.length > 0 && (
          <View style={{ marginBottom: Spacing.three }}>
            <Text style={[styles.logTitle, { color: theme.text }]}>
              🚨 Detected Events ({detectedPotholes.length})
            </Text>
            {detectedPotholes.slice(-5).reverse().map((p, i) => (
              <View
                key={i}
                style={[styles.logItem, { backgroundColor: theme.backgroundElement, borderLeftColor: severityColor(p.severity) }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.logSeverity, { color: severityColor(p.severity) }]}>
                    {p.severity.toUpperCase()} POTHOLE
                  </Text>
                  <Text style={[styles.logCoords, { color: theme.textSecondary }]}>
                    {p.latitude.toFixed(5)}, {p.longitude.toFixed(5)}
                  </Text>
                </View>
                <Text style={[styles.logSpeed, { color: theme.textSecondary }]}>
                  {p.sensorData.speed.toFixed(1)} km/h
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── CTA Button ── */}
        {!ride.isActive ? (
          <TouchableOpacity style={[styles.btn, { backgroundColor: '#0274DF' }]} onPress={handleStart} activeOpacity={0.85}>
            <Ionicons name="play-circle" size={26} color="#fff" />
            <Text style={styles.btnText}>Start Ride</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.btn, { backgroundColor: '#FF3B30' }]} onPress={handleStop} activeOpacity={0.85}>
            <Ionicons name="stop-circle" size={26} color="#fff" />
            <Text style={styles.btnText}>{saving ? 'Saving…' : 'Stop Ride'}</Text>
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

  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: Spacing.three },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bannerText: { fontWeight: '600', fontSize: 14 },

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

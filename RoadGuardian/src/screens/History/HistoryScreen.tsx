import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { rideService, RideRecord } from '@/services/rideService';
import { Colors, Spacing } from '@/constants/theme';

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

// ── Ride Card ─────────────────────────────────────────────────────────────────
const RideCard = ({ ride, bg, text, sub, sel }: { ride: RideRecord; bg: string; text: string; sub: string; sel: string }) => (
  <View style={[styles.card, { backgroundColor: bg }]}>
    {/* Header */}
    <View style={styles.cardHeader}>
      <View style={[styles.iconWrap, { backgroundColor: '#0274DF18' }]}>
        <Ionicons name="bicycle" size={20} color="#0274DF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardDate, { color: text }]}>{formatDate(ride.createdAt)}</Text>
        <Text style={[styles.cardDuration, { color: sub }]}>Duration: {formatDuration(ride.duration)}</Text>
      </View>
      {ride.potholeCount > 0 && (
        <View style={styles.potholeBadge}>
          <Ionicons name="warning" size={12} color="#FF3B30" />
          <Text style={styles.potholeBadgeText}>{ride.potholeCount}</Text>
        </View>
      )}
    </View>

    {/* Divider */}
    <View style={[styles.divider, { backgroundColor: sel }]} />

    {/* Stats */}
    <View style={styles.statsRow}>
      <View style={styles.stat}>
        <Text style={[styles.statVal, { color: '#0274DF' }]}>{ride.distance.toFixed(2)}</Text>
        <Text style={[styles.statLbl, { color: sub }]}>KM</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statVal, { color: '#34C759' }]}>{ride.avgSpeed.toFixed(1)}</Text>
        <Text style={[styles.statLbl, { color: sub }]}>Avg km/h</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statVal, { color: '#FF9500' }]}>{ride.maxSpeed.toFixed(1)}</Text>
        <Text style={[styles.statLbl, { color: sub }]}>Max km/h</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statVal, { color: ride.potholeCount > 0 ? '#FF3B30' : '#34C759' }]}>
          {ride.potholeCount}
        </Text>
        <Text style={[styles.statLbl, { color: sub }]}>Potholes</Text>
      </View>
    </View>
  </View>
);

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyState = ({ color }: { color: string }) => (
  <View style={styles.empty}>
    <Ionicons name="bicycle-outline" size={64} color={color} />
    <Text style={[styles.emptyTitle, { color }]}>No rides yet</Text>
    <Text style={[styles.emptySub, { color }]}>Start your first ride to see your history here.</Text>
  </View>
);

// ── Main ──────────────────────────────────────────────────────────────────────
export default function HistoryScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];

  const [rides, setRides] = useState<RideRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRides = useCallback(async () => {
    setError(null);
    try {
      const res = await rideService.getRides();
      setRides(res.rides);
    } catch (e: any) {
      setError(e.message || 'Failed to load rides');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchRides(); }, [fetchRides]);

  const onRefresh = () => { setRefreshing(true); fetchRides(); };

  // ── Summary totals ──
  const totals = rides.reduce(
    (acc, r) => ({ km: acc.km + r.distance, potholes: acc.potholes + r.potholeCount }),
    { km: 0, potholes: 0 }
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['bottom']}>
      {/* ── Summary Banner ── */}
      {rides.length > 0 && (
        <View style={[styles.summary, { backgroundColor: '#0274DF' }]}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryVal}>{rides.length}</Text>
            <Text style={styles.summaryLbl}>Total Rides</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryVal}>{totals.km.toFixed(1)}</Text>
            <Text style={styles.summaryLbl}>Total KM</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryVal}>{totals.potholes}</Text>
            <Text style={styles.summaryLbl}>Potholes Found</Text>
          </View>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0274DF" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={48} color={theme.textSecondary} />
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchRides}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={rides}
          keyExtractor={(r) => r._id}
          contentContainerStyle={[styles.list, rides.length === 0 && styles.listCenter]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0274DF" />}
          ListEmptyComponent={<EmptyState color={theme.textSecondary} />}
          renderItem={({ item }) => (
            <RideCard
              ride={item}
              bg={theme.backgroundElement}
              text={theme.text}
              sub={theme.textSecondary}
              sel={theme.backgroundSelected}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
        />
      )}
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },

  summary: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: Spacing.four },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryVal: { color: '#fff', fontSize: 22, fontWeight: '700' },
  summaryLbl: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2 },
  summaryDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: Spacing.four },
  errorText: { fontSize: 14, textAlign: 'center' },
  retryBtn: { backgroundColor: '#0274DF', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: '#fff', fontWeight: '600' },

  list: { padding: Spacing.three, paddingBottom: 40 },
  listCenter: { flex: 1, justifyContent: 'center' },

  card: { borderRadius: 16, padding: Spacing.three },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardDate: { fontWeight: '700', fontSize: 15 },
  cardDuration: { fontSize: 12, marginTop: 2 },
  potholeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FF3B3018', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  potholeBadgeText: { color: '#FF3B30', fontWeight: '700', fontSize: 12 },

  divider: { height: 1, marginBottom: 12 },

  statsRow: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '700' },
  statLbl: { fontSize: 10, marginTop: 2 },

  empty: { alignItems: 'center', gap: 10, opacity: 0.5 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 13, textAlign: 'center' },
});

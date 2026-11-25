import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  useColorScheme,
  StatusBar,
  Animated,
  Vibration,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { MapContainer, TileLayer, CircleMarker, Circle, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from '@/hooks/useLocation';
import { potholeService } from '@/services/potholeService';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';
import { getGreeting, getActivityIcon } from '@/utils/helpers';

// Fix for leaflet marker icons
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// ── Reusable Components ─────────────────────────────────────────────────────
import StatCard from '@/components/StatCard';
import SectionHeader from '@/components/SectionHeader';
import AlertBanner from '@/components/AlertBanner';
import QuickAction from '@/components/QuickAction';
import LocationCard from '@/components/LocationCard';

// ── Dummy / Fallback Data ───────────────────────────────────────────────────
// Used when the backend is unreachable or user has no stats yet.
const DUMMY_STATS = {
  totalRides: 12,
  totalDistance: 47.3,
  reportsSubmitted: 5,
};

const DUMMY_RECENT_ACTIVITY = [
  { id: '1', type: 'ride',   title: 'Morning Commute',     subtitle: '3.2 km · 14 min',       time: '2h ago',  color: '#0274DF' },
  { id: '2', type: 'report', title: 'Pothole Reported',    subtitle: 'High severity · MG Road', time: '5h ago',  color: '#FF3B30' },
  { id: '3', type: 'ride',   title: 'Evening Ride',        subtitle: '5.8 km · 22 min',       time: 'Yesterday', color: '#0274DF' },
];

const QUICK_ACTIONS = [
  { icon: 'map'       as const, label: 'Live Map',  tab: 'MapTab',     color: '#5856D6' },
  { icon: 'megaphone' as const, label: 'Report',    tab: 'ReportTab',  color: '#FF3B30' },
  { icon: 'time'      as const, label: 'History',   tab: 'HistoryTab', color: '#FF9500' },
  { icon: 'person'    as const, label: 'Profile',   tab: 'ProfileTab', color: '#34C759' },
];

// Leaflet map component with click handler
const LeafletMap = ({ 
  location, 
  onPress 
}: { 
  location: { latitude: number; longitude: number } | null; 
  onPress: () => void 
}) => {
  const initialCenter = location 
    ? [location.latitude, location.longitude] 
    : [20.5937, 78.9629];

  return (
    <MapContainer
      center={initialCenter}
      zoom={13}
      scrollWheelZoom={true}
      style={styles.map}
      attributionControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      
      {/* User accuracy circle */}
      {location && (
        <Circle
          center={[location.latitude, location.longitude]}
          radius={80}
          color="rgba(2,116,223,0.4)"
          fillColor="rgba(2,116,223,0.12)"
          weight={1}
        />
      )}
    </MapContainer>
  );
};

// ── Main Screen ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { user } = useAuth();
  const { location, error: locError, refresh: refreshLocation } = useLocation();
  const navigation = useNavigation<any>();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const shadow = Shadows[isDark ? 'dark' : 'light'];

  const [nearbyCount, setNearbyCount] = useState<number | null>(null);
  const [loadingPotholes, setLoadingPotholes] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [useDummy, setUseDummy] = useState(false);

  const firstName = user?.name?.split(' ')[0] ?? 'Rider';
  const stats = user?.stats ?? (useDummy ? DUMMY_STATS : { totalRides: 0, totalDistance: 0, reportsSubmitted: 0 });

  // ── Fetch nearby potholes ─────────────────────────────────────────────────
  const fetchNearbyPotholes = useCallback(async () => {
    if (!location) return;
    setLoadingPotholes(true);
    try {
      const res = await potholeService.getNearby(location.latitude, location.longitude);
      setNearbyCount(res.count);
      setUseDummy(false);
    } catch {
      setNearbyCount(3); // Dummy fallback count
      setUseDummy(true);
    } finally {
      setLoadingPotholes(false);
    }
  }, [location]);

  useEffect(() => {
    fetchNearbyPotholes();
  }, [fetchNearbyPotholes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshLocation();
    await fetchNearbyPotholes();
    setRefreshing(false);
  }, [refreshLocation, fetchNearbyPotholes]);

  // ── Nearby alert config ───────────────────────────────────────────────────
  const alertVariant = nearbyCount !== null && nearbyCount > 0 ? 'danger' : 'success';
  const alertText = loadingPotholes
    ? 'Scanning nearby potholes…'
    : nearbyCount !== null && nearbyCount > 0
      ? `${nearbyCount} confirmed pothole${nearbyCount > 1 ? 's' : ''} within 2 km — ride carefully!`
      : 'No confirmed potholes nearby. Safe to ride!';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0274DF" />}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>{getGreeting()} 👋</Text>
            <Text style={[styles.name, { color: theme.text }]}>{firstName}</Text>
          </View>
          <TouchableOpacity
            style={[styles.notifBtn, { backgroundColor: theme.backgroundElement }]}
            onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={22} color={theme.text} />
            {/* Unread badge dot */}
            <View style={styles.badgeDot} />
          </TouchableOpacity>
        </View>

        <LocationCard
          city={location?.city ?? null}
          latitude={location?.latitude ?? null}
          longitude={location?.longitude ?? null}
          hasError={!!locError}
        />

        {/* ── Dashboard Map - Interactive ── */}
        <View style={styles.mapContainer}>
          <LeafletMap location={location} onPress={() => { Vibration.vibrate(30); navigation.navigate('MapTab'); }} />
          <TouchableOpacity 
            style={styles.mapOverlay}
            onPress={() => { Vibration.vibrate(30); navigation.navigate('MapTab'); }}
            activeOpacity={0.7}
          >
            <View style={styles.mapTapHint}>
              <Ionicons name="expand-outline" size={20} color="#fff" />
              <ThemedText style={styles.mapTapText}>Tap to explore</ThemedText>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Nearby Alert ── */}
        <AlertBanner variant={alertVariant} text={alertText} loading={loadingPotholes} />

        {/* ── Today's Summary ── */}
        <SectionHeader title="Today's Summary" color={theme.text} />
        <View style={styles.statsRow}>
          <StatCard
            icon="bicycle"
            label="Rides"
            value={stats.totalRides}
            color="#0274DF"
            backgroundColor={theme.backgroundElement}
          />
          <StatCard
            icon="navigate"
            label="KM"
            value={stats.totalDistance.toFixed(1)}
            color="#34C759"
            backgroundColor={theme.backgroundElement}
          />
          <StatCard
            icon="alert-circle"
            label="Reports"
            value={stats.reportsSubmitted}
            color="#FF9500"
            backgroundColor={theme.backgroundElement}
          />
        </View>

        {/* ── Start Ride Button ── */}
        <TouchableOpacity
          style={[styles.startBtn, shadow.medium]}
          activeOpacity={0.85}
          onPress={() => { Vibration.vibrate([0, 100, 50, 100]); navigation.navigate('RideTab'); }}>
          <Ionicons name="play-circle" size={32} color="#fff" />
          <ThemedText style={styles.startBtnText}>▶  Start Ride</ThemedText>
        </TouchableOpacity>

        {/* ── Recent Activity ── */}
        <SectionHeader title="Recent Activity" color={theme.text} />
        {DUMMY_RECENT_ACTIVITY.map((activity) => (
          <View
            key={activity.id}
            style={[styles.activityCard, { backgroundColor: theme.backgroundElement }]}>
            <View style={[styles.activityIcon, { backgroundColor: activity.color + '18' }]}>
              <Ionicons name={getActivityIcon(activity.type)} size={20} color={activity.color} />
            </View>
            <View style={styles.activityContent}>
              <Text style={[styles.activityTitle, { color: theme.text }]}>{activity.title}</Text>
              <Text style={[styles.activitySub, { color: theme.textSecondary }]}>{activity.subtitle}</Text>
            </View>
            <Text style={[styles.activityTime, { color: theme.textSecondary }]}>{activity.time}</Text>
          </View>
        ))}

        {/* ── Quick Actions ── */}
        <SectionHeader title="Quick Actions" color={theme.text} />
        <View style={styles.quickRow}>
          {QUICK_ACTIONS.map((item) => (
            <QuickAction
              key={item.tab}
              icon={item.icon}
              label={item.label}
              color={item.color}
              backgroundColor={theme.backgroundElement}
              textColor={theme.text}
              onPress={() => { Vibration.vibrate(30); navigation.navigate(item.tab); }}
            />
          ))}
        </View>

        {/* ── Dummy Data Indicator ── */}
        {useDummy && (
          <AlertBanner
            variant="info"
            text="Showing sample data. Connect to the backend for live stats."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: Spacing.xxl, paddingBottom: 100 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  greeting: { fontSize: Typography.sizes.body },
  name: { fontSize: Typography.sizes.title - 4, fontWeight: Typography.weights.bold, marginTop: 2 },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
    borderWidth: 1.5,
    borderColor: '#fff',
  },

  // Map
  mapContainer: {
    height: 180,
    borderRadius: BorderRadius.large,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    backgroundColor: '#e0e0e0',
  },
  map: {
    ...StyleSheet.absoluteFill as any,
  },
  mapOverlay: {
    ...StyleSheet.absoluteFill as any,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 12,
  },
  mapTapHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  mapTapText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // Stats
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xxl },

  // Start Ride CTA
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#0274DF',
    borderRadius: BorderRadius.xlarge - 6,
    height: 60,
    marginBottom: Spacing.xxl,
  },
  startBtnText: {
    color: '#fff',
    fontSize: Typography.sizes.subheading,
    fontWeight: Typography.weights.bold,
  },

  // Recent Activity
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.large,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    gap: 14,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: { flex: 1 },
  activityTitle: { fontSize: Typography.sizes.body, fontWeight: Typography.weights.semibold },
  activitySub: { fontSize: Typography.sizes.caption, marginTop: 2 },
  activityTime: { fontSize: Typography.sizes.caption - 1, fontWeight: Typography.weights.medium },

  // Quick Actions
  quickRow: { flexDirection: 'row', gap: Spacing.sm },
});
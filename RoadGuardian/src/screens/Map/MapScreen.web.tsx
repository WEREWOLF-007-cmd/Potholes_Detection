import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
  useColorScheme, Modal, ScrollView, Vibration, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Only import leaflet on client side
const isWeb = Platform.OS === 'web';

// Dynamic imports for leaflet - only evaluated on client side
let MapContainer: any = null;
let TileLayer: any = null;
let Circle: any = null;
let Marker: any = null;
let Popup: any = null;
let L: any = null;

const loadLeaflet = () => {
  if (!isWeb) return false;
  try {
    const leaflet = require('react-leaflet');
    const leafletCore = require('leaflet');
    MapContainer = leaflet.MapContainer;
    TileLayer = leaflet.TileLayer;
    Circle = leaflet.Circle;
    Marker = leaflet.Marker;
    Popup = leaflet.Popup;
    L = leafletCore;
    return true;
  } catch (e) {
    console.warn('Leaflet not available on this platform');
    return false;
  }
};

// Load leaflet immediately on web
const leafletLoaded = isWeb ? loadLeaflet() : false;

import { useLocation } from '@/hooks/useLocation';
import { usePotholes } from '@/hooks/usePotholes';
import { Pothole, SeverityLevel } from '@/types/pothole';
import { Colors, Spacing } from '@/constants/theme';

// ── Voice Alert for Map ──
const speak = (message: string) => {
  Speech.stop();
  Speech.speak(message, {
    language: 'en-IN',
    pitch: 1.0,
    rate: 0.9,
    volume: 1.0,
  });
};

const announceMapPothole = (severity: string) => {
  const messages = {
    low: 'Low severity pothole',
    medium: 'Medium severity pothole',
    high: 'Warning! High severity pothole!',
  };
  speak(messages[severity as keyof typeof messages] || 'Pothole nearby');
};

// ── Constants ─────────────────────────────────────────────────────────────────
const SEVERITY_CONFIG: Record<SeverityLevel, { color: string; label: string; radius: number }> = {
  low:    { color: '#FF9500', label: 'Low',    radius: 12 },
  medium: { color: '#FF6B00', label: 'Medium', radius: 16 },
  high:   { color: '#FF3B30', label: 'High',   radius: 20 },
};

// ── Filter Pill - Visual Only ──
const FilterPill = ({
  emoji, active, color, onPress,
}: { emoji: string; active: boolean; color: string; onPress: () => void }) => (
  <TouchableOpacity
    style={[
      styles.pill, 
      { backgroundColor: active ? color : color + '22', borderColor: color, borderWidth: active ? 3 : 2 },
      active && styles.pillActive,
    ]}
    onPress={onPress}
    activeOpacity={0.8}
    hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
  >
    <Text style={[styles.pillEmoji, { fontSize: active ? 22 : 18 }]}>{emoji}</Text>
  </TouchableOpacity>
);

// ── Callout Modal ─────────────────────────────────────────────────────────────
const DetailModal = ({
  pothole, visible, onClose,
}: { pothole: Pothole | null; visible: boolean; onClose: () => void }) => {
  if (!pothole) return null;
  const cfg = SEVERITY_CONFIG[pothole.severity];
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalCard}>
          <View style={[styles.modalBadge, { backgroundColor: cfg.color + '22', borderColor: cfg.color }]}>
            <Text style={[styles.modalBadgeText, { color: cfg.color }]}>{cfg.label} Severity</Text>
          </View>
          <Text style={styles.modalTitle}>
            {pothole.isVerified ? '✅ Verified Pothole' : '⚠️ Unverified Report'}
          </Text>
          {pothole.description ? (
            <Text style={styles.modalDesc}>{pothole.description}</Text>
          ) : null}
          <View style={styles.modalMeta}>
            <View style={styles.modalMetaRow}>
              <Ionicons name="location-outline" size={14} color="#888" />
              <Text style={styles.modalMetaText}>
                {pothole.location.latitude.toFixed(5)}, {pothole.location.longitude.toFixed(5)}
              </Text>
            </View>
            <View style={styles.modalMetaRow}>
              <Ionicons name="people-outline" size={14} color="#888" />
              <Text style={styles.modalMetaText}>{pothole.reportCount} report{pothole.reportCount !== 1 ? 's' : ''}</Text>
            </View>
            <View style={styles.modalMetaRow}>
              <Ionicons name="time-outline" size={14} color="#888" />
              <Text style={styles.modalMetaText}>{new Date(pothole.createdAt).toLocaleDateString()}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

// Custom marker component for leaflet
const PotholeMarker = ({ pothole, onPress }: { pothole: Pothole; onPress: () => void }) => {
  if (!MapContainer || !L || !Circle || !Marker || !Popup) return null;
  
  const cfg = SEVERITY_CONFIG[pothole.severity];
  const position = [pothole.location.latitude, pothole.location.longitude];

  return (
    <>
      <Circle
        center={position}
        radius={cfg.radius * 10}
        color={cfg.color}
        fillColor={cfg.color}
        fillOpacity={pothole.isVerified ? 0.4 : 0.25}
        weight={pothole.isVerified ? 2 : 1}
      />
      <Marker
        position={position}
        onClick={onPress}
        icon={L.divIcon({
          className: 'custom-pothole-marker',
          html: `<div style="background-color: ${cfg.color}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })}
      >
        <Popup>
          <div style={{ padding: 8, minWidth: 200 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{
                backgroundColor: `${cfg.color}20`,
                color: cfg.color,
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
              }}>
                {cfg.label.toUpperCase()} SEVERITY
              </span>
            </div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>
              {pothole.isVerified ? '✅ Verified Pothole' : '⚠️ Unverified Report'}
            </h4>
            <p style={{ margin: '4px 0', fontSize: '13px' }}>
              <strong>Reports:</strong> {pothole.reportCount}
            </p>
            <p style={{ margin: '4px 0', fontSize: '13px' }}>
              <strong>Date:</strong> {new Date(pothole.createdAt).toLocaleDateString()}
            </p>
            <p style={{ margin: '4px 0', fontSize: '12px', opacity: 0.7, fontFamily: 'monospace' }}>
              {pothole.location.latitude.toFixed(5)}, {pothole.location.longitude.toFixed(5)}
            </p>
          </div>
        </Popup>
      </Marker>
    </>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
type FilterKey = 'all' | 'verified' | 'unverified' | SeverityLevel;

export default function MapScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const mapRef = useRef<HTMLDivElement>(null);

  const { location } = useLocation();
  const { potholes, loading, refresh } = usePotholes();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<Pothole | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Centre map on user location when available
  useEffect(() => {
    if (location && mapRef.current) {
      // Leaflet map will be centered via initialCenter prop
    }
  }, [location]);

  const filteredPotholes = potholes.filter((p) => {
    if (filter === 'all')        return true;
    if (filter === 'verified')   return p.isVerified;
    if (filter === 'unverified') return !p.isVerified;
    return p.severity === filter;
  });

  const centreOnUser = useCallback(() => {
    if (!location || !mapRef.current) return;
    // Leaflet map centering would be handled differently
  }, [location]);

  const initialCenter = location 
    ? [location.latitude, location.longitude] 
    : [20.5937, 78.9629];

  // Render map only on web client side
  const renderMap = () => {
    if (!MapContainer || !TileLayer || !Circle || !Marker || !Popup) {
      return (
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapPlaceholderText}>Map available on web</Text>
        </View>
      );
    }

    return (
      <MapContainer
        ref={mapRef}
        center={initialCenter}
        zoom={13}
        style={StyleSheet.absoluteFill}
        scrollWheelZoom={true}
        attributionControl={false}
      >
        {/* Dark theme styled map tiles */}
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
        
        {/* Pothole markers with tap-to-speak */}
        {filteredPotholes.map((p) => (
          <PotholeMarker
            key={p._id}
            pothole={p}
            onPress={() => { 
              Vibration.vibrate(30); 
              announceMapPothole(p.severity);
              setSelected(p); 
              setShowModal(true); 
            }}
          />
        ))}
      </MapContainer>
    );
  };

  return (
    <View style={styles.container}>
      {/* ── Map with Leaflet (Client-side only) ── */}
      {renderMap()}

      {/* Attribution (required by OSM/CARTO) */}
      <View style={styles.attribution}>
        <Text style={styles.attributionText}>
          © OpenStreetMap contributors
        </Text>
      </View>

      {/* ── Top Stats Bar ── */}
      <SafeAreaView edges={['top']} style={styles.topBar}>
        <View style={[styles.statsBar, { backgroundColor: isDark ? 'rgba(0,0,0,0.82)' : 'rgba(255,255,255,0.92)' }]}>
          <Text style={[styles.statsText, { color: theme.text }]}>
            📍 {filteredPotholes.length} pothole{filteredPotholes.length !== 1 ? 's' : ''} shown
          </Text>
          <TouchableOpacity onPress={refresh} disabled={loading}>
            {loading
              ? <ActivityIndicator size="small" color="#0274DF" />
              : <Ionicons name="refresh" size={20} color="#0274DF" />}
          </TouchableOpacity>
        </View>

        {/* ── Filters - Visual Emoji Only ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={{ gap: 8, paddingHorizontal: Spacing.three }}>
          {([
            { key: 'all',        emoji: '🗺️', color: '#0274DF' },
            { key: 'verified',   emoji: '✅', color: '#34C759' },
            { key: 'unverified', emoji: '⚠️', color: '#FF9500' },
            { key: 'high',       emoji: '🔴', color: '#FF3B30' },
            { key: 'medium',     emoji: '🟠', color: '#FF6B00' },
            { key: 'low',        emoji: '🟡', color: '#FF9500' },
          ] as { key: FilterKey; emoji: string; color: string }[]).map((f) => (
            <FilterPill
              key={f.key}
              emoji={f.emoji}
              active={filter === f.key}
              color={f.color}
              onPress={() => { Vibration.vibrate(20); setFilter(f.key); }}
            />
          ))}
        </ScrollView>
      </SafeAreaView>

      {/* ── Legend ── */}
      <View style={[styles.legend, { backgroundColor: isDark ? 'rgba(0,0,0,0.82)' : 'rgba(255,255,255,0.92)' }]}>
        {Object.entries(SEVERITY_CONFIG).map(([sev, cfg]) => (
          <View key={sev} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: cfg.color }]} />
            <Text style={[styles.legendText, { color: theme.text }]}>{cfg.label}</Text>
          </View>
        ))}
        <View style={[styles.legendRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#ddd' }]}>
          <View style={[styles.legendDot, { backgroundColor: '#34C759' }]} />
          <Text style={[styles.legendText, { color: theme.text }]}>
            ✅ 100% Free Maps (OpenStreetMap/CARTO)
          </Text>
        </View>
      </View>

      {/* ── My Location FAB ── */}
      <TouchableOpacity style={styles.fab} onPress={centreOnUser} activeOpacity={0.85}>
        <Ionicons name="navigate" size={22} color="#fff" />
      </TouchableOpacity>

      {/* ── Detail Modal ── */}
      <DetailModal pothole={selected} visible={showModal} onClose={() => setShowModal(false)} />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  statsBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: Spacing.three, marginTop: 8, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  statsText: { fontWeight: '600', fontSize: 14 },
  filters: { marginTop: 8 },

  pill: { 
    borderRadius: 24, 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderWidth: 2,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  pillEmoji: { fontSize: 20, fontWeight: 'bold' },

  legend: {
    position: 'absolute', bottom: 100, left: Spacing.three,
    borderRadius: 12, padding: 12, gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, fontWeight: '500' },

  fab: {
    position: 'absolute', bottom: 100, right: Spacing.three,
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#0274DF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#0274DF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },

  attribution: {
    position: 'absolute',
    bottom: 5,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 4,
  },
  attributionText: {
    fontSize: 9,
    color: '#888',
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },

  mapPlaceholder: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalBadge: { alignSelf: 'flex-start', borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 12 },
  modalBadgeText: { fontWeight: '700', fontSize: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  modalDesc: { fontSize: 14, color: '#555', marginBottom: 12 },
  modalMeta: { gap: 8, marginBottom: 20 },
  modalMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalMetaText: { fontSize: 13, color: '#666' },
  modalClose: { backgroundColor: '#0274DF', borderRadius: 12, height: 48, justifyContent: 'center', alignItems: 'center' },
  modalCloseText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export { MapScreen };
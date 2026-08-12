import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';

interface LocationCardProps {
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  hasError: boolean;
}

/**
 * A branded GPS status card showing the user's current city and coordinates.
 */
export default function LocationCard({ city, latitude, longitude, hasError }: LocationCardProps) {
  const hasLocation = latitude !== null && longitude !== null;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Ionicons name="location" size={18} color="#fff" />
        <Text style={styles.cityText}>
          {hasLocation
            ? city ?? 'Locating…'
            : hasError
              ? 'Location unavailable'
              : 'Fetching location…'}
        </Text>
      </View>
      <Text style={styles.coordsText}>
        {hasLocation
          ? `${latitude!.toFixed(4)}, ${longitude!.toFixed(4)}`
          : 'Enable GPS for better accuracy'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.large,
    padding: Spacing.xxl,
    marginBottom: Spacing.lg,
    backgroundColor: '#0274DF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  cityText: {
    color: '#fff',
    fontWeight: Typography.weights.semibold,
    fontSize: Typography.sizes.body + 1,
  },
  coordsText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: Typography.sizes.caption,
  },
});

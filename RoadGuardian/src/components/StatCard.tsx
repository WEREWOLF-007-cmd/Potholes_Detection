import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  color: string;
  backgroundColor: string;
  style?: ViewStyle;
}

/**
 * A compact metric card displaying an icon, numeric value, and label.
 * Used on Home, Profile, and Ride summary screens.
 */
export default function StatCard({ icon, label, value, color, backgroundColor, style }: StatCardProps) {
  return (
    <View style={[styles.card, { backgroundColor }, style]}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: BorderRadius.large,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.small,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontSize: Typography.sizes.heading,
    fontWeight: Typography.weights.bold,
  },
  label: {
    fontSize: Typography.sizes.caption - 1,
    color: '#888',
    fontWeight: Typography.weights.medium,
  },
});

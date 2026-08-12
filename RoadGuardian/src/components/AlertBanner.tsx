import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';

interface AlertBannerProps {
  variant: 'success' | 'warning' | 'danger' | 'info';
  text: string;
  loading?: boolean;
}

const VARIANT_MAP = {
  success: { bg: '#34C75915', border: '#34C759', icon: 'checkmark-circle' as const },
  warning: { bg: '#FF950015', border: '#FF9500', icon: 'alert-circle' as const },
  danger:  { bg: '#FF3B3015', border: '#FF3B30', icon: 'warning' as const },
  info:    { bg: '#0274DF15', border: '#0274DF', icon: 'information-circle' as const },
};

/**
 * A styled inline alert banner. Used for proximity warnings, GPS status, etc.
 */
export default function AlertBanner({ variant, text, loading }: AlertBannerProps) {
  const config = VARIANT_MAP[variant];

  return (
    <View style={[styles.card, { backgroundColor: config.bg, borderColor: config.border }]}>
      <Ionicons name={config.icon} size={20} color={config.border} />
      <Text style={[styles.text, { color: config.border }]}>{text}</Text>
      {loading && <ActivityIndicator size="small" color={config.border} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    padding: Spacing.lg - 2,
    marginBottom: Spacing.xxl,
  },
  text: {
    flex: 1,
    fontSize: Typography.sizes.body - 1,
    fontWeight: Typography.weights.medium,
  },
});

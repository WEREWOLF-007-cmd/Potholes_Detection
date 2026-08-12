import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Spacing, Typography } from '@/constants/theme';

interface SectionHeaderProps {
  title: string;
  color: string;
}

/**
 * A consistent section divider title used throughout the app.
 */
export default function SectionHeader({ title, color }: SectionHeaderProps) {
  return <Text style={[styles.header, { color }]}>{title}</Text>;
}

const styles = StyleSheet.create({
  header: {
    fontSize: Typography.sizes.bodyLarge,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
});

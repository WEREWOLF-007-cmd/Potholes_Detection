import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';

interface QuickActionProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  backgroundColor: string;
  textColor: string;
  onPress: () => void;
  style?: ViewStyle;
}

/**
 * A small tap-target card with an icon and label. Used for quick navigation shortcuts.
 */
export default function QuickAction({ icon, label, color, backgroundColor, textColor, onPress, style }: QuickActionProps) {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor }, style]}
      onPress={onPress}
      activeOpacity={0.75}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: BorderRadius.large,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.medium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: Typography.sizes.caption - 1,
    fontWeight: Typography.weights.semibold,
  },
});

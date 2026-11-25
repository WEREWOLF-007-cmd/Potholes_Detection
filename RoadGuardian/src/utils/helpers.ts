import { Ionicons } from '@expo/vector-icons';

// ── Helper Functions ──────────────────────────────────────────────────────────
export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function getActivityIcon(type: string): keyof typeof Ionicons.glyphMap {
  return type === 'ride' ? 'bicycle' : 'warning';
}
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '@/hooks/useAuth';
import { Colors, Spacing } from '@/constants/theme';

const StatCard = ({ icon, label, value, color, bg }: any) => (
  <View style={[styles.statCard, { backgroundColor: bg }]}>
    <Ionicons name={icon} size={24} color={color} style={{ marginBottom: 8 }} />
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

export default function ProfileScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const { user, logout } = useAuth();
  const navigation = useNavigation<any>();

  const handleLogout = useCallback(() => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  }, [logout]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || 'U'}</Text>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>{user?.name}</Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>{user?.email}</Text>
      </View>

      <View style={styles.statsContainer}>
        <StatCard icon="bicycle" label="Rides" value={user?.stats?.totalRides || 0} color="#0274DF" bg="#0274DF15" />
        <StatCard icon="analytics" label="Dist (km)" value={(user?.stats?.totalDistance || 0).toFixed(1)} color="#34C759" bg="#34C75915" />
        <StatCard icon="warning" label="Potholes" value={user?.stats?.reportsSubmitted || 0} color="#FF3B30" bg="#FF3B3015" />
      </View>

      <TouchableOpacity
        style={[styles.section, { backgroundColor: theme.backgroundElement }]}
        onPress={() => navigation.navigate('Settings')}
        activeOpacity={0.8}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={styles.rowLeft}>
            <Ionicons name="settings-outline" size={22} color={theme.text} />
            <Text style={[styles.rowText, { color: theme.text }]}>App Settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: Spacing.four },
  header: { alignItems: 'center', marginBottom: Spacing.five },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#0274DF', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { fontSize: 32, fontWeight: '700', color: '#fff' },
  name: { fontSize: 22, fontWeight: '700' },
  email: { fontSize: 14, marginTop: 4 },
  
  statsContainer: { flexDirection: 'row', gap: 12, marginBottom: Spacing.five },
  statCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },

  section: { borderRadius: 16, padding: 16, marginBottom: Spacing.five },
  sectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 16, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { fontSize: 16, fontWeight: '500' },

  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#FF3B3015' },
  logoutText: { color: '#FF3B30', fontSize: 16, fontWeight: '700' },
});

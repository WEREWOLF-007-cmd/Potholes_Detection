import React from 'react';
import { StyleSheet, View, Text, Switch, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings, ThemePreference, UnitPreference } from '@/context/SettingsContext';
import { Colors, Spacing } from '@/constants/theme';

export default function SettingsScreen() {
  const systemScheme = useColorScheme();
  const { settings, updateSetting } = useSettings();
  const isDark = settings.theme === 'system' ? systemScheme === 'dark' : settings.theme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];

  const toggleSwitch = (key: 'notificationsEnabled' | 'voiceAlertsEnabled' | 'vibrationEnabled') => {
    updateSetting(key, !settings[key]);
  };

  const selectTheme = (value: ThemePreference) => {
    updateSetting('theme', value);
  };

  const selectUnits = (value: UnitPreference) => {
    updateSetting('units', value);
  };

  const itemStyle = [styles.settingItem, { backgroundColor: theme.backgroundElement }];
  const labelStyle = [styles.label, { color: theme.text }];
  const subStyle = { color: theme.textSecondary };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Theme Section ── */}
        <Text style={[styles.sectionTitle, subStyle]}>APPEARANCE</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <View style={styles.themeSelector}>
            {(['light', 'dark', 'system'] as ThemePreference[]).map((t) => {
              const active = settings.theme === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.themeBtn,
                    active && { backgroundColor: '#0274DF' },
                    !active && { backgroundColor: theme.backgroundSelected },
                  ]}
                  onPress={() => selectTheme(t)}>
                  <Text style={[styles.themeBtnText, { color: active ? '#fff' : theme.text }]}>
                    {t.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Alerts Section ── */}
        <Text style={[styles.sectionTitle, subStyle]}>ALERTS & NOTIFICATIONS</Text>
        <View style={styles.card}>
          {/* Notifications Toggle */}
          <View style={itemStyle}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#5856D620' }]}>
                <Ionicons name="notifications" size={20} color="#5856D6" />
              </View>
              <View>
                <Text style={labelStyle}>Pothole Notifications</Text>
                <Text style={[styles.subtext, subStyle]}>Alert when approaching potholes</Text>
              </View>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={() => toggleSwitch('notificationsEnabled')}
              trackColor={{ false: '#767577', true: '#0274DF' }}
              thumbColor={settings.notificationsEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>

          {/* Voice Alerts Toggle */}
          <View style={itemStyle}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#34C75920' }]}>
                <Ionicons name="volume-high" size={20} color="#34C759" />
              </View>
              <View>
                <Text style={labelStyle}>Voice Guidance</Text>
                <Text style={[styles.subtext, subStyle]}>Audible warning announcements</Text>
              </View>
            </View>
            <Switch
              value={settings.voiceAlertsEnabled}
              onValueChange={() => toggleSwitch('voiceAlertsEnabled')}
              trackColor={{ false: '#767577', true: '#0274DF' }}
              thumbColor={settings.voiceAlertsEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>

          {/* Vibration Toggle */}
          <View style={itemStyle}>
            <View style={styles.itemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#FF950020' }]}>
                <Ionicons name="phone-portrait" size={20} color="#FF9500" />
              </View>
              <View>
                <Text style={labelStyle}>Haptic Feedback</Text>
                <Text style={[styles.subtext, subStyle]}>Vibrate on obstacle detection</Text>
              </View>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={() => toggleSwitch('vibrationEnabled')}
              trackColor={{ false: '#767577', true: '#0274DF' }}
              thumbColor={settings.vibrationEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* ── Units Section ── */}
        <Text style={[styles.sectionTitle, subStyle]}>UNITS OF MEASURE</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <View style={styles.themeSelector}>
            {(['metric', 'imperial'] as UnitPreference[]).map((u) => {
              const active = settings.units === u;
              return (
                <TouchableOpacity
                  key={u}
                  style={[
                    styles.themeBtn,
                    active && { backgroundColor: '#0274DF' },
                    !active && { backgroundColor: theme.backgroundSelected },
                  ]}
                  onPress={() => selectUnits(u)}>
                  <Text style={[styles.themeBtnText, { color: active ? '#fff' : theme.text }]}>
                    {u === 'metric' ? 'METRIC (KM/H)' : 'IMPERIAL (MPH)'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Info Text */}
        <View style={styles.footerInfo}>
          <Ionicons name="shield-checkmark" size={16} color={theme.textSecondary} />
          <Text style={[styles.footerText, subStyle]}>RoadGuardian v1.0.0 · Local Mode Enabled</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: Spacing.four, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  headerTitle: { fontSize: 24, fontWeight: '700' },

  scroll: { padding: Spacing.four, paddingBottom: 100 },
  sectionTitle: { fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 8, marginTop: 16 },

  card: { borderRadius: 16, overflow: 'hidden', marginBottom: Spacing.three },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 15, fontWeight: '600' },
  subtext: { fontSize: 12, marginTop: 2, opacity: 0.8 },

  themeSelector: { flexDirection: 'row', padding: 6, gap: 6 },
  themeBtn: { flex: 1, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  themeBtnText: { fontSize: 12, fontWeight: '700' },

  footerInfo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, opacity: 0.5 },
  footerText: { fontSize: 12, fontWeight: '500' },
});

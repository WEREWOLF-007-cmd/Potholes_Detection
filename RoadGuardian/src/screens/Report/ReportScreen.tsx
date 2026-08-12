import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, useColorScheme, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocation } from '@/hooks/useLocation';
import { potholeService } from '@/services/potholeService';
import { Colors, Spacing } from '@/constants/theme';
import { SeverityLevel } from '@/types/pothole';

const SEVERITIES: { key: SeverityLevel; label: string; color: string; icon: string }[] = [
  { key: 'low',    label: 'Low',    color: '#FF9500', icon: '🟡' },
  { key: 'medium', label: 'Medium', color: '#FF6B00', icon: '🟠' },
  { key: 'high',   label: 'High',   color: '#FF3B30', icon: '🔴' },
];

export default function ReportScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const { location, refresh: refreshLocation } = useLocation();

  const [severity, setSeverity] = useState<SeverityLevel>('medium');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permissions are required to select photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permissions are required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!location) {
      Alert.alert('No Location', 'Please wait for GPS to lock before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      await potholeService.report({
        latitude: location.latitude,
        longitude: location.longitude,
        severity,
        description: description.trim(),
        image: image || undefined,
      });
      setDescription('');
      setSeverity('medium');
      setImage(null);
      Alert.alert('✅ Submitted', 'Thank you! Your report has been sent for review.');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to submit report. Try again.');
    } finally {
      setSubmitting(false);
    }
  }, [location, severity, description, image]);

  const inputStyle = [styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ── Location Status ── */}
        <View style={[styles.locCard, { backgroundColor: location ? '#34C75915' : '#FF950015', borderColor: location ? '#34C759' : '#FF9500' }]}>
          <Ionicons name={location ? 'location' : 'location-outline'} size={18} color={location ? '#34C759' : '#FF9500'} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.locTitle, { color: location ? '#34C759' : '#FF9500' }]}>
              {location ? 'GPS Locked' : 'Acquiring Location…'}
            </Text>
            {location && (
              <Text style={[styles.locCoords, { color: theme.textSecondary }]}>
                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                {location.city ? `  ·  ${location.city}` : ''}
              </Text>
            )}
          </View>
          <TouchableOpacity onPress={refreshLocation}>
            <Ionicons name="refresh" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── Severity Picker ── */}
        <Text style={[styles.label, { color: theme.text }]}>Severity Level</Text>
        <View style={styles.severityRow}>
          {SEVERITIES.map((s) => {
            const active = severity === s.key;
            return (
              <TouchableOpacity
                key={s.key}
                style={[styles.severityBtn, { borderColor: s.color, backgroundColor: active ? s.color : s.color + '18' }]}
                onPress={() => setSeverity(s.key)}
                activeOpacity={0.75}>
                <Text style={styles.severityIcon}>{s.icon}</Text>
                <Text style={[styles.severityLabel, { color: active ? '#fff' : s.color }]}>{s.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Photo Section ── */}
        <Text style={[styles.label, { color: theme.text }]}>Photo (optional)</Text>
        {image ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: image }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImage(null)}>
              <Ionicons name="close-circle" size={26} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoActionsRow}>
            <TouchableOpacity style={[styles.photoBtn, { backgroundColor: theme.backgroundElement }]} onPress={takePhoto}>
              <Ionicons name="camera" size={22} color="#0274DF" />
              <Text style={[styles.photoBtnText, { color: theme.text }]}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.photoBtn, { backgroundColor: theme.backgroundElement }]} onPress={pickImage}>
              <Ionicons name="images" size={22} color="#0274DF" />
              <Text style={[styles.photoBtnText, { color: theme.text }]}>Gallery</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Description ── */}
        <Text style={[styles.label, { color: theme.text }]}>Description (optional)</Text>
        <TextInput
          style={[inputStyle, styles.textArea]}
          placeholder="e.g. Large pothole near traffic light, causes tyre damage…"
          placeholderTextColor={theme.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          maxLength={300}
          textAlignVertical="top"
        />
        <Text style={[styles.charCount, { color: theme.textSecondary }]}>{description.length}/300</Text>

        {/* ── Info Box ── */}
        <View style={[styles.infoBox, { backgroundColor: theme.backgroundElement }]}>
          <Ionicons name="information-circle-outline" size={16} color="#0274DF" />
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            Reports are reviewed by our team. Verified reports appear on the Live Map and warn nearby users.
          </Text>
        </View>

        {/* ── Submit ── */}
        <TouchableOpacity
          style={[styles.submitBtn, { opacity: submitting || !location ? 0.65 : 1 }]}
          onPress={handleSubmit}
          disabled={submitting || !location}
          activeOpacity={0.85}>
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <><Ionicons name="send" size={20} color="#fff" /><Text style={styles.submitText}>Submit Report</Text></>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: Spacing.four, paddingBottom: 40 },

  locCard: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: Spacing.four },
  locTitle: { fontWeight: '700', fontSize: 14 },
  locCoords: { fontSize: 12, marginTop: 2 },

  label: { fontSize: 14, fontWeight: '600', marginBottom: 10, marginTop: 4 },

  severityRow: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.four },
  severityBtn: { flex: 1, borderRadius: 14, borderWidth: 1.5, paddingVertical: 14, alignItems: 'center', gap: 6 },
  severityIcon: { fontSize: 22 },
  severityLabel: { fontWeight: '700', fontSize: 13 },

  previewContainer: { position: 'relative', width: '100%', height: 200, borderRadius: 12, overflow: 'hidden', marginBottom: Spacing.four },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeImageBtn: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: 14 },

  photoActionsRow: { flexDirection: 'row', gap: Spacing.three, marginBottom: Spacing.four },
  photoBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 12 },
  photoBtnText: { fontSize: 14, fontWeight: '600' },

  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  textArea: { minHeight: 110, marginBottom: 4 },
  charCount: { fontSize: 11, textAlign: 'right', marginBottom: Spacing.three },

  infoBox: { flexDirection: 'row', gap: 10, borderRadius: 12, padding: 14, marginBottom: Spacing.four, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: 13, lineHeight: 19 },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#0274DF', borderRadius: 16, height: 56,
    shadowColor: '#0274DF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5,
  },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

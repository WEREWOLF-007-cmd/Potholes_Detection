import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, useColorScheme, Image,
  Animated, Easing, Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { useLocation } from '@/hooks/useLocation';
import { potholeService } from '@/services/potholeService';
import { Colors, Spacing } from '@/constants/theme';
import { SeverityLevel } from '@/types/pothole';

const SEVERITIES: { key: SeverityLevel; label: string; color: string; icon: string; emoji: string }[] = [
  { key: 'low',    label: 'Low',    color: '#FF9500', icon: 'remove-circle-outline', emoji: '🟡' },
  { key: 'medium', label: 'Medium', color: '#FF6B00', icon: 'alert-circle-outline',  emoji: '🟠' },
  { key: 'high',   label: 'High',   color: '#FF3B30', icon: 'warning-outline',      emoji: '🔴' },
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
  const [recording, setRecording] = useState(false);
  const [gpsReady, setGpsReady] = useState(false);
  const submittingRef = useRef(false);

  // Animation for severity selection
  const severityAnim = useRef(new Animated.Value(0)).current;

  // Check GPS status
  useEffect(() => {
    setGpsReady(!!location);
  }, [location]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Photo library access required to add photos.');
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
      Vibration.vibrate(50);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Camera access required to take photos.');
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
      Vibration.vibrate(50);
    }
  };

  const startVoiceInput = () => {
    setRecording(true);
    Vibration.vibrate([0, 100, 100, 100]); // Triple pulse for recording start
    
    // Note: expo-speech doesn't have STT, this is a placeholder
    // In production, use expo-speech-recognition or react-native-voice
    Alert.alert(
      'Voice Input',
      'Tap the microphone and speak your description.\n\n(Voice-to-text requires additional native module)',
      [
        { text: 'OK', onPress: () => setRecording(false) },
      ]
    );
    setRecording(false);
  };

  const handleSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    if (!location) {
      Alert.alert('No Location', 'Waiting for GPS...');
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await potholeService.report({
        latitude: location.latitude,
        longitude: location.longitude,
        severity,
        description: description.trim(),
        image: image || undefined,
      });
      Vibration.vibrate([0, 200, 100, 200]); // Success pattern
      setDescription('');
      setSeverity('medium');
      setImage(null);
      Alert.alert('✅ Report Sent!', 'Thank you! Your report helps keep roads safe.');
    } catch (e: any) {
      Vibration.vibrate([0, 500]); // Error pattern
      Alert.alert('Error', e.message || 'Failed to submit. Try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [location, severity, description, image]);

  const inputStyle = [styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ── GPS Status - Visual Only ── */}
        <View style={[
          styles.locCard,
          { backgroundColor: gpsReady ? '#34C75915' : '#FF950015', borderColor: gpsReady ? '#34C759' : '#FF9500' }
        ]}>
          <Animated.View
            style={[
              styles.gpsDot,
              { backgroundColor: gpsReady ? '#34C759' : '#FF9500' }
            ]}
          />
          <View style={{ flex: 1 }}>
            <ThemedText style={[styles.locTitle, { color: gpsReady ? '#34C759' : '#FF9500' }]}>
              {gpsReady ? '📍 Location Locked' : '📡 Finding Location...'}
            </ThemedText>
            {location && (
              <ThemedText style={[styles.locCoords, { color: theme.textSecondary }]}>
                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                {location.city ? `  ·  ${location.city}` : ''}
              </ThemedText>
            )}
          </View>
          <TouchableOpacity onPress={refreshLocation} style={styles.refreshBtn} activeOpacity={0.7}>
            <Ionicons name="refresh" size={22} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── Severity Picker - Large Visual Buttons ── */}
        <ThemedText style={[styles.label, { color: theme.text }]}>How Bad Is It?</ThemedText>
        <View style={styles.severityRow}>
          {SEVERITIES.map((s) => {
            const active = severity === s.key;
            return (
              <TouchableOpacity
                key={s.key}
                style={[
                  styles.severityBtn,
                  {
                    borderColor: s.color,
                    backgroundColor: active ? s.color : s.color + '18',
                    borderWidth: active ? 3 : 2,
                    transform: [{ scale: active ? 1.05 : 1 }],
                  },
                ]}
                onPress={() => {
                  setSeverity(s.key);
                  Vibration.vibrate(30);
                  Animated.spring(severityAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
                }}
                activeOpacity={0.85}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <ThemedText style={styles.severityEmoji}>{s.emoji}</ThemedText>
                <ThemedText style={[styles.severityLabel, { color: active ? '#fff' : s.color, fontWeight: active ? 'bold' : '600' }]}>
                  {s.label}
                </ThemedText>
                {active && <Ionicons name="checkmark-circle" size={22} color="#fff" style={styles.checkIcon} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Photo Section ── */}
        <ThemedText style={[styles.label, { color: theme.text }]}>Add Photo (Optional)</ThemedText>
        {image ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: image }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeImageBtn} onPress={() => { setImage(null); Vibration.vibrate(20); }} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={28} color="#FF3B30" />
            </TouchableOpacity>
            <View style={styles.photoBadge}>
              <Ionicons name="camera-outline" size={16} color="#fff" />
              <ThemedText style={styles.badgeText}>Photo Added</ThemedText>
            </View>
          </View>
        ) : (
          <View style={styles.photoActionsRow}>
            <TouchableOpacity style={[styles.photoBtn, { backgroundColor: theme.backgroundElement }]} onPress={takePhoto} activeOpacity={0.8} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="camera" size={26} color="#0274DF" />
              <ThemedText style={[styles.photoBtnText, { color: theme.text }]}>Take Photo</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.photoBtn, { backgroundColor: theme.backgroundElement }]} onPress={pickImage} activeOpacity={0.8} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="images" size={26} color="#0274DF" />
              <ThemedText style={[styles.photoBtnText, { color: theme.text }]}>Gallery</ThemedText>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Description with Voice Input ── */}
        <ThemedText style={[styles.label, { color: theme.text }]}>Describe It (Optional)</ThemedText>
        <View style={styles.textAreaWrapper}>
          <TextInput
            style={[inputStyle, styles.textArea]}
            placeholder="Tap microphone to speak, or type..."
            placeholderTextColor={theme.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            maxLength={300}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[
              styles.micBtn,
              recording && styles.micRecording,
            ]}
            onPress={startVoiceInput}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            disabled={recording}
          >
            <Ionicons name={recording ? 'mic' : 'mic-outline'} size={24} color={recording ? '#FF3B30' : '#0274DF'} />
          </TouchableOpacity>
        </View>
        <ThemedText style={[styles.charCount, { color: theme.textSecondary }]}>{description.length}/300</ThemedText>

        {/* ── Info Box ── */}
        <View style={[styles.infoBox, { backgroundColor: theme.backgroundElement }]}>
          <Ionicons name="information-circle-outline" size={18} color="#0274DF" />
          <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
            Reports are reviewed by our team. Verified reports appear on the Live Map and warn nearby riders.
          </ThemedText>
        </View>

        {/* ── Submit ── */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { opacity: submitting || !gpsReady ? 0.5 : 1 },
          ]}
          onPress={handleSubmit}
          disabled={submitting || !gpsReady}
          activeOpacity={0.85}
          hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}>
          {submitting
            ? <ActivityIndicator color="#fff" size="large" />
            : <>
                <Ionicons name="send" size={22} color="#fff" />
                <ThemedText style={styles.submitText}>Send Report</ThemedText>
              </>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: Spacing.four, paddingBottom: 40 },

  locCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 2, padding: 16, marginBottom: Spacing.four },
  gpsDot: { width: 14, height: 14, borderRadius: 7 },
  locTitle: { fontWeight: '700', fontSize: 15 },
  locCoords: { fontSize: 12, marginTop: 2 },
  refreshBtn: { padding: 4 },

  label: { fontSize: 15, fontWeight: '700', marginBottom: 12, marginTop: 4 },

  severityRow: { flexDirection: 'row', gap: Spacing.three, marginBottom: Spacing.four },
  severityBtn: { 
    flex: 1, 
    borderRadius: 18, 
    paddingVertical: 22, 
    alignItems: 'center', 
    gap: 8,
    justifyContent: 'center',
  },
  severityEmoji: { fontSize: 32 },
  severityLabel: { fontSize: 15, fontWeight: '700' },
  checkIcon: { position: 'absolute', top: 8, right: 8 },

  previewContainer: { position: 'relative', width: '100%', height: 220, borderRadius: 16, overflow: 'hidden', marginBottom: Spacing.four },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeImageBtn: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: 8 },
  photoBadge: { position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  photoActionsRow: { flexDirection: 'row', gap: Spacing.three, marginBottom: Spacing.four },
  photoBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 60, borderRadius: 14 },
  photoBtnText: { fontSize: 15, fontWeight: '700' },

  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  textArea: { minHeight: 120, marginBottom: 4, paddingRight: 56 },
  textAreaWrapper: { position: 'relative' },
  micBtn: { position: 'absolute', right: 10, bottom: 10, backgroundColor: '#0274DF', borderRadius: 24, width: 48, height: 48, justifyContent: 'center', alignItems: 'center', shadowColor: '#0274DF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
  micRecording: { backgroundColor: '#FF3B30', shadowColor: '#FF3B30' },

  charCount: { fontSize: 11, textAlign: 'right', marginBottom: Spacing.three },

  infoBox: { flexDirection: 'row', gap: 12, borderRadius: 14, padding: 16, marginBottom: Spacing.four, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20 },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#0274DF', borderRadius: 18, height: 60,
    shadowColor: '#0274DF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 14, elevation: 6,
  },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 17 },
});

// Simple ThemedText for inline use
function ThemedText({ style, children }: { style?: any; children: React.ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  return <Text style={[{ color: theme.text }, style]}>{children}</Text>;
}

import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme,
  Keyboard,
  Animated,
  Easing,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/hooks/useAuth';
import { Colors, Spacing } from '@/constants/theme';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface RegisterScreenProps {
  navigation: NavigationProp<any>;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { register } = useAuth();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);
  const submittingRef = useRef(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Shake animation for error
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true, easing: Easing.linear }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true, easing: Easing.linear }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true, easing: Easing.linear }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true, easing: Easing.linear }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true, easing: Easing.linear }),
    ]).start();
  };

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  const handleRegister = async () => {
    if (submittingRef.current) return;
    Keyboard.dismiss();
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('empty');
      triggerShake();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      setError('email');
      triggerShake();
      return;
    }

    if (!passwordRegex.test(password)) {
      setError('weak');
      triggerShake();
      return;
    }

    if (password !== confirmPassword) {
      setError('mismatch');
      triggerShake();
      return;
    }

    setError(null);
    setServerError(null);
    submittingRef.current = true;
    setLoading(true);

    try {
      await register(name.trim(), email.trim(), password);
    } catch (requestError: any) {
      setError('auth');
      setServerError(requestError?.message || 'Registration failed. Please try again.');
      triggerShake();
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleLoginPress = () => {
    Keyboard.dismiss();
    navigation.navigate('Login');
  };

  // Auto-focus name on mount
  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none">
          
          {/* Header with illustration */}
          <View style={styles.header}>
            <Animated.View
              style={{
                transform: [{ translateY: shakeAnim }],
              }}>
              <Ionicons name="person-add-outline" size={72} color="#0274DF" style={styles.logo} />
            </Animated.View>
            <ThemedText type="title" style={styles.title}>Create Account</ThemedText>
            <ThemedText type="subtitle" style={styles.subtitle}>
              Join riders making roads safer
            </ThemedText>
          </View>

          {/* Register Card */}
          <Animated.View
            style={{
              ...styles.card,
              transform: [{ translateX: shakeAnim }],
            }}>
            
            {/* Error State - Visual Only */}
            {error && (
              <View style={[
                styles.errorBanner,
                error === 'empty' && styles.errorBannerEmpty,
                error === 'email' && styles.errorBannerEmail,
                error === 'weak' && styles.errorBannerWeak,
                error === 'mismatch' && styles.errorBannerMismatch,
                error === 'auth' && styles.errorBannerAuth,
              ]}>
                <Ionicons 
                  name={error === 'auth' ? 'alert-circle' : error === 'email' ? 'mail-unread' : error === 'weak' ? 'shield-half' : error === 'mismatch' ? 'key-outline' : 'help-circle'} 
                  size={24} 
                  color="#FF3B30" 
                />
                <ThemedText style={styles.errorText}>
                  {error === 'auth' ? (serverError || 'Registration failed. Please try again.') :
                   error === 'email' ? 'Enter a valid email' : 
                   error === 'weak' ? 'Password too weak (8+ chars, upper, lower, number, symbol)' : 
                   error === 'mismatch' ? 'Passwords do not match' : 
                   'Please fill all fields'}
                </ThemedText>
              </View>
            )}

            {/* Name Field */}
            <View style={[
              styles.inputWrapper,
              focusedField === 'name' && styles.inputFocused,
            ]}>
              <Ionicons 
                name="person-outline" 
                size={24} 
                color={focusedField === 'name' ? '#0274DF' : theme.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                ref={nameRef}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.backgroundElement },
                ]}
                placeholder=" "
                placeholderTextColor={theme.textPlaceholder}
                autoCapitalize="words"
                textContentType="name"
                autoComplete="name"
                value={name}
                onChangeText={(text) => { setName(text); setError(null); }}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => emailRef.current?.focus()}
                returnKeyType="next"
                autoFocus
                editable={!loading}
              />
              <ThemedText style={[styles.floatingLabel, { color: focusedField === 'name' || name ? '#0274DF' : theme.textSecondary }]}>
                Full Name
              </ThemedText>
            </View>

            {/* Email Field */}
            <View style={[
              styles.inputWrapper,
              focusedField === 'email' && styles.inputFocused,
              error === 'email' && styles.inputError,
            ]}>
              <Ionicons 
                name="mail-outline" 
                size={24} 
                color={focusedField === 'email' ? '#0274DF' : theme.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                ref={emailRef}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.backgroundElement },
                ]}
                placeholder=" "
                placeholderTextColor={theme.textPlaceholder}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                value={email}
                onChangeText={(text) => { setEmail(text); setError(null); }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => passwordRef.current?.focus()}
                returnKeyType="next"
                editable={!loading}
              />
              <ThemedText style={[styles.floatingLabel, { color: focusedField === 'email' || email ? '#0274DF' : theme.textSecondary }]}>
                Email Address
              </ThemedText>
            </View>

            {/* Password Field */}
            <View style={[
              styles.inputWrapper,
              focusedField === 'password' && styles.inputFocused,
              error === 'weak' && styles.inputError,
            ]}>
              <Ionicons 
                name="lock-closed-outline" 
                size={24} 
                color={focusedField === 'password' ? '#0274DF' : theme.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                ref={passwordRef}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.backgroundElement },
                ]}
                placeholder=" "
                placeholderTextColor={theme.textPlaceholder}
                secureTextEntry={!showPassword}
                textContentType="password"
                autoComplete="new-password"
                value={password}
                onChangeText={(text) => { setPassword(text); setError(null); }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                returnKeyType="next"
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons 
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'} 
                  size={24} 
                  color={theme.textSecondary} 
                />
              </TouchableOpacity>
              <ThemedText style={[styles.floatingLabel, { color: focusedField === 'password' || password ? '#0274DF' : theme.textSecondary }]}>
                Password (8+ chars, Aa, 1, @)
              </ThemedText>
            </View>

            {/* Confirm Password Field */}
            <View style={[
              styles.inputWrapper,
              focusedField === 'confirm' && styles.inputFocused,
              error === 'mismatch' && styles.inputError,
            ]}>
              <Ionicons 
                name="lock-closed-outline" 
                size={24} 
                color={focusedField === 'confirm' ? '#0274DF' : theme.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                ref={confirmPasswordRef}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.backgroundElement },
                ]}
                placeholder=" "
                placeholderTextColor={theme.textPlaceholder}
                secureTextEntry={!showPassword}
                textContentType="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChangeText={(text) => { setConfirmPassword(text); setError(null); }}
                onFocus={() => setFocusedField('confirm')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={handleRegister}
                returnKeyType="go"
                editable={!loading}
              />
              <ThemedText style={[styles.floatingLabel, { color: focusedField === 'confirm' || confirmPassword ? '#0274DF' : theme.textSecondary }]}>
                Confirm Password
              </ThemedText>
            </View>

            {/* Password Requirements Hint */}
            {!password && !confirmPassword && (
              <View style={styles.hintRow}>
                <Ionicons name="information-circle-outline" size={16} color={theme.textSecondary} />
                <ThemedText style={[styles.hintText, { color: theme.textSecondary }]}>
                  Must have: Uppercase, Lowercase, Number, Special symbol (@$!%*?&)
                </ThemedText>
              </View>
            )}

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.button, { backgroundColor: loading ? theme.primaryPressed : '#0274DF' }]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
              hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="large" />
              ) : (
                <>
                  <Ionicons name="person-add-outline" size={24} color="#fff" style={{ marginRight: 8 }} />
                  <ThemedText style={styles.buttonText}>Create Account</ThemedText>
                </>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <TouchableOpacity onPress={handleLoginPress} activeOpacity={0.7} style={styles.linkRow}>
              <ThemedText style={styles.linkText}>Already have account? </ThemedText>
              <ThemedText style={styles.linkBold}>Sign In</ThemedText>
              <Ionicons name="arrow-back-outline" size={18} color="#0274DF" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.four, paddingBottom: Spacing.six },
  
  header: { alignItems: 'center', marginBottom: Spacing.six },
  logo: { marginBottom: Spacing.two, shadowColor: '#0274DF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#0274DF', marginBottom: 4 },
  subtitle: { fontSize: 16, opacity: 0.7, textAlign: 'center' },

  card: { padding: Spacing.five, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16 },

  // Error banners
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 14, marginBottom: Spacing.four, backgroundColor: '#FF3B3015', borderWidth: 1, borderColor: '#FF3B3040' },
  errorBannerEmpty: { backgroundColor: '#FF950015', borderColor: '#FF950040' },
  errorBannerEmail: { backgroundColor: '#0274DF15', borderColor: '#0274DF40' },
  errorBannerWeak: { backgroundColor: '#FF950015', borderColor: '#FF950040' },
  errorBannerMismatch: { backgroundColor: '#FF3B3015', borderColor: '#FF3B3040' },
  errorBannerAuth: { backgroundColor: '#FF3B3015', borderColor: '#FF3B3040' },
  errorText: { flex: 1, fontSize: 13, fontWeight: '500', color: '#FF3B30', lineHeight: 18 },

  // Input wrapper with floating label
  inputWrapper: { position: 'relative', marginBottom: Spacing.three },
  inputFocused: {},
  inputError: {},
  inputIcon: { position: 'absolute', left: 16, top: '50%', marginTop: -12, zIndex: 2 },
  input: { 
    height: 60, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    paddingHorizontal: 56, 
    paddingVertical: 18, 
    fontSize: 17,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  floatingLabel: {
    position: 'absolute',
    left: 56,
    top: 8,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    pointerEvents: 'none',
  },
  eyeButton: { position: 'absolute', right: 12, top: '50%', marginTop: -12, padding: 8 },

  // Password hint
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4, marginBottom: Spacing.two, paddingHorizontal: 4 },
  hintText: { fontSize: 11, opacity: 0.6, lineHeight: 16 },

  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    height: 58, borderRadius: 16, marginTop: Spacing.two,
    elevation: 3, shadowColor: '#0274DF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },

  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.four, gap: 4 },
  linkText: { fontSize: 15, opacity: 0.7 },
  linkBold: { fontSize: 15, fontWeight: 'bold', color: '#0274DF' },
});

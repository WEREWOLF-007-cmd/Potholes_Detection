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

interface LoginScreenProps {
  navigation: NavigationProp<any>;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { login } = useAuth();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const submittingRef = useRef(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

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

  const handleLogin = async () => {
    if (submittingRef.current) return;
    Keyboard.dismiss();
    if (!email.trim() || !password.trim()) {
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

    setError(null);
    setServerError(null);
    submittingRef.current = true;
    setLoading(true);

    try {
      await login(email.trim(), password);
    } catch (requestError: any) {
      setError('auth');
      setServerError(requestError?.message || 'Login failed. Please try again.');
      triggerShake();
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const handleRegisterPress = () => {
    Keyboard.dismiss();
    navigation.navigate('Register');
  };

  // Auto-focus email on mount
  useEffect(() => {
    emailRef.current?.focus();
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
              <Ionicons name="bicycle" size={72} color="#0274DF" style={styles.logo} />
            </Animated.View>
            <ThemedText type="title" style={styles.title}>RoadGuardian</ThemedText>
            <ThemedText type="subtitle" style={styles.subtitle}>
              Tap to start your safe ride
            </ThemedText>
          </View>

          {/* Login Card */}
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
                error === 'auth' && styles.errorBannerAuth,
              ]}>
                <Ionicons 
                  name={error === 'auth' ? 'alert-circle' : error === 'email' ? 'mail-unread' : 'help-circle'} 
                  size={24} 
                  color="#FF3B30" 
                />
                <ThemedText style={styles.errorText}>
                  {error === 'auth' ? (serverError || 'Login failed. Please try again.') :
                   error === 'email' ? 'Enter a valid email' : 
                   'Please fill both fields'}
                </ThemedText>
              </View>
            )}

            {/* Email Field */}
            <View style={[
              styles.inputWrapper,
              emailFocused && styles.inputFocused,
              error === 'email' && styles.inputError,
            ]}>
              <Ionicons 
                name="mail-outline" 
                size={24} 
                color={emailFocused ? '#0274DF' : theme.textSecondary}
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
                onChangeText={(text) => { setEmail(text); setError(null); setServerError(null); }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                onSubmitEditing={() => passwordRef.current?.focus()}
                returnKeyType="next"
                autoFocus
                editable={!loading}
              />
              <ThemedText style={[styles.floatingLabel, { color: emailFocused || email ? '#0274DF' : theme.textSecondary }]}>
                Email Address
              </ThemedText>
            </View>

            {/* Password Field */}
            <View style={[
              styles.inputWrapper,
              passwordFocused && styles.inputFocused,
              error === 'auth' && styles.inputError,
            ]}>
              <Ionicons 
                name="lock-closed-outline" 
                size={24} 
                color={passwordFocused ? '#0274DF' : theme.textSecondary}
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
                autoComplete="password"
                value={password}
                onChangeText={(text) => { setPassword(text); setError(null); setServerError(null); }}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                onSubmitEditing={handleLogin}
                returnKeyType="go"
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
              <ThemedText style={[styles.floatingLabel, { color: passwordFocused || password ? '#0274DF' : theme.textSecondary }]}>
                Password
              </ThemedText>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.button, { backgroundColor: loading ? theme.primaryPressed : '#0274DF' }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
              hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="large" />
              ) : (
                <>
                  <Ionicons name="enter-outline" size={24} color="#fff" style={{ marginRight: 8 }} />
                  <ThemedText style={styles.buttonText}>Sign In</ThemedText>
                </>
              )}
            </TouchableOpacity>

            {/* Register Link */}
            <TouchableOpacity onPress={handleRegisterPress} activeOpacity={0.7} style={styles.linkRow}>
              <ThemedText style={styles.linkText}>New here? </ThemedText>
              <ThemedText style={styles.linkBold}>Create Account</ThemedText>
              <Ionicons name="arrow-forward-outline" size={18} color="#0274DF" style={{ marginLeft: 4 }} />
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

  // Error banners - visual with icons
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 14, marginBottom: Spacing.four, backgroundColor: '#FF3B3015', borderWidth: 1, borderColor: '#FF3B3040' },
  errorBannerEmpty: { backgroundColor: '#FF950015', borderColor: '#FF950040' },
  errorBannerEmail: { backgroundColor: '#0274DF15', borderColor: '#0274DF40' },
  errorBannerAuth: { backgroundColor: '#FF3B3015', borderColor: '#FF3B3040' },
  errorText: { flex: 1, fontSize: 14, fontWeight: '500', color: '#FF3B30' },

  // Input wrapper with floating label
  inputWrapper: { position: 'relative', marginBottom: Spacing.four },
  inputFocused: { 
    // Shadow handled by inner input style 
  },
  inputError: { /* border handled by input */ },
  inputIcon: { position: 'absolute', left: 16, top: '50%', marginTop: -12, zIndex: 2 },
  input: { 
    height: 60, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    paddingHorizontal: 56, 
    paddingVertical: 18, 
    fontSize: 17,
    borderColor: 'transparent', // Handled by wrapper
    backgroundColor: 'transparent',
  },
  floatingLabel: {
    position: 'absolute',
    left: 56,
    top: 8,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    pointerEvents: 'none',
  },
  eyeButton: { position: 'absolute', right: 12, top: '50%', marginTop: -12, padding: 8 },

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

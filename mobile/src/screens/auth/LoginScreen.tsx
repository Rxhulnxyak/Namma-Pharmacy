import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Pressable, 
  Animated, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  ActivityIndicator,
  Alert,
  StatusBar,
  TouchableOpacity,
  TextInput
} from 'react-native';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Svg, { Rect, Circle, Defs, LinearGradient as SvgGradient, Stop, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle,
  Fingerprint,
  Github,
  Chrome
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';

import { useAppDispatch } from '../../store/hooks';
import { setCredentials } from '../../store/slices/authSlice';
import {
  useLoginMutation,
  useGoogleAuthMutation,
} from '../../store/api/authApi';
import { useGoogleAuth, fetchGoogleUserInfo } from '../../services/googleAuth';
import daisyTheme from '../../theme/daisyTheme';

const { width, height } = Dimensions.get('window');

const loginSchema = z.object({
  identifier: z.string().min(1, 'Required')
    .refine(val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[6-9]\d{9}$/.test(val), { 
      message: 'Enter valid email or 10-digit phone' 
    }),
  password: z.string().min(6, 'Min 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const [loginApi, { isLoading: isLoginLoading }] = useLoginMutation();
  const [googleAuthApi, { isLoading: isGoogleLoading }] = useGoogleAuthMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const { request, response, promptAsync } = useGoogleAuth();

  useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleSuccess(response.authentication?.accessToken || '');
    }
  }, [response]);

  const handleGoogleSuccess = async (accessToken: string) => {
    try {
      const userInfo = await fetchGoogleUserInfo(accessToken);
      const result = await googleAuthApi({ accessToken, user: userInfo }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('LoginSuccess', { user: result.data.user, provider: 'google' });
    } catch (e: any) {
      setServerError('Google sign-in failed');
    }
  };

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const result = await loginApi({
        identifier: data.identifier.trim(),
        password: data.password,
      }).unwrap();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('LoginSuccess', { user: result.data.user, provider: 'local' });
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setServerError(e?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Dynamic Animated Background */}
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#0C2D6B', '#1E40AF', '#3B82F6']} style={StyleSheet.absoluteFill} />
        {Array.from({ length: 6 }).map((_, i) => (
          <MotiView
            key={i}
            from={{ scale: 1, opacity: 0.1, translateX: Math.random() * width, translateY: Math.random() * height }}
            animate={{ 
              scale: [1, 1.5, 1], 
              opacity: [0.1, 0.3, 0.1],
              translateX: (Math.random() * width), 
              translateY: (Math.random() * height)
            }}
            transition={{ duration: 10000 + Math.random() * 5000, loop: true, type: 'timing' }}
            style={[styles.bgCircle, { width: 200 + i * 50, height: 200 + i * 50 }]}
          />
        ))}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <MotiView from={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} style={styles.logoBox}>
            <View style={styles.logoPill}>
              <View style={styles.logoIcon}>
                <ShieldCheck size={32} color="#FFF" strokeWidth={2.5} />
              </View>
            </View>
            <Text style={styles.brandName}>NEXUS</Text>
            <Text style={styles.brandSub}>DIGITAL PHARMACY</Text>
          </MotiView>

          <MotiView from={{ opacity: 0, translateY: 40 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 300 }} style={styles.glassCard}>
            <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="light" style={styles.blurWrap}>
              <Text style={styles.welcomeTitle}>Welcome Back</Text>
              <Text style={styles.welcomeSub}>Manage your health with precision</Text>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Identifier</Text>
                  <Controller
                    control={control}
                    name="identifier"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.inputWrapper, errors.identifier && styles.inputError]}>
                        <Mail size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                          placeholder="Email or Phone"
                          placeholderTextColor="#94A3B8"
                          style={styles.textInput}
                          value={value}
                          onChangeText={onChange}
                          autoCapitalize="none"
                        />
                      </View>
                    )}
                  />
                  {errors.identifier && <Text style={styles.errorText}>{errors.identifier.message}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Security Key</Text>
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                        <Lock size={18} color="#64748B" style={styles.inputIcon} />
                        <TextInput
                          placeholder="Password"
                          placeholderTextColor="#94A3B8"
                          style={styles.textInput}
                          value={value}
                          onChangeText={onChange}
                          secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                          {showPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                        </TouchableOpacity>
                      </View>
                    )}
                  />
                  {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}
                </View>

                <TouchableOpacity 
                   style={styles.forgotBtn} 
                   onPress={() => {
                     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                     navigation.navigate('ForgotPassword');
                   }}
                >
                  <Text style={styles.forgotText}>Lost your key?</Text>
                </TouchableOpacity>

                {serverError && (
                  <View style={styles.serverError}>
                    <AlertCircle size={16} color={daisyTheme.colors.error} />
                    <Text style={styles.serverErrorText}>{serverError}</Text>
                  </View>
                )}

                <TouchableOpacity 
                  activeOpacity={0.9} 
                  style={styles.loginBtn}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoginLoading}
                >
                  <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.btnGradient}>
                    {isLoginLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <>
                        <Text style={styles.btnText}>Sign In</Text>
                        <ArrowRight size={20} color="#FFF" strokeWidth={2.5} />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <View style={styles.dividerRow}>
                <View style={styles.line} />
                <Text style={styles.dividerText}>Secure Connect</Text>
                <View style={styles.line} />
              </View>

              <View style={styles.socialRow}>
                <TouchableOpacity style={styles.socialBtn} onPress={() => promptAsync()} disabled={isGoogleLoading}>
                  {isGoogleLoading ? <ActivityIndicator color="#0C2D6B" size="small" /> : <Chrome size={20} color="#0C2D6B" />}
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialBtn}>
                  <Fingerprint size={24} color="#0C2D6B" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialBtn}>
                  <Github size={20} color="#0C2D6B" />
                </TouchableOpacity>
              </View>
            </BlurView>
          </MotiView>

          <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 800 }} style={styles.footer}>
            <Text style={styles.footerText}>New to Nexus?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.joinText}>Initialize Account</Text>
            </TouchableOpacity>
          </MotiView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C2D6B' },
  bgCircle: { position: 'absolute', backgroundColor: '#FFF', borderRadius: 200, opacity: 0.1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  
  logoBox: { alignItems: 'center', marginTop: height * 0.08, marginBottom: 40 },
  logoPill: { width: 80, height: 80, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  logoIcon: { width: 64, height: 64, borderRadius: 24, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#3B82F6', shadowOpacity: 0.5, shadowRadius: 20 },
  brandName: { color: '#FFF', fontSize: 24, fontFamily: daisyTheme.fonts.heading, letterSpacing: 8, marginTop: 16 },
  brandSub: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, letterSpacing: 2, marginTop: 4 },

  glassCard: { borderRadius: 32, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', ...daisyTheme.shadow.card, shadowOpacity: 0.2 },
  blurWrap: { padding: 28 },
  welcomeTitle: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  welcomeSub: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 4, marginBottom: 32 },

  form: { gap: 20 },
  inputGroup: { gap: 8 },
  inputLabel: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B', marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 16, paddingHorizontal: 16, height: 56, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputError: { borderColor: daisyTheme.colors.error + '50' },
  inputIcon: { marginRight: 12 },
  textInput: { flex: 1, fontSize: 15, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  errorText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyMedium, color: daisyTheme.colors.error, marginLeft: 4 },

  forgotBtn: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#2563EB' },

  serverError: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12 },
  serverErrorText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: daisyTheme.colors.error, flex: 1 },

  loginBtn: { height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button, marginTop: 12 },
  btnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  btnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 32 },
  line: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
  dividerText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1 },

  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  socialBtn: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9', ...daisyTheme.shadow.card, shadowOpacity: 0.05 },

  footer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 40 },
  footerText: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)' },
  joinText: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF', textDecorationLine: 'underline' }
});

import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  Animated, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  ActivityIndicator,
  Dimensions,
  Alert,
  StatusBar,
  TextInput,
  TouchableOpacity
} from 'react-native';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  UserPlus, 
  Check,
  AlertCircle,
  Briefcase
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../store/hooks';
import { useRegisterMutation } from '../../store/api/authApi';
import daisyTheme from '../../theme/daisyTheme';
import PasswordStrength from '../../components/ui/PasswordStrength';

const { width, height } = Dimensions.get('window');

const signupSchema = z.object({
  firstName: z.string().min(2, 'Min 2 characters').regex(/^[a-zA-Z\s]+$/, 'Only letters'),
  lastName: z.string().min(2, 'Min 2 characters').regex(/^[a-zA-Z\s]+$/, 'Only letters'),
  email: z.string().email('Enter valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter valid 10-digit number'),
  password: z.string().min(8, 'Min 8 chars')
    .regex(/[A-Z]/, 'Need uppercase')
    .regex(/[0-9]/, 'Need number')
    .regex(/[!@#$%^&*]/, 'Need special char'),
  confirmPassword: z.string().min(1, 'Confirm password'),
  agreeTerms: z.boolean().refine(v => v === true, 'Accept terms'),
}).refine(d => d.password === d.confirmPassword, {
  message: 'No match',
  path: ['confirmPassword'],
});

type SignupFormValues = z.infer<typeof signupSchema>;

export default function RegisterScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const [registerApi, { isLoading: isRegisterLoading }] = useRegisterMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
    defaultValues: { agreeTerms: false }
  });

  const watchedPassword = watch('password', '');
  const watchedAgreeTerms = watch('agreeTerms');

  const onSubmit = async (data: SignupFormValues) => {
    setServerError(null);
    try {
      const result = await registerApi({
        name: `${data.firstName} ${data.lastName}`.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        password: data.password,
      }).unwrap();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('LoginSuccess', { user: result.data.user, provider: 'local', isNewUser: true });
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setServerError(e?.data?.message || 'Registration failed');
    }
  };

  const toggleCheckbox = () => {
    setValue('agreeTerms', !watchedAgreeTerms, { shouldValidate: true });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Shapes */}
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#0C2D6B', '#1E40AF', '#1E3A8A']} style={StyleSheet.absoluteFill} />
        {Array.from({ length: 4 }).map((_, i) => (
          <MotiView
            key={i}
            from={{ scale: 1, opacity: 0.1, translateX: Math.random() * width, translateY: Math.random() * height }}
            animate={{ 
              scale: [1, 1.4, 1], 
              opacity: [0.1, 0.2, 0.1],
              translateX: (Math.random() * width), 
              translateY: (Math.random() * height)
            }}
            transition={{ duration: 12000, loop: true, type: 'timing' }}
            style={[styles.bgCircle, { width: 300, height: 300, borderRadius: 150 }]}
          />
        ))}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} style={styles.topInfo}>
            <View style={styles.iconCircle}>
              <UserPlus size={32} color={daisyTheme.colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.mainTitle}>Create Account</Text>
            <Text style={styles.subtext}>Join thousands of healthy families</Text>
          </MotiView>

          <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 200 }} style={styles.glassCard}>
            <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="light" style={styles.blurWrap}>
              
              <View style={styles.formRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>First Name</Text>
                  <Controller control={control} name="firstName" render={({ field: { onChange, value } }) => (
                    <View style={[styles.inputBox, errors.firstName && styles.inputBoxError]}>
                      <User size={16} color="#94A3B8" />
                      <TextInput placeholder="John" placeholderTextColor="#94A3B8" style={styles.textInput} value={value} onChangeText={onChange} />
                    </View>
                  )}/>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Last Name</Text>
                  <Controller control={control} name="lastName" render={({ field: { onChange, value } }) => (
                    <View style={[styles.inputBox, errors.lastName && styles.inputBoxError]}>
                      <TextInput placeholder="Doe" placeholderTextColor="#94A3B8" style={[styles.textInput, { paddingLeft: 0 }]} value={value} onChangeText={onChange} />
                    </View>
                  )}/>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <Controller control={control} name="email" render={({ field: { onChange, value } }) => (
                  <View style={[styles.inputBox, errors.email && styles.inputBoxError]}>
                    <Mail size={16} color="#94A3B8" />
                    <TextInput placeholder="you@email.com" placeholderTextColor="#94A3B8" style={styles.textInput} value={value} onChangeText={onChange} autoCapitalize="none" keyboardType="email-address" />
                  </View>
                )}/>
                {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Mobile Number</Text>
                <Controller control={control} name="phone" render={({ field: { onChange, value } }) => (
                  <View style={[styles.inputBox, errors.phone && styles.inputBoxError]}>
                    <Phone size={16} color="#94A3B8" />
                    <Text style={styles.prefix}>+91</Text>
                    <TextInput placeholder="9876543210" placeholderTextColor="#94A3B8" style={styles.textInput} value={value} onChangeText={onChange} keyboardType="phone-pad" />
                  </View>
                )}/>
                {errors.phone && <Text style={styles.errorText}>{errors.phone.message}</Text>}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Security Key</Text>
                <Controller control={control} name="password" render={({ field: { onChange, value } }) => (
                  <View>
                    <View style={[styles.inputBox, errors.password && styles.inputBoxError]}>
                      <Lock size={16} color="#94A3B8" />
                      <TextInput placeholder="Min 8 characters" placeholderTextColor="#94A3B8" style={styles.textInput} value={value} onChangeText={onChange} secureTextEntry={!showPassword} />
                      <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                      </TouchableOpacity>
                    </View>
                    <PasswordStrength password={watchedPassword} />
                  </View>
                )}/>
                {errors.password && <Text style={styles.errorText}>{errors.password.message}</Text>}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Confirm Key</Text>
                <Controller control={control} name="confirmPassword" render={({ field: { onChange, value } }) => (
                  <View style={[styles.inputBox, errors.confirmPassword && styles.inputBoxError]}>
                    <ShieldCheck size={16} color="#94A3B8" />
                    <TextInput placeholder="••••••••" placeholderTextColor="#94A3B8" style={styles.textInput} value={value} onChangeText={onChange} secureTextEntry={!showConfirmPassword} />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                    </TouchableOpacity>
                  </View>
                )}/>
                {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>}
              </View>

              <TouchableOpacity activeOpacity={0.8} style={styles.termsRow} onPress={toggleCheckbox}>
                <View style={[styles.checkbox, watchedAgreeTerms && styles.checkboxActive]}>
                  {watchedAgreeTerms && <Check size={12} color="#FFF" strokeWidth={3} />}
                </View>
                <Text style={styles.termsText}>I accept the <Text style={styles.link}>Policies</Text> & <Text style={styles.link}>Usage Terms</Text></Text>
              </TouchableOpacity>

              {serverError && (
                <View style={styles.serverError}>
                  <AlertCircle size={16} color={daisyTheme.colors.error} />
                  <Text style={styles.serverErrorValue}>{serverError}</Text>
                </View>
              )}

              <TouchableOpacity activeOpacity={0.9} style={styles.submitBtn} onPress={handleSubmit(onSubmit)} disabled={isRegisterLoading}>
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.btnGrad}>
                  {isRegisterLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnLabel}>Create Nexus Account</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </BlurView>
          </MotiView>

          <View style={styles.footer}>
            <Text style={styles.footerBase}>Already a member?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Authorize Now</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C2D6B' },
  bgCircle: { position: 'absolute', backgroundColor: '#FFF' },
  header: { paddingHorizontal: 20 },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  
  scrollContent: { paddingHorizontal: 20, paddingBottom: 60 },
  topInfo: { alignItems: 'center', marginVertical: 32 },
  iconCircle: { width: 72, height: 72, borderRadius: 26, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', ...daisyTheme.shadow.card, shadowColor: '#3B82F6' },
  mainTitle: { fontSize: 28, fontFamily: daisyTheme.fonts.heading, color: '#FFF', marginTop: 16 },
  subtext: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.6)', marginTop: 4 },

  glassCard: { borderRadius: 32, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', ...daisyTheme.shadow.card, shadowOpacity: 0.2 },
  blurWrap: { padding: 24, gap: 16 },
  
  formRow: { flexDirection: 'row', gap: 12 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B', marginLeft: 4 },
  inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 14, paddingHorizontal: 14, height: 50, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputBoxError: { borderColor: daisyTheme.colors.error + '40' },
  textInput: { flex: 1, marginLeft: 10, fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  prefix: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B', marginLeft: 8 },
  errorText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyMedium, color: daisyTheme.colors.error, marginLeft: 6 },

  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  checkbox: { width: 20, height: 20, borderRadius: 6, backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  checkboxActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  termsText: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#475569' },
  link: { fontFamily: daisyTheme.fonts.bodyBold, color: '#2563EB', textDecorationLine: 'underline' },

  serverError: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12 },
  serverErrorValue: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: daisyTheme.colors.error, flex: 1 },

  submitBtn: { height: 56, borderRadius: 18, overflow: 'hidden', ...daisyTheme.shadow.button, marginTop: 8 },
  btnGrad: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  btnLabel: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },

  footer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 32 },
  footerBase: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)' },
  loginLink: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF', textDecorationLine: 'underline' }
});

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Alert
} from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Lock, ArrowLeft, CheckCircle, Eye, EyeOff, AlertCircle, Hash } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import daisyTheme from '../../theme/daisyTheme';
import { useResetPasswordMutation } from '../../store/api/authApi';

const { width, height } = Dimensions.get('window');

export default function ResetPasswordScreen({ navigation, route }: any) {
  const { identifier } = route.params || {};
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const handleReset = async () => {
    if (otp.length !== 6) {
      setError('Please enter valid 6-digit OTP');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError(null);
    try {
      await resetPassword({ identifier, otp, newPassword }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Success', 
        'Your password has been reset successfully. Please sign in with your new key.',
        [{ text: 'Sign In', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err?.data?.message || 'Reset failed. Please check your OTP.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#0C2D6B', '#1E40AF', '#3B82F6']} style={StyleSheet.absoluteFill} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#FFF" />
          </TouchableOpacity>

          <MotiView 
            from={{ opacity: 0, translateY: 40 }} 
            animate={{ opacity: 1, translateY: 0 }} 
            style={styles.content}
          >
            <View style={styles.iconCircle}>
              <Lock size={40} color={daisyTheme.colors.primary} />
            </View>
            
            <Text style={styles.title}>Secure Reset</Text>
            <Text style={styles.subtitle}>
              We've sent a code to {identifier}. Enter it below along with your new password.
            </Text>

            <View style={styles.glassCard}>
              <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="light" style={styles.blurWrap}>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>OTP Verification</Text>
                  <View style={[styles.inputWrapper, error && styles.inputError]}>
                    <Hash size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      placeholder="6-Digit Code"
                      placeholderTextColor="#94A3B8"
                      style={styles.textInput}
                      value={otp}
                      onChangeText={(val) => setOtp(val.replace(/[^0-9]/g, ''))}
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>New Password</Text>
                  <View style={[styles.inputWrapper, error && styles.inputError]}>
                    <Lock size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Min 6 characters"
                      placeholderTextColor="#94A3B8"
                      style={styles.textInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Confirm New Password</Text>
                  <View style={[styles.inputWrapper, error && styles.inputError]}>
                    <CheckCircle size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Repeat password"
                      placeholderTextColor="#94A3B8"
                      style={styles.textInput}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                    />
                  </View>
                </View>

                {error && (
                  <View style={styles.errorBox}>
                    <AlertCircle size={16} color={daisyTheme.colors.error} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <TouchableOpacity 
                   activeOpacity={0.9} 
                   style={styles.resetBtn}
                   onPress={handleReset}
                   disabled={isLoading}
                >
                  <LinearGradient colors={['#10B981', '#059669']} style={styles.btnGradient}>
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text style={styles.btnText}>Update Password</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </BlurView>
            </View>
          </MotiView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C2D6B' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { marginTop: height * 0.06, width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  
  content: { alignItems: 'center', marginTop: 20 },
  iconCircle: { width: 84, height: 84, borderRadius: 32, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 24, shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 20 },
  title: { fontSize: 28, fontFamily: daisyTheme.fonts.heading, color: '#FFF', textAlign: 'center' },
  subtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 12, lineHeight: 20, paddingHorizontal: 20 },

  glassCard: { width: '100%', marginTop: 32, borderRadius: 32, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', ...daisyTheme.shadow.card },
  blurWrap: { padding: 24 },
  
  inputGroup: { gap: 6, marginBottom: 16 },
  inputLabel: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B', marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 16, paddingHorizontal: 16, height: 52, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputError: { borderColor: daisyTheme.colors.error + '50' },
  inputIcon: { marginRight: 12 },
  textInput: { flex: 1, fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12, marginBottom: 20 },
  errorText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: daisyTheme.colors.error, flex: 1 },

  resetBtn: { height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button, marginTop: 8 },
  btnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  btnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' }
});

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
import { Mail, ArrowLeft, Send, AlertCircle } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import daisyTheme from '../../theme/daisyTheme';
import { useForgotPasswordMutation } from '../../store/api/authApi';

const { width, height } = Dimensions.get('window');

export default function ForgotPasswordScreen({ navigation }: any) {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSendOTP = async () => {
    if (!identifier.trim()) {
      setError('Please enter your email or phone');
      return;
    }
    setError(null);
    try {
      const result = await forgotPassword({ identifier: identifier.trim() }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      if (result.devOtp) {
        Alert.alert(
          "Development OTP",
          `For testing, your OTP is: ${result.devOtp}`,
          [{ text: "Copy & Continue", onPress: () => navigation.navigate('ResetPassword', { identifier: identifier.trim() }) }]
        );
      } else {
        navigation.navigate('ResetPassword', { identifier: identifier.trim() });
      }
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err?.data?.message || 'Failed to send OTP. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Background */}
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
              <Mail size={40} color={daisyTheme.colors.primary} />
            </View>
            
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              Enter your registered email or phone number. We'll send you a 6-digit OTP to reset your key.
            </Text>

            <View style={styles.glassCard}>
              <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="light" style={styles.blurWrap}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Registered Identifier</Text>
                  <View style={[styles.inputWrapper, error && styles.inputError]}>
                    <Mail size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Email or Phone"
                      placeholderTextColor="#94A3B8"
                      style={styles.textInput}
                      value={identifier}
                      onChangeText={(val) => {
                        setIdentifier(val);
                        if (error) setError(null);
                      }}
                      autoCapitalize="none"
                    />
                  </View>
                  {error && (
                    <View style={styles.errorBox}>
                      <AlertCircle size={14} color={daisyTheme.colors.error} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity 
                  activeOpacity={0.9} 
                  style={styles.sendBtn}
                  onPress={handleSendOTP}
                  disabled={isLoading}
                >
                  <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.btnGradient}>
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <>
                        <Text style={styles.btnText}>Send OTP</Text>
                        <Send size={18} color="#FFF" />
                      </>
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
  
  content: { alignItems: 'center', marginTop: 40 },
  iconCircle: { width: 84, height: 84, borderRadius: 32, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 24, shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 20 },
  title: { fontSize: 28, fontFamily: daisyTheme.fonts.heading, color: '#FFF', textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 12, lineHeight: 22, paddingHorizontal: 20 },

  glassCard: { width: '100%', marginTop: 40, borderRadius: 32, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', ...daisyTheme.shadow.card },
  blurWrap: { padding: 28 },
  
  inputGroup: { gap: 8, marginBottom: 24 },
  inputLabel: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B', marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 16, paddingHorizontal: 16, height: 56, borderWidth: 1.5, borderColor: '#F1F5F9' },
  inputError: { borderColor: daisyTheme.colors.error + '50' },
  inputIcon: { marginRight: 12 },
  textInput: { flex: 1, fontSize: 15, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, marginLeft: 4 },
  errorText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyMedium, color: daisyTheme.colors.error },

  sendBtn: { height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  btnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  btnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' }
});

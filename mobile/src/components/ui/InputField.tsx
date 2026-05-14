import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  Animated, 
  Pressable, 
  KeyboardTypeOptions,
  ViewStyle,
  Platform,
} from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertCircle } from 'lucide-react-native';
import daisyTheme from '../../theme/daisyTheme';

interface InputFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  leftIcon: React.ReactNode;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  containerStyle?: ViewStyle;
  prefix?: string;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  leftIcon,
  rightIcon,
  secureTextEntry,
  error,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  containerStyle,
  prefix,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(focusAnim, {
      toValue: isFocused ? 1 : 0,
      damping: 15,
      stiffness: 150,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      error ? daisyTheme.colors.error : 'rgba(100, 116, 139, 0.12)', 
      daisyTheme.colors.primary
    ],
  });

  const shadowOpacity = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.08],
  });

  const elevation = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 4],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.labelRow}>
        <MotiView
          animate={{ 
            translateX: isFocused ? 4 : 0,
            scale: isFocused ? 1.05 : 1
          }}
          transition={{ type: 'spring', damping: 15 }}
        >
          <Text style={[
            styles.labelText, 
            isFocused && { color: daisyTheme.colors.primary }
          ]}>
            {label}
          </Text>
        </MotiView>
      </View>

      <Animated.View style={[
        styles.inputWrapper, 
        { 
          borderColor, 
          shadowOpacity,
          elevation,
          borderWidth: isFocused ? 1.5 : 1.2
        }
      ]}>
        <View style={styles.iconContainer}>
          {React.cloneElement(leftIcon as React.ReactElement, {
            color: isFocused ? daisyTheme.colors.primary : '#94A3B8',
            size: 20,
            strokeWidth: 2.2
          })}
        </View>

        {prefix && (
          <Text style={styles.prefixText}>{prefix}</Text>
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={daisyTheme.colors.primary}
          style={styles.textInput}
        />

        {rightIcon && (
          <View style={styles.rightIconContainer}>
            {rightIcon}
          </View>
        )}
      </Animated.View>

      {error && (
        <MotiView
          from={{ opacity: 0, translateY: -8, scale: 0.95 }}
          animate={{ opacity: 1, translateY: 0, scale: 1 }}
          style={styles.errorContainer}
        >
          <AlertCircle size={12} color={daisyTheme.colors.error} style={{ marginRight: 4 }} />
          <Text style={styles.errorText}>{error}</Text>
        </MotiView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingLeft: 4 },
  labelText: { 
    fontFamily: daisyTheme.fonts.heading, 
    fontSize: 12, 
    color: '#64748B', 
    letterSpacing: 0.5,
    textTransform: 'uppercase'
  },
  inputWrapper: { 
    height: 58, 
    borderRadius: 18, 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    gap: 12, 
    backgroundColor: '#FFF',
    shadowColor: '#0C2D6B',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
  },
  iconContainer: { width: 24, justifyContent: 'center', alignItems: 'center' },
  prefixText: { 
    fontFamily: daisyTheme.fonts.bodySemiBold, 
    fontSize: 15, 
    color: '#1E293B', 
    marginRight: -4 
  },
  textInput: { 
    flex: 1, 
    height: '100%', 
    fontFamily: daisyTheme.fonts.bodyMedium, 
    fontSize: 15, 
    color: '#0C2D6B',
    marginTop: Platform.OS === 'android' ? 2 : 0
  },
  rightIconContainer: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 6, 
    paddingLeft: 4 
  },
  errorText: { 
    fontFamily: daisyTheme.fonts.bodySemiBold, 
    fontSize: 12, 
    color: daisyTheme.colors.error 
  },
});

export default InputField;

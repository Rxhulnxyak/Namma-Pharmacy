import React, { useState } from 'react';
import { 
  StyleSheet, 
  TextInput, 
  View, 
  Text, 
  ViewStyle,
  Animated,
  Platform
} from 'react-native';
import { MotiView } from 'moti';
import daisyTheme from '../../theme/daisyTheme';

interface InputProps {
  label?: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  style?: ViewStyle;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ 
  label, 
  placeholder, 
  value, 
  onChangeText, 
  secureTextEntry, 
  error, 
  style,
  keyboardType = 'default',
  leftIcon,
  rightIcon
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[
          styles.label,
          isFocused && { color: daisyTheme.colors.primary }
        ]}>
          {label}
        </Text>
      )}
      
      <MotiView 
        animate={{
          borderColor: error ? daisyTheme.colors.error : (isFocused ? daisyTheme.colors.primary : '#F1F5F9'),
          backgroundColor: isFocused ? '#FFF' : '#F8FAFC',
          scale: isFocused ? 1.01 : 1,
        }}
        transition={{ type: 'timing', duration: 200 }}
        style={[
          styles.inputWrapper,
          isFocused && styles.inputFocused,
          error && styles.inputError
        ]}
      >
        {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
        
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
          selectionColor={daisyTheme.colors.primary}
        />

        {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
      </MotiView>

      {error && (
        <MotiView 
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={styles.errorContainer}
        >
          <Text style={styles.errorText}>{error}</Text>
        </MotiView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color: '#64748B',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    height: 58,
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.02,
  },
  inputFocused: {
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  inputError: {
    borderColor: daisyTheme.colors.error,
    backgroundColor: '#FFF1F2',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#0C2D6B',
    fontFamily: daisyTheme.fonts.bodyMedium,
  },
  iconLeft: {
    marginRight: 12,
  },
  iconRight: {
    marginLeft: 12,
  },
  errorContainer: {
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    color: daisyTheme.colors.error,
    fontSize: 12,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
});

export default Input;

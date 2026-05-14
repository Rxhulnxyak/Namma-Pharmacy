import React, { useState, useEffect } from 'react';
import { 
  View, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Text, 
  Dimensions,
  Platform
} from 'react-native';
import { Search, X, Clock, ArrowRight } from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSearch: (text: string) => void;
  recentSearches: string[];
  onRemoveRecent: (text: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  value, 
  onChangeText, 
  onSearch, 
  recentSearches,
  onRemoveRecent
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.container}>
      <MotiView 
        animate={{ 
          scale: isFocused ? 1.02 : 1,
          borderColor: isFocused ? daisyTheme.colors.primary : 'rgba(100, 116, 139, 0.12)',
        }}
        transition={{ type: 'spring', damping: 15 }}
        style={styles.inputOuter}
      >
        <Search size={20} color={isFocused ? daisyTheme.colors.primary : '#94A3B8'} strokeWidth={2.5} />
        <TextInput
          placeholder="Search medicines, health products..."
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          style={styles.input}
          onSubmitEditing={() => onSearch(value)}
          returnKeyType="search"
          selectionColor={daisyTheme.colors.primary}
        />
        <AnimatePresence>
          {value.length > 0 && (
            <MotiView 
              from={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
            >
              <TouchableOpacity 
                onPress={() => {
                  onChangeText('');
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }} 
                style={styles.clearBtn}
              >
                <X size={16} color="#64748B" strokeWidth={3} />
              </TouchableOpacity>
            </MotiView>
          )}
        </AnimatePresence>
      </MotiView>

      <AnimatePresence>
        {isFocused && recentSearches.length > 0 && (
          <MotiView 
            from={{ opacity: 0, translateY: -10, scale: 0.95 }}
            animate={{ opacity: 1, translateY: 0, scale: 1 }}
            exit={{ opacity: 0, translateY: -10, scale: 0.95 }}
            style={styles.recentDropdown}
          >
            <View style={styles.recentHeader}>
              <Clock size={14} color="#94A3B8" />
              <Text style={styles.recentTitle}>Recently Searched</Text>
            </View>
            <View style={styles.chipsContainer}>
              {recentSearches.map((item) => (
                <MotiView 
                  key={item}
                  from={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <TouchableOpacity 
                    onPress={() => {
                      onChangeText(item);
                      onSearch(item);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                    style={styles.chip}
                  >
                    <Text style={styles.chipText}>{item}</Text>
                    <TouchableOpacity 
                      onPress={() => onRemoveRecent(item)}
                      style={styles.chipRemove}
                    >
                      <X size={12} color={daisyTheme.colors.primary} strokeWidth={3} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </MotiView>
              ))}
            </View>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    zIndex: 100,
  },
  inputOuter: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.04,
  },
  input: {
    flex: 1,
    fontFamily: daisyTheme.fonts.bodyMedium,
    fontSize: 15,
    marginLeft: 12,
    color: '#0C2D6B',
    height: '100%',
    paddingTop: Platform.OS === 'android' ? 2 : 0
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentDropdown: {
    marginTop: 12,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    position: 'absolute',
    top: 70,
    left: 20,
    right: 20,
    zIndex: 1000,
    ...Platform.select({
      ios: {
        shadowColor: '#0C2D6B',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  recentTitle: {
    fontSize: 11,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  chipText: {
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color: daisyTheme.colors.primary,
  },
  chipRemove: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

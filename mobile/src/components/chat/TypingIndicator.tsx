import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import daisyTheme from '../../theme/daisyTheme';

export function TypingIndicator() {
  return (
    <MotiView 
      from={{ opacity: 0, translateX: -20, scale: 0.9 }}
      animate={{ opacity: 1, translateX: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 15 }}
      style={s.row}
    >
      {/* AI Avatar */}
      <View style={s.avatar}>
        <Text style={s.avatarTxt}>N</Text>
      </View>

      {/* Typing bubble */}
      <View style={s.bubble}>
        {/* "Nexus AI is typing..." label */}
        <Text style={s.label}>Nexus AI is typing...</Text>

        {/* 3 animated bouncing dots */}
        <View style={s.dotsRow}>
          {[0, 1, 2].map(i => (
            <MotiView
              key={i}
              from={{ translateY: 0, backgroundColor: '#BBDEFB' }}
              animate={{ 
                translateY: -6, 
                backgroundColor: '#1565C0' 
              }}
              transition={{ 
                loop: true, 
                duration: 600, 
                delay: i * 150, 
                type: 'timing' 
              }}
              style={s.dot}
            />
          ))}
        </View>
      </View>
    </MotiView>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection:  'row',
    alignItems:     'flex-end',
    gap:            10,
    paddingRight:   60,
    marginBottom:   4,
  },
  avatar: {
    width:           32,
    height:          32,
    borderRadius:    16,
    backgroundColor: '#1565C0',
    alignItems:      'center',
    justifyContent:  'center',
    marginBottom:    2,
    flexShrink:      0,
    ...daisyTheme.shadow.card,
  },
  avatarTxt: {
    color:      '#fff',
    fontSize:   12,
    fontFamily: daisyTheme.fonts.heading,
    fontWeight: '800',
  },
  bubble: {
    backgroundColor: '#fff',
    borderRadius:    18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical:  12,
    borderWidth:     1,
    borderColor:     '#E2E8F0',
    gap:             6,
    ...daisyTheme.shadow.card,
  },
  label: {
    fontSize:   11,
    color:      '#64748B',
    fontStyle:  'italic',
    fontFamily: daisyTheme.fonts.bodySemiBold,
  },
  dotsRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            6,
    height:         10,
    marginTop:      2,
  },
  dot: {
    width:        8,
    height:       8,
    borderRadius: 4,
  },
});

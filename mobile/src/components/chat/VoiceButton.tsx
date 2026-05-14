import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { Mic, X, Send } from 'lucide-react-native';
import daisyTheme from '../../theme/daisyTheme';

interface Props {
  isRecording:       boolean;
  duration:          number;
  onStart:           () => void;
  onStop:            () => void;
  onCancel:          () => void;
}

const formatDuration = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export function VoiceButton({ isRecording, duration, onStart, onStop, onCancel }: Props) {

  // ── Not recording: show mic icon button (HOLD TO RECORD) ──
  if (!isRecording) {
    return (
      <Pressable
        style={s.micBtn}
        onLongPress={onStart}          
        onPressOut={onStop}            // release finger = stop + send
        delayLongPress={200}           
        hitSlop={12}
      >
        <Mic size={20} color={daisyTheme.colors.primary} strokeWidth={2.5} />
      </Pressable>
    );
  }

  // ── Recording: show animated waveform + stop/cancel ──────
  return (
    <MotiView 
      from={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={s.recordingRow}
    >
      {/* Cancel button */}
      <Pressable style={s.cancelBtn} onPress={onCancel} hitSlop={10}>
        <X size={20} color="#EF4444" strokeWidth={2.5} />
      </Pressable>

      {/* Recording indicator */}
      <View style={s.recordingPill}>
        {/* Pulsing red dot */}
        <MotiView
          from={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ loop: true, duration: 600, type: 'timing' }}
          style={s.recDot}
        />

        {/* Animated waveform bars */}
        <View style={s.waveform}>
          {[0.4, 0.8, 0.5, 1, 0.6, 0.9, 0.4, 0.7, 0.5].map((h, i) => (
            <MotiView
              key={i}
              from={{ height: 4 }}
              animate={{ height: h * 20 }}
              transition={{ loop: true, duration: 400, delay: i * 50, type: 'timing' }}
              style={s.waveBar}
            />
          ))}
        </View>

        {/* Duration timer */}
        <Text style={s.durationTxt}>{formatDuration(duration)}</Text>
      </View>

      {/* Release indicator (visual cue) */}
      <View style={s.releaseHint}>
        <Text style={s.releaseTxt}>Release to send</Text>
      </View>
    </MotiView>
  );
}

const s = StyleSheet.create({
  micBtn: {
    width:           44,
    height:          44,
    borderRadius:    22,
    backgroundColor: '#F1F5F9',
    borderWidth:     1,
    borderColor:     '#E2E8F0',
    alignItems:      'center',
    justifyContent:  'center',
    flexShrink:      0,
  },
  recordingRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            10,
    flex:           1,
    height:         44,
  },
  cancelBtn: {
    width:           38,
    height:         38,
    borderRadius:    19,
    backgroundColor: '#FEF2F2',
    borderWidth:     1,
    borderColor:     '#FECACA',
    alignItems:      'center',
    justifyContent:  'center',
    flexShrink:      0,
  },
  recordingPill: {
    flex:            1,
    height:          40,
    backgroundColor: '#FEF2F2',
    borderRadius:    20,
    borderWidth:     1,
    borderColor:     '#FECACA',
    flexDirection:   'row',
    alignItems:      'center',
    paddingHorizontal: 12,
    gap:             10,
  },
  recDot: {
    width:           8,
    height:          8,
    borderRadius:    4,
    backgroundColor: '#EF4444',
  },
  waveform: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            3,
    flex:           1,
  },
  waveBar: {
    width:           3,
    backgroundColor: '#EF4444',
    borderRadius:    2,
  },
  durationTxt: {
    fontSize:        13,
    fontFamily:      daisyTheme.fonts.bodyBold,
    color:           '#C62828',
  },
  releaseHint: {
    position:        'absolute',
    top:             -30,
    right:           0,
    left:            0,
    alignItems:      'center',
  },
  releaseTxt: {
    fontSize:        11,
    color:           '#64748B',
    fontFamily:      daisyTheme.fonts.bodySemiBold,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius:    10,
  },
});

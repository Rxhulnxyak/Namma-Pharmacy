import { useState, useRef, useCallback, useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

interface UseVoiceInputResult {
  isRecording:       boolean;
  recordingDuration: number;  // seconds
  startRecording:    () => Promise<void>;
  stopAndSend:       () => Promise<string | null>;
  cancelRecording:   () => Promise<void>;
  permissionGranted: boolean;
}

export const useVoiceInput = (): UseVoiceInputResult => {
  const [isRecording, setIsRecording]         = useState(false);
  const [recordingDuration, setDuration]       = useState(0);
  const [permissionGranted, setPermission]     = useState(false);
  const recordingRef  = useRef<Audio.Recording | null>(null);
  const timerRef      = useRef<NodeJS.Timeout | null>(null);

  // ── Request microphone permission ─────────────────────────
  useEffect(() => {
    Audio.requestPermissionsAsync().then(({ status }) => {
      setPermission(status === 'granted');
    });
  }, []);

  // ── Start Recording ────────────────────────────────────────
  const startRecording = useCallback(async () => {
    if (!permissionGranted) {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Microphone Permission',
          'Please allow microphone access to use voice input.',
          [{ text: 'OK' }]
        );
        return;
      }
      setPermission(true);
    }

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Configure audio session
      await Audio.setAudioModeAsync({
        allowsRecordingIOS:       true,
        playsInSilentModeIOS:     true,
        shouldDuckAndroid:        true,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground:  false,
      });

      // Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setIsRecording(true);
      setDuration(0);

      // Duration timer
      timerRef.current = setInterval(() => {
        setDuration(prev => {
          // Auto-stop after 60 seconds
          if (prev >= 59) {
            stopAndSend();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err: any) {
      console.error('Start recording error:', err.message);
      // Fail silently or notify user
    }
  }, [permissionGranted]);

  // ── Stop Recording ────────────────────
  const stopAndSend = useCallback(async (): Promise<string | null> => {
    if (!recordingRef.current || !isRecording) return null;

    try {
      // Stop timer
      if (timerRef.current) clearInterval(timerRef.current);

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Stop recording
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setIsRecording(false);
      setDuration(0);

      if (!uri) return null;

      // Returning a signal that voice was recorded
      // In a real app, this would be converted to text or sent as an audio file
      return '__VOICE_RECORDED__';

    } catch (err: any) {
      console.error('Stop recording error:', err.message);
      setIsRecording(false);
      setDuration(0);
      return null;
    }
  }, [isRecording]);

  // ── Cancel Recording ──────────────────────────────────────
  const cancelRecording = useCallback(async () => {
    if (!recordingRef.current) return;

    if (timerRef.current) clearInterval(timerRef.current);

    try {
      await recordingRef.current.stopAndUnloadAsync();
    } catch {}

    recordingRef.current = null;
    setIsRecording(false);
    setDuration(0);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
    };
  }, []);

  return {
    isRecording,
    recordingDuration,
    startRecording,
    stopAndSend,
    cancelRecording,
    permissionGranted,
  };
};

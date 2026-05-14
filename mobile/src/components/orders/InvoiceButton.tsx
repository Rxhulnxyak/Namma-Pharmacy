import React, { useState, useEffect } from 'react';
import {
  Pressable, Text, View, ActivityIndicator,
  Alert, StyleSheet,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import { FileDown, Share2, ReceiptText } from 'lucide-react-native';
import { useAppSelector } from '../../store/hooks';

interface Props {
  order: any;             // full order object from RTK Query
  variant?: 'full' | 'compact' | 'icon';
}

export function InvoiceButton({ order, variant = 'full' }: Props) {
  const token  = useAppSelector(state => state.auth?.token);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress]           = useState(0);
  const [hasLocal, setHasLocal]           = useState(false);
  const [localUri, setLocalUri]           = useState<string | null>(null);

  const orderId    = order?._id ?? order?.id ?? '';
  const trackingId = order?.trackingId || order?.orderId || orderId.slice(-8).toUpperCase();
  const fileName   = `Nexus_Invoice_${trackingId}.pdf`;
  const fileUri    = `${FileSystem.documentDirectory}${fileName}`;

  // ── Check if already downloaded ──────────────────────────────
  useEffect(() => {
    if (!orderId) return;
    FileSystem.getInfoAsync(fileUri)
      .then(info => {
        if (info.exists) {
          setHasLocal(true);
          setLocalUri(fileUri);
        }
      })
      .catch(() => {});
  }, [fileUri, orderId]);

  // ── Open share sheet ─────────────────────────────────────────
  const openShare = async (uri: string) => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Invoice ${trackingId} — Save or Share`,
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert(
          '✅ Invoice Downloaded',
          `Saved as ${fileName}\n\nYou can find it in your Files app.`,
        );
      }
    } catch (err: any) {
      // User dismissed share sheet — not an error
      if (!err.message?.includes('cancelled')) {
        console.warn('[InvoiceButton] Share error:', err.message);
      }
    }
  };

  // ── Main download handler ─────────────────────────────────────
  const handlePress = async () => {
    if (isDownloading) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Already downloaded — just open share sheet
    if (hasLocal && localUri) {
      await openShare(localUri);
      return;
    }

    setIsDownloading(true);
    setProgress(0);

    try {
      if (!token) {
        Alert.alert('Session Expired', 'Please log in again to download the invoice.');
        setIsDownloading(false);
        return;
      }

      if (!apiUrl || !orderId) {
        Alert.alert('Error', 'Cannot download invoice — missing configuration.');
        setIsDownloading(false);
        return;
      }

      const endpoint = `${apiUrl}/orders/${orderId}/invoice`;
      console.log('[InvoiceButton] Downloading from:', endpoint);

      const downloadResumable = FileSystem.createDownloadResumable(
        endpoint,
        fileUri,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/pdf',
          },
        },
        (dp) => {
          if (dp.totalBytesExpectedToWrite > 0) {
            setProgress(Math.round(
              (dp.totalBytesWritten / dp.totalBytesExpectedToWrite) * 100
            ));
          }
        }
      );

      const result = await downloadResumable.downloadAsync();

      if (!result || result.status !== 200) {
        throw new Error(`Server returned status ${result?.status ?? 'unknown'}`);
      }

      console.log('[InvoiceButton] Downloaded to:', result.uri);
      setHasLocal(true);
      setLocalUri(result.uri);
      setIsDownloading(false);
      setProgress(100);

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await openShare(result.uri);

    } catch (err: any) {
      console.error('[InvoiceButton] Download error:', err.message);
      setIsDownloading(false);
      setProgress(0);

      Alert.alert(
        'Download Failed',
        'Could not download the invoice. Please check your connection and try again.',
        [
          { text: 'Try Again', onPress: handlePress },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  // ── ICON variant ─────────────────────────────────────────────
  if (variant === 'icon') {
    return (
      <Pressable
        style={[s.iconBtn, isDownloading && s.disabled]}
        onPress={handlePress}
        disabled={isDownloading}
      >
        {isDownloading
          ? <ActivityIndicator size="small" color="#15803D" />
          : <FileDown size={18} color="#15803D" />
        }
      </Pressable>
    );
  }

  // ── COMPACT variant ──────────────────────────────────────────
  if (variant === 'compact') {
    return (
      <Pressable
        style={[s.compactBtn, isDownloading && s.disabled]}
        onPress={handlePress}
        disabled={isDownloading}
      >
        {isDownloading
          ? <ActivityIndicator size="small" color="#15803D" />
          : hasLocal
          ? <Share2 size={15} color="#15803D" />
          : <ReceiptText size={15} color="#64748B" />
        }
        <Text style={[s.compactTxt, hasLocal && { color: '#15803D' }]}>
          {isDownloading
            ? `${progress}%`
            : hasLocal
            ? 'Share'
            : 'Invoice'
          }
        </Text>
      </Pressable>
    );
  }

  // ── FULL variant ─────────────────────────────────────────────
  return (
    <Pressable
      style={[s.fullBtn, isDownloading && s.disabled]}
      onPress={handlePress}
      disabled={isDownloading}
    >
      <View style={s.iconWrap}>
        {isDownloading
          ? <ActivityIndicator size="small" color="#15803D" />
          : hasLocal
          ? <Share2 size={22} color="#15803D" />
          : <FileDown size={22} color="#15803D" />
        }
      </View>

      <View style={s.textWrap}>
        <Text style={s.fullTitle}>
          {isDownloading
            ? `Downloading... ${progress}%`
            : hasLocal
            ? 'Share Invoice PDF'
            : 'Download Invoice PDF'
          }
        </Text>
        <Text style={s.fullSub}>
          {isDownloading
            ? 'Please wait, generating your invoice...'
            : hasLocal
            ? `Tap to save or share · ${fileName}`
            : 'Nexus Pharma branded PDF · Tap to save'
          }
        </Text>

        {/* Progress bar */}
        {isDownloading && progress > 0 && (
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${progress}%` }]} />
          </View>
        )}
      </View>

      <Text style={s.arrow}>{hasLocal ? '↗' : '↓'}</Text>
    </Pressable>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const s = StyleSheet.create({
  disabled: { opacity: 0.6 },

  // Full
  fullBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F0FDF4', borderRadius: 16,
    borderWidth: 0.5, borderColor: '#BBF7D0',
    padding: 14, gap: 12,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  textWrap: { flex: 1, gap: 2 },
  fullTitle: { fontSize: 14, fontWeight: '700', color: '#15803D' },
  fullSub:   { fontSize: 11, color: '#5B7FA6', lineHeight: 16 },
  progressTrack: {
    height: 3, backgroundColor: '#BBF7D0',
    borderRadius: 2, marginTop: 6, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#15803D', borderRadius: 2 },
  arrow: { fontSize: 20, color: '#86EFAC', fontWeight: '700' },

  // Compact
  compactBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    height: 38, borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  compactTxt: { fontSize: 12, fontWeight: '700', color: '#64748B' },

  // Icon
  iconBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F0FDF4',
    borderWidth: 0.5, borderColor: '#BBF7D0',
    alignItems: 'center', justifyContent: 'center',
  },
});

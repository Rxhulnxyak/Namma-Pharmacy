import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, KeyboardAvoidingView, Platform, 
  ActivityIndicator, SafeAreaView, Dimensions, 
  Image as RNImage, Keyboard, Pressable 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { 
  ArrowLeft, Send, Image as ImageIcon, 
  Clock, ShieldCheck, MoreVertical, 
  CheckCheck, Check, Info, FileText
} from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';

import { 
  useGetPrescriptionByIdQuery, 
  useGetChatMessagesQuery, 
  useSendChatMessageMutation 
} from '../../store/api/prescriptionApi';
import { usePrescriptionSocket } from '../../hooks/usePrescriptionSocket';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

export default function PrescriptionChatScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { id, trackingId } = route.params;
  
  const user = useSelector((state: any) => state.auth?.user);
  const [message, setMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const { data: prescriptionData } = useGetPrescriptionByIdQuery(id);
  const { data: chatData, isLoading: isLoadingMessages, refetch: refetchMessages } = useGetChatMessagesQuery(id);
  const [sendMessage, { isLoading: isSending }] = useSendChatMessageMutation();

  const prescription = prescriptionData?.data;
  const messages = chatData?.data || [];

  // Listen for new messages via socket
  const socketRef = usePrescriptionSocket(id, user?._id || user?.id || '');

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on('prescription:newMessage', (data: any) => {
        if (data.prescriptionId === id) {
          refetchMessages();
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      });
    }
    return () => {
      if (socketRef.current) {
        socketRef.current.off('prescription:newMessage');
      }
    };
  }, [id, socketRef, refetchMessages]);

  const handleSend = async () => {
    if (!message.trim() || isSending) return;
    
    const content = message.trim();
    setMessage('');
    Keyboard.dismiss();

    try {
      await sendMessage({ id, content }).unwrap();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // Logic for scroll to bottom will be handled by flatlist data change
    } catch (error) {
      console.error('Failed to send message:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const renderMessage = ({ item, index }: { item: any; index: number }) => {
    const isMe = item.sender?._id === user?._id || item.sender === user?._id || item.senderRole === 'user';
    const showAvatar = index === 0 || messages[index - 1]?.senderRole !== item.senderRole;

    return (
      <MotiView 
        from={{ opacity: 0, translateY: 10, scale: 0.95 }}
        animate={{ opacity: 1, translateY: 0, scale: 1 }}
        style={[
          styles.messageRow, 
          isMe ? styles.myMessageRow : styles.theirMessageRow
        ]}
      >
        {!isMe && showAvatar && (
          <View style={styles.avatarContainer}>
            <View style={styles.pharmacistAvatar}>
              <ShieldCheck size={14} color="#FFF" />
            </View>
          </View>
        )}
        {!isMe && !showAvatar && <View style={styles.avatarSpacer} />}

        <View style={[
          styles.bubble, 
          isMe ? styles.myBubble : styles.theirBubble,
          !showAvatar && (isMe ? styles.myNextBubble : styles.theirNextBubble)
        ]}>
          <Text style={[styles.messageText, isMe ? styles.myMessageText : styles.theirMessageText]}>
            {item.content}
          </Text>
          <View style={styles.messageFooter}>
            <Text style={[styles.timestamp, isMe ? styles.myTimestamp : styles.theirTimestamp]}>
              {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {isMe && (
              <CheckCheck size={14} color="#FFF" style={{ marginLeft: 4 }} />
            )}
          </View>
        </View>
      </MotiView>
    );
  };

  if (isLoadingMessages) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.headerCore}
          onPress={() => navigation.navigate('PrescriptionDetail', { id })}
        >
          <View style={styles.contextBadge}>
            <FileText size={12} color="#1565C0" />
            <Text style={styles.contextText}>{trackingId || id.slice(-8).toUpperCase()}</Text>
          </View>
          <Text style={styles.headerTitle}>Pharmacy Support</Text>
          <View style={styles.statusRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.statusText}>Pharmacist is active</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moreBtn}>
          <MoreVertical size={24} color="#64748B" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item._id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            <View style={styles.chatInfo}>
              <View style={styles.infoIconBg}>
                <Clock size={20} color="#1565C0" />
              </View>
              <Text style={styles.infoTitle}>Encryption Secured</Text>
              <Text style={styles.infoSubtitle}>Only you and the pharmacist can see these messages</Text>
            </View>
          }
        />

        {/* INPUT AREA */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachBtn}>
            <ImageIcon size={24} color="#64748B" />
          </TouchableOpacity>
          
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ask about your prescription..."
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={500}
            />
          </View>

          <TouchableOpacity 
            style={[styles.sendBtn, !message.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!message.trim() || isSending}
          >
            {isSending ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Send size={20} color="#FFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  header: { 
    height: 70, flexDirection: 'row', alignItems: 'center', 
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFF'
  },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12 },
  headerCore: { flex: 1, alignItems: 'center' },
  contextBadge: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, 
    backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, 
    borderRadius: 8, marginBottom: 2 
  },
  contextText: { fontSize: 10, fontWeight: '800', color: '#1565C0' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#0C2D6B' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E' },
  statusText: { fontSize: 11, color: '#64748B' },
  moreBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },

  listContent: { padding: 20, paddingTop: 10 },
  chatInfo: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  infoIconBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  infoTitle: { fontSize: 14, fontWeight: '800', color: '#0C2D6B' },
  infoSubtitle: { fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 4, paddingHorizontal: 40 },

  messageRow: { flexDirection: 'row', marginBottom: 12, maxWidth: '85%' },
  myMessageRow: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  theirMessageRow: { alignSelf: 'flex-start' },
  
  avatarContainer: { width: 32, marginRight: 8, justifyContent: 'flex-end' },
  avatarSpacer: { width: 32, marginRight: 8 },
  pharmacistAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#1565C0', justifyContent: 'center', alignItems: 'center' },

  bubble: { padding: 12, borderRadius: 20 },
  myBubble: { backgroundColor: '#1565C0', borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 4 },
  myNextBubble: { borderTopRightRadius: 20 },
  theirNextBubble: { borderTopLeftRadius: 20 },

  messageText: { fontSize: 15, lineHeight: 22 },
  myMessageText: { color: '#FFF' },
  theirMessageText: { color: '#0C2D6B' },

  messageFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 4 },
  timestamp: { fontSize: 10 },
  myTimestamp: { color: 'rgba(255,255,255,0.7)' },
  theirTimestamp: { color: '#94A3B8' },

  inputContainer: { 
    flexDirection: 'row', alignItems: 'flex-end', padding: 12, 
    borderTopWidth: 1, borderTopColor: '#F1F5F9', backgroundColor: '#FFF',
    paddingBottom: Platform.OS === 'ios' ? 10 : 20
  },
  attachBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  inputWrapper: { 
    flex: 1, backgroundColor: '#F8FAFC', borderRadius: 20, 
    borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 16, 
    marginHorizontal: 8, maxHeight: 100 
  },
  input: { fontSize: 15, color: '#0C2D6B', paddingVertical: 10 },
  sendBtn: { 
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#1565C0', 
    justifyContent: 'center', alignItems: 'center', marginBottom: 2 
  },
  sendBtnDisabled: { backgroundColor: '#CBD5E1' }
});

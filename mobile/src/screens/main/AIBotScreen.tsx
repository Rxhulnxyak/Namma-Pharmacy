import React, {
  useState, useRef, useCallback,
  useEffect,
} from 'react';
import {
  View, Text, TextInput, Pressable,
  FlatList, KeyboardAvoidingView,
  Platform, ActivityIndicator, Linking,
  Alert, StyleSheet, Keyboard,
  ScrollView, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MotiView, AnimatePresence } from 'moti';
import {
  Send, Phone, Trash2, Sparkles,
  ChevronDown, ChevronUp,
} from 'lucide-react-native';
import { useChatWithAIMutation } from '../../store/api/aiApi';
import { useAppSelector } from '../../store/hooks';
import daisyTheme from '../../theme/daisyTheme';
import { TypingIndicator } from '../../components/chat/TypingIndicator';
import { VoiceButton } from '../../components/chat/VoiceButton';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { RichMessage } from '../../components/chat/RichMessage';
import * as ImagePicker from 'expo-image-picker';
import { useAnalyzePrescriptionMutation } from '../../store/api/aiApi';
import { Camera, Image as ImageIcon } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface Message {
  id:          string;
  role:        'user' | 'ai';
  content:     string;
  timestamp:   Date;
  isTyping?:   boolean;
  isFallback?: boolean;
}

// ── QUICK REPLY CHIPS ──────────────────────────────────────
const QUICK_REPLIES = [
  { label: '💊 Paracetamol',       text: 'What is Paracetamol used for and what is the correct dosage?' },
  { label: '🤒 Fever',             text: 'I have fever and body ache. What should I do?' },
  { label: '📦 My order',          text: 'How do I track my recent order on Nexus Pharmacy?' },
  { label: '💉 Vitamin D',         text: 'Tell me about Vitamin D deficiency and which supplement to take' },
  { label: '🩺 Blood pressure',    text: 'What are tips to manage high blood pressure naturally?' },
  { label: '📋 Prescription',      text: 'How do I upload a prescription on Nexus Pharmacy?' },
  { label: '😴 Sleep issues',      text: 'I am having trouble sleeping. What medicines or remedies can help?' },
  { label: '🤧 Cold & cough',      text: 'What are good remedies for cold and cough?' },
  { label: '🍎 Diabetes diet',     text: 'What foods should a diabetic patient eat or avoid?' },
  { label: '💊 Antibiotics',       text: 'When should I take antibiotics? Are they safe for viral fever?' },
];

// ── FEATURE CARDS — shown only when no chat yet ────────────
const FEATURES = [
  { icon: '💊', title: 'Medicine Info',     desc: 'Dosage, uses & side effects',  color: '#EFF6FF', border: '#BBDEFB', text: '#1565C0' },
  { icon: '🌡️', title: 'Symptom Checker',  desc: 'Identify possible conditions', color: '#FFF0F0', border: '#FECACA', text: '#C62828' },
  { icon: '📦', title: 'Order Help',        desc: 'Track & manage your orders',   color: '#FFFBEB', border: '#FDE68A', text: '#D97706' },
  { icon: '💡', title: 'Health Tips',       desc: 'Daily wellness advice',        color: '#F0FDF4', border: '#BBF7D0', text: '#15803D' },
  { icon: '📋', title: 'Prescription',      desc: 'Upload guide & reminders',     color: '#F5F3FF', border: '#DDD6FE', text: '#6D28D9' },
  { icon: '✨', title: 'AI Powered',        desc: 'Smart fallback • Never breaks',color: '#ECFDF5', border: '#A7F3D0', text: '#065F46' },
];

const WELCOME_MESSAGE: Message = {
  id:        'welcome',
  role:      'ai',
  content:   `Hi there! 👋 I'm **Nexus AI**, your personal health assistant.\n\nI can help you with:\n\n💊 **Medicine information** — dosage, uses, side effects\n🤒 **Symptom guidance** — possible causes, what to do\n📦 **Orders & prescriptions** — track, upload, manage\n💡 **Health tips** — nutrition, lifestyle, wellness\n\nType your question or tap a quick option below!`,
  timestamp: new Date(),
};

const STORAGE_KEY = 'nexus_ai_chat_v2';

const AIBotScreen = () => {
  const [messages, setMessages]   = useState([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping]   = useState(false);
  const [showFeatures, setShowFeatures] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const inputRef    = useRef<TextInput>(null);
  const insets      = useSafeAreaInsets();
  const [chatWithAI] = useChatWithAIMutation();
  const [analyzePrescription, { isLoading: isAnalyzing }] = useAnalyzePrescriptionMutation();
  const { user } = useAppSelector(state => state.auth);

  const {
    isRecording,
    recordingDuration,
    startRecording,
    stopAndSend,
    cancelRecording,
  } = useVoiceInput();

  // Hide feature cards once user sends first message
  const hasRealMessages = messages.some(
    m => m.id !== 'welcome' && !m.isTyping
  );
  
  useEffect(() => {
    if (hasRealMessages) setShowFeatures(false);
  }, [hasRealMessages]);

  // ── Load chat history ──────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(saved => {
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved);
        const restored = parsed.map((m: any) => ({
          ...m, timestamp: new Date(m.timestamp),
        }));
        if (restored.length > 0) {
          setMessages([WELCOME_MESSAGE, ...restored]);
          setShowFeatures(false);
        }
      } catch {}
    });
  }, []);

  // ── Save chat history ──────────────────────────────────────
  useEffect(() => {
    if (messages.length <= 1) return;
    const toSave = messages
      .filter(m => m.id !== 'welcome' && !m.isTyping)
      .slice(-50);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)).catch(() => {});
  }, [messages]);

  // ── Scroll to bottom ───────────────────────────────────────
  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated });
    }, 120);
  }, []);

  // ── SEND MESSAGE ──────────────────────────────────────────
  const handleSend = useCallback(async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isTyping) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Keyboard.dismiss();
    setInputText('');
    setShowFeatures(false);

    // Add user message
    const userMsg: Message = {
      id:        `u_${Date.now()}`,
      role:      'user',
      content:   text,
      timestamp: new Date(),
    };

    // Add typing indicator
    const typingMsg: Message = {
      id:        'typing',
      role:      'ai',
      content:   '',
      timestamp: new Date(),
      isTyping:  true,
    };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setIsTyping(true);
    scrollToBottom();

    try {
      // ✅ Adjusted history for existing API
      const history = messages
        .filter(m => m.id !== 'welcome' && !m.isTyping)
        .slice(-8)
        .map(m => ({ 
          role: (m.role === 'ai' ? 'model' : 'user') as 'user' | 'model', 
          parts: m.content 
        }));

      const result = await chatWithAI({ message: text, history }).unwrap();

      setMessages(prev => [
        ...prev.filter(m => m.id !== 'typing'),
        {
          id:         `a_${Date.now()}`,
          role:       'ai',
          content:    result.data.message,
          timestamp:  new Date(result.data.timestamp),
          isFallback: result.data.isFallback,
        },
      ]);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    } catch (err) {
      console.error('AI Chat Error:', err);
      setMessages(prev => [
        ...prev.filter(m => m.id !== 'typing'),
        {
          id:        `a_err_${Date.now()}`,
          role:      'ai',
          content:   'Sorry, I could not process your request. Please check your connection or contact our pharmacist at +91 98765 43210.',
          timestamp: new Date(),
        },
      ]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsTyping(false);
      scrollToBottom();
    }
  }, [inputText, isTyping, messages, chatWithAI, scrollToBottom]);

  // ── IMAGE / PRESCRIPTION UPLOAD ──────────────────────────
  const handleImageUpload = useCallback(async () => {
    if (isTyping || isAnalyzing) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        base64: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets[0].base64) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setShowFeatures(false);

      // Add user message (image placeholder)
      const userMsg: Message = {
        id: `u_img_${Date.now()}`,
        role: 'user',
        content: '📷 [Uploaded a prescription image for analysis]',
        timestamp: new Date(),
      };

      const typingMsg: Message = {
        id: 'typing',
        role: 'ai',
        content: '',
        timestamp: new Date(),
        isTyping: true,
      };

      setMessages(prev => [...prev, userMsg, typingMsg]);
      setIsTyping(true);
      scrollToBottom();

      const aiRes = await analyzePrescription({
        imageBase64: result.assets[0].base64,
        mimeType: result.assets[0].mimeType || 'image/jpeg'
      }).unwrap();

      const medicinesList = aiRes.medicines?.map((m: any) => `• **${m.name}**: ${m.dosage} (${m.frequency})`).join('\n') || '';

      const content = medicinesList 
        ? `I've analyzed your prescription! 📋\n\n**Medicines Found:**\n${medicinesList}\n\n**Doctor:** ${aiRes.doctorName || 'N/A'}\n**Patient:** ${aiRes.patientName || 'N/A'}\n\nWould you like me to find these medicines in our store?`
        : `I've processed the image, but couldn't extract specific medicine details. 🧐\n\n**Raw Text:**\n${aiRes.rawText?.slice(0, 200)}...\n\nOur pharmacist will review this shortly!`;

      setMessages(prev => [
        ...prev.filter(m => m.id !== 'typing'),
        {
          id: `a_img_${Date.now()}`,
          role: 'ai',
          content,
          timestamp: new Date(),
        },
      ]);

    } catch (err) {
      console.error('Image upload/analysis error:', err);
      Alert.alert('Analysis Failed', 'Could not process the image. Please try again.');
      setMessages(prev => prev.filter(m => m.id !== 'typing'));
    } finally {
      setIsTyping(false);
      scrollToBottom();
    }
  }, [isTyping, isAnalyzing, analyzePrescription, scrollToBottom]);

  // ── CLEAR CHAT ────────────────────────────────────────────
  const handleClear = useCallback(() => {
    Alert.alert('Clear Chat', 'Clear conversation history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setMessages([WELCOME_MESSAGE]);
          setShowFeatures(true);
          await AsyncStorage.removeItem(STORAGE_KEY);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        },
      },
    ]);
  }, []);

  // ── RENDER MESSAGE CONTENT (parse **bold**) ────────────────
  const renderContent = useCallback((text: string, isUser: boolean) => {
    if (!isUser) {
      return <RichMessage content={text} />;
    }

    const parts = text.split(/(\*\*[^*]+\*\*)/);
    return (
      <Text style={isUser ? s.userTxt : s.aiTxt}>
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**')
            ? <Text key={i} style={{ fontWeight: '800' }}>{part.slice(2, -2)}</Text>
            : <Text key={i}>{part}</Text>
        )}
      </Text>
    );
  }, []);

  // ── RENDER SINGLE MESSAGE ─────────────────────────────────
  const renderMessage = useCallback(({ item }: { item: Message }) => {
    const timeStr = item.timestamp instanceof Date
      ? item.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      : '';

    // Typing indicator
    if (item.isTyping) {
      return <TypingIndicator />;
    }

    // User message
    if (item.role === 'user') {
      return (
        <MotiView from={{ opacity: 0, translateX: 20 }} animate={{ opacity: 1, translateX: 0 }} style={s.userRow}>
          <View style={s.userBubble}>
            {renderContent(item.content, true)}
            <Text style={s.userTime}>{timeStr}</Text>
          </View>
        </MotiView>
      );
    }

    // AI message
    return (
      <MotiView from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }} style={s.aiRow}>
        <View style={s.aiAvatar}>
          <Text style={s.aiAvatarTxt}>N</Text>
        </View>
        <View style={s.aiBubble}>
          {item.isFallback && (
            <View style={s.fallbackBadge}>
              <Text style={s.fallbackTxt}>⚡ Offline mode</Text>
            </View>
          )}
          {renderContent(item.content, false)}
          <Text style={s.aiTime}>{timeStr}</Text>
        </View>
      </MotiView>
    );
  }, [renderContent]);

  // ── KEYBOARD OFFSET ────────────────────────────────────────
  // ✅ Increased offset to account for tab bar + header
  const keyboardVerticalOffset = Platform.OS === 'ios' ? insets.top + 90 : 0;

  return (
    <View style={s.root}>
      <StatusBar style="light" />

      {/* ── HEADER ─────────────────────────────────────────── */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <View style={s.headerLeft}>
          <View style={s.headerAvatar}>
            <Sparkles size={20} color="#fff" strokeWidth={2.5} />
          </View>
          <View style={s.headerInfo}>
            <Text style={s.headerTitle}>Nexus AI</Text>
            <View style={s.onlineRow}>
              <View style={s.onlineDot} />
              <Text style={s.onlineTxt}>Always available · Your health companion</Text>
            </View>
          </View>
        </View>
        <View style={s.headerRight}>
          <Pressable 
            style={s.headerBtn} 
            onPress={() => Linking.openURL('tel:+919876543210')}
            hitSlop={10}
          >
            <Phone size={18} color="#fff" />
          </Pressable>
          <Pressable style={s.headerBtn} onPress={handleClear} hitSlop={10}>
            <Trash2 size={18} color="#fff" />
          </Pressable>
        </View>
      </View>

      {/* ── QUICK REPLY CHIPS (always visible, horizontal scroll) */}
      <View style={s.chipsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipsList}>
          {QUICK_REPLIES.map((chip, idx) => (
            <Pressable 
              key={idx} 
              style={s.chip} 
              onPress={() => handleSend(chip.text)}
            >
              <Text style={s.chipTxt}>{chip.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[s.msgList, { paddingBottom: 10 }]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={showFeatures ? (
            <View style={s.featuresGrid}>
              {FEATURES.map((f, i) => (
                <Pressable 
                  key={i} 
                  style={[s.featureCard, { backgroundColor: f.color, borderColor: f.border }]}
                  onPress={() => {
                    const questions: Record<string, string> = {
                      'Medicine Info':    'Tell me about a common medicine and its dosage',
                      'Symptom Checker':  'I have some symptoms, can you help me understand them?',
                      'Order Help':       'How can I track my order on Nexus Pharmacy?',
                      'Health Tips':      'Give me some daily health tips for staying healthy',
                      'Prescription':     'How do I upload a prescription on Nexus Pharmacy?',
                      'AI Powered':       'What can you help me with as a health assistant?',
                    };
                    handleSend(questions[f.title] || `Tell me about ${f.title}`);
                  }}
                >
                  <Text style={s.featureIcon}>{f.icon}</Text>
                  <Text style={[s.featureTitle, { color: f.text }]}>{f.title}</Text>
                  <Text style={s.featureDesc}>{f.desc}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          // ✅ FIX: Spacer at the bottom so last message is always above input bar
          ListFooterComponent={<View style={{ height: 20 }} />}
          onContentSizeChange={() => scrollToBottom()}
          onLayout={() => scrollToBottom(false)}
        />

        {/* ── INPUT BAR ─────────────────────────────────────── */}
        {/* ✅ FIX: Added marginBottom to push the input bar above the floating tab navigator (height ~72 + bottom ~24) */}
        <View style={[
          s.inputBar, 
          { 
            paddingBottom: Math.max(insets.bottom, 12),
            marginBottom: Platform.OS === 'ios' ? 98 : 88,
            marginHorizontal: 12,
            borderRadius: 24,
            // Floating design for the input bar as well
            ...daisyTheme.shadow.card,
            borderTopWidth: 0,
          }
        ]}>
          {isRecording ? (
            <VoiceButton 
              isRecording={isRecording}
              duration={recordingDuration}
              onStart={startRecording}
              onStop={async () => {
                const res = await stopAndSend();
                if (res === '__VOICE_RECORDED__') {
                  Alert.alert('Voice Recorded', 'Your voice message was captured. For now, please type your message while we integrate full speech-to-text.');
                }
              }}
              onCancel={cancelRecording}
            />
          ) : (
            <>
              <TextInput
                ref={inputRef}
                style={s.textInput}
                placeholder="Ask anything about health..."
                placeholderTextColor="#94A3B8"
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
                onFocus={() => scrollToBottom()}
              />
              
              {!inputText.trim() ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Pressable 
                    style={s.attachBtn} 
                    onPress={handleImageUpload}
                  >
                    <ImageIcon size={20} color={daisyTheme.colors.primary} />
                  </Pressable>
                  <VoiceButton 
                    isRecording={isRecording}
                    duration={recordingDuration}
                    onStart={startRecording}
                    onStop={async () => {
                      const res = await stopAndSend();
                      if (res === '__VOICE_RECORDED__') {
                        Alert.alert('Voice Recorded', 'Voice captured! Full speech-to-text integration coming soon.');
                      }
                    }}
                    onCancel={cancelRecording}
                  />
                </View>
              ) : (
                <Pressable 
                  style={[s.sendBtn, (!inputText.trim() || isTyping) && s.sendBtnDisabled]}
                  onPress={() => handleSend()}
                  disabled={!inputText.trim() || isTyping}
                >
                  {isTyping
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Send size={20} color="#fff" strokeWidth={2.5} />
                  }
                </Pressable>
              )}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// ── STYLES ────────────────────────────────────────────────
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: { flex: 1 },

  // Header
  header: {
    backgroundColor:    '#1565C0',
    flexDirection:      'row',
    alignItems:         'center',
    justifyContent:     'space-between',
    paddingHorizontal:  16,
    paddingVertical:    12,
  },
  headerLeft: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            12,
    flex:           1,
  },
  headerAvatar: {
    width:           44,
    height:          44,
    borderRadius:    14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems:      'center',
    justifyContent:  'center',
    borderWidth:     1,
    borderColor:     'rgba(255,255,255,0.3)',
  },
  headerInfo:  { flex: 1 },
  headerTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#fff' },
  onlineRow:   { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot:   { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  onlineTxt:   { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontFamily: daisyTheme.fonts.body },
  headerRight: { flexDirection: 'row', gap: 10 },
  headerBtn: {
    width:           38,
    height:          38,
    borderRadius:    12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems:      'center',
    justifyContent:  'center',
  },

  // Quick reply chips
  chipsContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  chipsList: {
    paddingHorizontal: 14,
    paddingVertical:   10,
    gap:               8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical:   8,
    borderRadius:      20,
    backgroundColor:   '#EFF6FF',
    borderWidth:       1,
    borderColor:       '#DBEAFE',
  },
  chipTxt: {
    fontSize:   13,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color:      '#1E40AF',
  },

  // Feature cards grid (shown only when no messages)
  featuresGrid: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            12,
    paddingVertical: 14,
    marginBottom:   10,
  },
  featureCard: {
    width:        (width - 40) / 2,
    borderRadius: 16,
    borderWidth:  1.5,
    padding:      14,
    gap:          6,
  },
  featureIcon:  { fontSize: 24 },
  featureTitle: { fontSize: 14, fontFamily: daisyTheme.fonts.heading },
  featureDesc:  { fontSize: 11, color: '#64748B', fontFamily: daisyTheme.fonts.body, lineHeight: 15 },

  // Messages
  msgList: {
    paddingHorizontal: 16,
    paddingTop:        12,
    gap:               14,
  },

  // AI message
  aiRow: {
    flexDirection:  'row',
    alignItems:     'flex-end',
    gap:            10,
    maxWidth:       '85%',
  },
  aiAvatar: {
    width:           32,
    height:          32,
    borderRadius:    16,
    backgroundColor: '#1565C0',
    alignItems:      'center',
    justifyContent:  'center',
    marginBottom:    4,
    flexShrink:      0,
    ...daisyTheme.shadow.card,
  },
  aiAvatarTxt: { color: '#fff', fontSize: 13, fontFamily: daisyTheme.fonts.heading, fontWeight: '800' },
  aiBubble: {
    backgroundColor:  '#fff',
    borderRadius:     18,
    borderBottomLeftRadius: 4,
    padding:          14,
    borderWidth:      1,
    borderColor:      '#E2E8F0',
    ...daisyTheme.shadow.card,
  },
  aiTxt: {
    fontSize:   15,
    color:      '#0F172A',
    lineHeight: 22,
    fontFamily: daisyTheme.fonts.body,
  },
  aiTime: {
    fontSize:  10,
    color:     '#94A3B8',
    marginTop: 6,
    textAlign: 'right',
  },

  // Offline fallback badge
  fallbackBadge: {
    backgroundColor:  '#FFFBEB',
    borderRadius:     6,
    paddingHorizontal: 8,
    paddingVertical:  3,
    alignSelf:        'flex-start',
    marginBottom:     8,
    borderWidth:      1,
    borderColor:      '#FEF3C7',
  },
  fallbackTxt: {
    fontSize:   11,
    color:      '#D97706',
    fontFamily: daisyTheme.fonts.bodyBold,
  },

  // User message
  userRow: {
    alignSelf: 'flex-end',
    maxWidth:  '80%',
  },
  userBubble: {
    backgroundColor:       '#1565C0',
    borderRadius:          18,
    borderBottomRightRadius: 4,
    padding:               14,
    ...daisyTheme.shadow.button,
  },
  userTxt: {
    fontSize:   15,
    color:      '#fff',
    lineHeight: 22,
    fontFamily: daisyTheme.fonts.body,
  },
  userTime: {
    fontSize:  10,
    color:     'rgba(255,255,255,0.6)',
    marginTop: 6,
    textAlign: 'right',
  },

  // Typing indicator
  typingBubble: {
    backgroundColor:  '#fff',
    borderRadius:     18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical:  12,
    flexDirection:    'row',
    gap:              6,
    alignItems:       'center',
    borderWidth:      1,
    borderColor:      '#E2E8F0',
  },
  typingDot: {
    width:           6,
    height:          6,
    borderRadius:    3,
    backgroundColor: '#1565C0',
  },

  // Input bar
  inputBar: {
    flexDirection:    'row',
    alignItems:       'flex-end',
    gap:              12,
    paddingHorizontal: 16,
    paddingTop:       12,
    backgroundColor:  '#fff',
    borderWidth:      1,
    borderColor:      '#F1F5F9',
  },
  textInput: {
    flex:             1,
    minHeight:        44,
    maxHeight:        120,
    backgroundColor:  '#F8FAFC',
    borderRadius:     22,
    borderWidth:      1,
    borderColor:      '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical:  10,
    fontSize:         15,
    color:            '#0F172A',
    fontFamily:       daisyTheme.fonts.body,
    lineHeight:       20,
  },
  sendBtn: {
    width:           44,
    height:          44,
    borderRadius:    22,
    backgroundColor: '#1565C0',
    alignItems:      'center',
    justifyContent:  'center',
    ...daisyTheme.shadow.button,
    flexShrink:      0,
  },
  sendBtnDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity:   0,
    elevation:       0,
  },
  attachBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
});

export default React.memo(AIBotScreen);

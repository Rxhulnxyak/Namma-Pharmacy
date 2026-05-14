import React from 'react';
import { View, Text, Pressable, Linking, Alert, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { Phone, MessageCircle, Mail, ChevronRight } from 'lucide-react-native';
import { MotiView } from 'moti';
import { useGetPublicSettingsQuery } from '../../store/api/settingsApi';
import daisyTheme from '../../theme/daisyTheme';

interface Props {
  prescriptionId: string;
  trackingId?: string;
  variant?: 'full' | 'compact';
}

export function PharmacistContactCard({ prescriptionId, trackingId = '', variant = 'full' }: Props) {
  const navigation = useNavigation<any>();
  const { data: s } = useGetPublicSettingsQuery();

  const phone = s?.pharmacy_phone || '+91 98765 43210';
  const waNumber = s?.pharmacy_whatsapp || '919876543210';
  const email = s?.pharmacy_email || 'support@nexuspharmacy.com';
  const hours = s?.pharmacy_hours || 'Mon–Sat, 9AM–9PM';
  const name = s?.pharmacist_name || 'Nexus Pharmacy Team';
  const isAvailable = s?.is_available === 'true';

  const handleCall = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = `tel:${phone.replace(/\s/g, '')}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert('Call Pharmacist', `Our number: ${phone}`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Dial', onPress: () => Linking.openURL(url) },
      ]);
    }
  };

  const handleWhatsApp = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const msg = encodeURIComponent(
      `Hi Nexus Pharmacy!\nPrescription Tracking ID: ${trackingId || prescriptionId.slice(-8).toUpperCase()}\nI need assistance with my prescription. Thank you!`
    );
    const waApp = `whatsapp://send?phone=${waNumber}&text=${msg}`;
    const waWeb = `https://wa.me/${waNumber}?text=${msg}`;
    
    try {
      const can = await Linking.canOpenURL(waApp);
      Linking.openURL(can ? waApp : waWeb);
    } catch {
      Linking.openURL(waWeb);
    }
  };

  const handleChat = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Use React Navigation instead of Expo Router
    navigation.navigate('PrescriptionChat', { id: prescriptionId });
  };

  const handleEmail = async () => {
    const sub = encodeURIComponent(`Prescription Query — ${trackingId}`);
    const body = encodeURIComponent(`Hello,\nTracking ID: ${trackingId}\nPlease assist me.\n\nThank you.`);
    Linking.openURL(`mailto:${email}?subject=${sub}&body=${body}`);
  };

  if (variant === 'compact') {
    return (
      <View style={styles.compact}>
        <Text style={styles.compactTitle}>Need help?</Text>
        <View style={styles.compactBtns}>
          <Pressable style={[styles.compactBtn, styles.callBtn]} onPress={handleCall}>
            <Phone size={14} color="#1565C0" />
            <Text style={styles.callTxt}>Call</Text>
          </Pressable>
          <Pressable style={[styles.compactBtn, styles.waBtn]} onPress={handleWhatsApp}>
            <View><Text style={{color:'#fff', fontSize:10}}>WA</Text></View>
            <Text style={styles.waTxt}>WhatsApp</Text>
          </Pressable>
          <Pressable style={[styles.compactBtn, styles.chatBtn]} onPress={handleChat}>
            <MessageCircle size={14} color="#fff" />
            <Text style={styles.chatTxt}>Chat</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <MotiView 
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      style={styles.fullCard}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Contact Pharmacist</Text>
        <View style={styles.availRow}>
          <MotiView 
            from={{ opacity: 1 }}
            animate={{ opacity: 0.3 }}
            transition={{ loop: true, duration: 1000, type: 'timing' }}
            style={[styles.availDot, { backgroundColor: isAvailable ? '#4ADE80' : '#94A3B8' }]} 
          />
          <Text style={[styles.availTxt, { color: isAvailable ? '#4ADE80' : '#94A3B8' }]}>
            {isAvailable ? 'Available now' : 'Offline'}
          </Text>
        </View>
      </View>

      <View style={styles.pharmacistRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTxt}>NP</Text>
        </View>
        <View>
          <Text style={styles.pharmName}>{name}</Text>
          <Text style={styles.pharmPhone}>{phone}</Text>
          <Text style={styles.pharmHours}>{hours}</Text>
        </View>
      </View>

      <View style={styles.mainBtns}>
        <Pressable style={styles.callFull} onPress={handleCall}>
          <View>
            <Text style={styles.callFullTxt}>Call Now</Text>
            <Text style={styles.callFullSub}>Direct line</Text>
          </View>
          <Phone size={20} color="#1565C0" style={{marginLeft: 'auto'}} />
        </Pressable>
        
        <Pressable style={styles.waFull} onPress={handleWhatsApp}>
          <View>
            <Text style={styles.waFullTxt}>WhatsApp</Text>
            <Text style={styles.waFullSub}>Quick reply</Text>
          </View>
          <View style={[styles.waIcon, {marginLeft: 'auto'}]}>
             <Text style={{color:'#fff', fontWeight:'800'}}>WA</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.secBtns}>
        <Pressable style={styles.secBtn} onPress={handleChat}>
          <View>
            <Text style={styles.secBtnTitle}>In-App Chat</Text>
            <Text style={styles.secBtnSub}>Message pharmacist directly</Text>
          </View>
          <ChevronRight size={20} color="rgba(255,255,255,0.4)" style={{marginLeft: 'auto'}} />
        </Pressable>
        
        <View style={styles.secDivider} />
        
        <Pressable style={styles.secBtn} onPress={handleEmail}>
          <View>
            <Text style={styles.secBtnTitle}>Send Email</Text>
            <Text style={styles.secBtnSub}>{email}</Text>
          </View>
          <ChevronRight size={20} color="rgba(255,255,255,0.4)" style={{marginLeft: 'auto'}} />
        </Pressable>
      </View>

      <Text style={styles.disclaimer}>Avg response: under 30 min during working hours</Text>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  fullCard:      { backgroundColor:'#1565C0', borderRadius:20, padding:18, gap:12 },
  cardHeader:    { flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  cardTitle:     { color:'#fff', fontSize:16, fontWeight:'800' },
  availRow:      { flexDirection:'row', alignItems:'center', gap:5, backgroundColor:'rgba(255,255,255,0.12)', borderRadius:12, paddingHorizontal:10, paddingVertical:5 },
  availDot:      { width:7, height:7, borderRadius:3.5 },
  availTxt:      { fontSize:11, fontWeight:'700' },
  pharmacistRow: { flexDirection:'row', alignItems:'center', gap:12 },
  avatar:        { width:46, height:46, borderRadius:14, backgroundColor:'rgba(255,255,255,0.2)', alignItems:'center', justifyContent:'center' },
  avatarTxt:     { color:'#fff', fontSize:15, fontWeight:'800' },
  pharmName:     { color:'#fff', fontSize:14, fontWeight:'700' },
  pharmPhone:    { color:'rgba(255,255,255,0.8)', fontSize:13, marginTop:2 },
  pharmHours:    { color:'rgba(255,255,255,0.6)', fontSize:11, marginTop:2 },
  mainBtns:      { flexDirection:'row', gap:10 },
  callFull:      { flex:1, backgroundColor:'#fff', borderRadius:14, padding:14, flexDirection:'row', alignItems:'center' },
  callFullTxt:   { color:'#1565C0', fontSize:14, fontWeight:'800' },
  callFullSub:   { color:'#5B7FA6', fontSize:11, marginTop:2 },
  waFull:        { flex:1, backgroundColor:'#22C55E', borderRadius:14, padding:14, flexDirection:'row', alignItems:'center' },
  waIcon:        { width:32, height:32, borderRadius:10, backgroundColor:'rgba(255,255,255,0.2)', alignItems:'center', justifyContent:'center' },
  waFullTxt:     { color:'#fff', fontSize:14, fontWeight:'800' },
  waFullSub:     { color:'rgba(255,255,255,0.75)', fontSize:11, marginTop:2 },
  secBtns:       { backgroundColor:'rgba(255,255,255,0.1)', borderRadius:14, overflow:'hidden' },
  secBtn:        { flexDirection:'row', alignItems:'center', padding:14 },
  secDivider:    { height:0.5, backgroundColor:'rgba(255,255,255,0.15)', marginHorizontal:14 },
  secBtnTitle:   { color:'#fff', fontSize:14, fontWeight:'600' },
  secBtnSub:     { color:'rgba(255,255,255,0.6)', fontSize:11, marginTop:2 },
  disclaimer:    { color:'rgba(255,255,255,0.5)', fontSize:11, textAlign:'center' },
  compact:       { backgroundColor:'#1565C0', borderRadius:14, padding:12, flexDirection:'row', alignItems:'center', gap:10 },
  compactTitle:  { color:'#fff', fontSize:12, fontWeight:'700', flex:1 },
  compactBtns:   { flexDirection:'row', gap:6 },
  compactBtn:    { paddingHorizontal:10, paddingVertical:7, borderRadius:9, flexDirection:'row', alignItems:'center', gap:4 },
  callBtn:       { backgroundColor:'#fff' },
  callTxt:       { color:'#1565C0', fontSize:11, fontWeight:'700' },
  waBtn:         { backgroundColor:'#22C55E' },
  waTxt:         { color:'#fff', fontSize:11, fontWeight:'700' },
  chatBtn:       { backgroundColor:'rgba(255,255,255,0.15)', borderWidth:0.5, borderColor:'rgba(255,255,255,0.3)' },
  chatTxt:       { color:'#fff', fontSize:11, fontWeight:'700' },
});

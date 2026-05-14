import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { XCircle } from 'lucide-react-native';

const STEPS = [
  { key: 'pending', label: 'Submitted', icon: '📤', desc: 'Prescription received' },
  { key: 'under_review', label: 'Under Review', icon: '🔍', desc: 'Pharmacist is reviewing' },
  { key: 'verified', label: 'Verified', icon: '✅', desc: 'Prescription verified' },
  { key: 'approved', label: 'Approved', icon: '🎉', desc: 'Ready to order medicines' },
];

const STATUS_ORDER = ['pending', 'under_review', 'verified', 'approved'];

interface Props {
  currentStatus: string;
  rejectionReason?: string;
  statusHistory: Array<{ status: string; changedAt: string; note?: string }>;
}

export default function StatusTimeline({ currentStatus, statusHistory, rejectionReason }: Props) {
  if (currentStatus === 'rejected') {
    return (
      <View style={styles.rejectedCard}>
        <XCircle size={28} color="#C62828" />
        <Text style={styles.rejectedTitle}>Prescription Rejected</Text>
        <Text style={styles.rejectedReason}>{rejectionReason || 'Please upload a clearer image of your prescription.'}</Text>
      </View>
    );
  }

  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  return (
    <View style={styles.timelineContainer}>
      {STEPS.map((step, index) => {
        const isDone = index <= currentIndex;
        const isActive = index === currentIndex;
        const isPending = index > currentIndex;

        const historyItem = statusHistory?.find(h => h.status === step.key);

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.leftCol}>
              <View style={[
                styles.circle,
                isDone && !isActive && styles.circleDone,
                isActive && styles.circleActive,
                isPending && styles.circlePending
              ]}>
                {isActive ? (
                  <MotiView
                    from={{ scale: 0.95 }}
                    animate={{ scale: 1.05 }}
                    transition={{ loop: true, type: 'timing', duration: 1500 }}
                  >
                    <Text style={styles.iconText}>{step.icon}</Text>
                  </MotiView>
                ) : (
                  <Text style={[styles.iconText, isPending && { opacity: 0.5 }]}>{step.icon}</Text>
                )}
              </View>
              {index < STEPS.length - 1 && (
                <View style={[
                  styles.line,
                  (isDone && !isActive) ? styles.lineDone : styles.linePending
                ]} />
              )}
            </View>

            <View style={styles.rightCol}>
              <Text style={[
                styles.stepLabel,
                isDone && !isActive && { color: '#22C55E' },
                isActive && { color: '#0C2D6B' },
                isPending && { color: '#BBDEFB' }
              ]}>{step.label}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
              
              {historyItem?.changedAt && (
                <Text style={styles.timeText}>
                  {new Date(historyItem.changedAt).toLocaleString('en-IN', {
                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                  })}
                </Text>
              )}

              {historyItem?.note && (
                <View style={styles.noteBox}>
                  <Text style={styles.noteText}>{historyItem.note}</Text>
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  timelineContainer: { marginTop: 10 },
  stepRow: { flexDirection: 'row', minHeight: 70 },
  leftCol: { width: 40, alignItems: 'center' },
  circle: {
    width: 32, height: 32, borderRadius: 16, borderWidth: 2,
    justifyContent: 'center', alignItems: 'center', zIndex: 2,
    backgroundColor: '#fff'
  },
  circleDone: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  circleActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  circlePending: { backgroundColor: '#F8FBFF', borderColor: '#BBDEFB' },
  iconText: { fontSize: 14 },
  line: { width: 2, flex: 1, marginVertical: 4 },
  lineDone: { backgroundColor: '#22C55E' },
  linePending: { backgroundColor: '#E3F2FD' },
  
  rightCol: { flex: 1, paddingLeft: 12, paddingBottom: 24, paddingTop: 4 },
  stepLabel: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  stepDesc: { fontSize: 12, color: '#5B7FA6' },
  timeText: { fontSize: 11, color: '#90CAF9', marginTop: 4 },
  
  noteBox: { backgroundColor: '#EFF6FF', padding: 8, borderRadius: 8, marginTop: 8 },
  noteText: { fontSize: 12, fontStyle: 'italic', color: '#5B7FA6' },

  rejectedCard: {
    backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1,
    borderRadius: 16, padding: 16, alignItems: 'center', gap: 8
  },
  rejectedTitle: { fontSize: 16, fontWeight: '700', color: '#C62828' },
  rejectedReason: { fontSize: 14, color: '#991B1B', textAlign: 'center' }
});

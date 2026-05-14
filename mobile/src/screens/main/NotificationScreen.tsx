import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  RefreshControl,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Bell, 
  CheckCheck, 
  ChevronLeft, 
  Package, 
  Pill, 
  Sparkles, 
  Heart,
  Trash2,
  Inbox
} from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import { useNavigation } from '@react-navigation/native';
import daisyTheme from '../../theme/daisyTheme';
import { 
  useGetNotificationsQuery, 
  useMarkAllReadMutation,
  useDeleteNotificationMutation 
} from '../../store/api/notificationApi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setNotifications, markAllAsReadLocal } from '../../store/slices/notificationSlice';

const NOTIFICATION_ICONS = {
  order: { icon: Package, color: '#2563EB', bg: '#EFF6FF' },
  prescription: { icon: Pill, color: '#10B981', bg: '#ECFDF5' },
  promo: { icon: Sparkles, color: '#F59E0B', bg: '#FFFBEB' },
  health: { icon: Heart, color: '#EF4444', bg: '#FEF2F2' },
};

const NotificationScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { notifications } = useAppSelector((state) => state.notifications);
  
  const { isLoading, refetch } = useGetNotificationsQuery(undefined, {
    // Sync with local state whenever we fetch
    onSuccess: (data: any) => {
      if (data?.success) {
        dispatch(setNotifications(data.data));
      }
    }
  });

  const [markAllRead] = useMarkAllReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
      dispatch(markAllAsReadLocal());
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id).unwrap();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const config = NOTIFICATION_ICONS[item.type as keyof typeof NOTIFICATION_ICONS] || NOTIFICATION_ICONS.promo;
    const Icon = config.icon;

    return (
      <MotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: index * 50 }}
        style={[styles.card, !item.isRead && styles.unreadCard]}
      >
        <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
          <Icon size={22} color={config.color} />
        </View>
        
        <View style={styles.content}>
          <View style={styles.cardHeader}>
            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.time}>
              {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </Text>
          </View>
          <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
        </View>

        <TouchableOpacity 
          style={styles.deleteBtn}
          onPress={() => handleDelete(item._id)}
        >
          <Trash2 size={18} color="#94A3B8" />
        </TouchableOpacity>
      </MotiView>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {notifications.filter(n => !n.isRead).length > 0 && (
            <View style={styles.badgeCount}>
              <Text style={styles.badgeText}>{notifications.filter(n => !n.isRead).length}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.actionBtn} onPress={handleMarkAllRead}>
          <CheckCheck size={20} color={daisyTheme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={refetch} 
            tintColor={daisyTheme.colors.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Inbox size={48} color="#94A3B8" />
              </View>
              <Text style={styles.emptyTitle}>All caught up!</Text>
              <Text style={styles.emptySubtitle}>You don't have any new notifications at the moment.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: { padding: 8 },
  headerTitleContainer: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0F172A' },
  badgeCount: {
    backgroundColor: daisyTheme.colors.error,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  badgeText: { fontSize: 10, color: '#FFFFFF', fontFamily: daisyTheme.fonts.bodyBold },
  actionBtn: { padding: 8 },
  
  listContent: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: daisyTheme.colors.primary,
    backgroundColor: '#F0F9FF',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { flex: 1, marginLeft: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B', flex: 1 },
  time: { fontSize: 12, color: '#94A3B8', fontFamily: daisyTheme.fonts.body },
  body: { fontSize: 13, color: '#64748B', lineHeight: 18, fontFamily: daisyTheme.fonts.body },
  deleteBtn: { padding: 8, marginLeft: 4 },

  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#334155', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20, fontFamily: daisyTheme.fonts.body },
});

export default React.memo(NotificationScreen);

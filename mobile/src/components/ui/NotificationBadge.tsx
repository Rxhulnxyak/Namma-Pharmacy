import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useAppSelector } from '../../store/hooks';
import { selectUnreadCount } from '../../store/slices/notificationSlice';
import daisyTheme from '../../theme/daisyTheme';

interface NotificationBadgeProps {
  size?: number;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({ size = 18 }) => {
  const unreadCount = useAppSelector(selectUnreadCount);

  if (unreadCount === 0) return null;

  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size > 16 ? 10 : 8 }]}>
        {unreadCount > 99 ? '99+' : unreadCount}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: daisyTheme.colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    zIndex: 10,
  },
  text: {
    color: '#FFFFFF',
    fontFamily: daisyTheme.fonts.bodyBold,
    textAlign: 'center',
  },
});

export default React.memo(NotificationBadge);

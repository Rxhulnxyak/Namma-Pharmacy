import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { INotification } from '../api/notificationApi';

interface NotificationState {
  notifications: INotification[];
  unreadCount: number;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<INotification[]>) => {
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter((n) => !n.isRead).length;
    },
    addNotification: (state, action: PayloadAction<INotification>) => {
      // Add to start of list
      state.notifications.unshift(action.payload);
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
      // Keep only last 50
      if (state.notifications.length > 50) {
        state.notifications.pop();
      }
    },
    markAllAsReadLocal: (state) => {
      state.notifications.forEach((n) => {
        n.isRead = true;
      });
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
  },
});

export const { 
  setNotifications, 
  addNotification, 
  markAllAsReadLocal, 
  clearNotifications 
} = notificationSlice.actions;

export default notificationSlice.reducer;

export const selectUnreadCount = (state: { notifications: NotificationState }) => 
  state.notifications.unreadCount;

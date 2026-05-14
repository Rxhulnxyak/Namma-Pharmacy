import { api } from './baseApi';

export interface INotification {
  _id: string;
  user: string;
  title: string;
  body: string;
  type: 'order' | 'prescription' | 'promo' | 'health';
  data: any;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export const notificationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<{ success: boolean; data: INotification[] }, void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    
    markAllRead: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),

    updatePushToken: builder.mutation<{ success: boolean; message: string }, { token: string }>({
      query: (body) => ({
        url: '/save-token',
        method: 'POST',
        body,
      }),
    }),

    deleteNotification: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkAllReadMutation,
  useUpdatePushTokenMutation,
  useDeleteNotificationMutation,
} = notificationApi;

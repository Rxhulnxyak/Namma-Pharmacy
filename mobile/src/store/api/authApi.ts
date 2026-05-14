import { api } from './baseApi';
import { setCredentials, logout as authSliceLogout } from '../slices/authSlice';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<any, any>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Save token to Redux after login
          dispatch(setCredentials({
            user: data.data.user,
            token: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          }));
        } catch (error) {
          console.error('Login failed:', error);
        }
      },
    }),

    register: builder.mutation<any, any>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Save token after register too
          dispatch(setCredentials({
            user: data.data.user,
            token: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          }));
        } catch (error) {
          console.error('Register failed:', error);
        }
      },
    }),

    getMe: builder.query<any, void>({
      query: () => '/auth/me',
      providesTags: ['User'],
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(authSliceLogout());
          dispatch(api.util.resetApiState());
        }
      },
    }),

    updateProfileAvatar: builder.mutation<any, Partial<{ avatar: string }>>({
      query: (body) => ({
        url: '/users/profile',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User'],
    }),

    googleAuth: builder.mutation<any, {
      accessToken: string;
      user: any;
    }>({
      query: (body) => ({
        url: '/auth/google',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({
            user: data.data.user,
            token: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          }));
        } catch (error) {
          console.error('Google Auth failed:', error);
        }
      },
    }),

    twitterAuth: builder.mutation<any, {
      twitterId: string;
      name: string;
      email?: string;
      username: string;
      profileImage?: string;
    }>({
      query: (body) => ({
        url: '/auth/twitter',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({
            user: data.data.user,
            token: data.data.accessToken,
            refreshToken: data.data.refreshToken,
          }));
        } catch (error) {
          console.error('Twitter Auth failed:', error);
        }
      },
    }),
    forgotPassword: builder.mutation<any, { identifier: string }>({
      query: (body) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: builder.mutation<any, any>({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),
  }),
  overrideExisting: true,
});

export const { 
  useLoginMutation, 
  useRegisterMutation, 
  useGetMeQuery, 
  useLogoutMutation,
  useUpdateProfileAvatarMutation,
  useGoogleAuthMutation,
  useTwitterAuthMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation
} = authApi;

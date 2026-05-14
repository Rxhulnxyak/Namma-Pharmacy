import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { API_URL } from '../../config/env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../slices/authSlice';
// Note: We don't import router from expo-router here to avoid circular dependencies if any, 
// instead we handle it in a way that doesn't break the app logic.

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: async (headers, { getState }) => {
    const token = (getState() as any).auth?.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const errorData = result.error.data as any;
    if (errorData?.code === 'TOKEN_EXPIRED' || errorData?.message?.toLowerCase().includes('expired')) {
      // Clear storage
      await AsyncStorage.multiRemove(['token', 'user']);
      // Dispatch logout to trigger Root Reducer reset (via state = undefined)
      api.dispatch(logout());
      // The rootReducer in store/index.ts handles clearing state when logout is dispatched
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Products', 'Orders', 'User', 'Cart', 'Prescription', 'Notifications'],
  keepUnusedDataFor: 600, // Keep data in cache for 10 minutes
  endpoints: () => ({}),
});

// Diagnostic Log
console.log('🌐 [baseApi] Initialized with API_URL:', API_URL);

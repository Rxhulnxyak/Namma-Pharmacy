import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/v1',
    credentials: 'include',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth?.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Cache-Control', 'no-cache');
      headers.set('Pragma', 'no-cache');
      headers.set('Expires', '0');
      return headers;
    },
  }),
  // Keep cache for 5 seconds - admin needs very fresh data
  keepUnusedDataFor: 5,
  tagTypes: [
    'Orders', 'Products', 'Users', 
    'Dashboard', 'Inventory', 'Analytics',
    'Prescriptions'
  ],
  endpoints: () => ({}),
});

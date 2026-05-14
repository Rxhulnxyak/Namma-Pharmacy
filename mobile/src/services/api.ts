import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL as BASE_URL } from '../config/env';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('nexus_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = await SecureStore.getItemAsync('nexus_refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`,
          {}, { headers: { Authorization: `Bearer ${refreshToken}` } });
        await SecureStore.setItemAsync('nexus_access_token', data.data.accessToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch {
        await SecureStore.deleteItemAsync('nexus_access_token');
        await SecureStore.deleteItemAsync('nexus_refresh_token');
        // We'll manage navigation out from component or state listener
      }
    }
    return Promise.reject(error);
  }
);

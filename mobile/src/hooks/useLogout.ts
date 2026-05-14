import { useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import { logout as logoutAction } from '../store/slices/authSlice';
import { api } from '../store/api/baseApi';
import { useUpdatePushTokenMutation } from '../store/api/notificationApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { persistor } from '../store';

/**
 * 🧹 useLogout Hook
 * 
 * Centralized logic for clearing all user data, caches, and state.
 * Use this in Profile, Account, or Settings screens.
 */
export const useLogout = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [updatePushToken] = useUpdatePushTokenMutation();

  const logout = useCallback(async () => {
    try {
      console.log('🧹 [useLogout] Initializing full cleanup...');

      // 1. Clear Push Token from backend
      try {
        await updatePushToken({ token: '' }).unwrap();
        console.log('✅ [useLogout] Push token cleared from backend');
      } catch (e) {
        console.error('❌ [useLogout] Error clearing push token:', e);
      }

      // 1. Clear ALL AsyncStorage data
      await AsyncStorage.clear();
      
      // 2. Purge Redux Persist storage
      await persistor.purge();
      await persistor.flush();

      // 3. Reset RTK Query cache (Clears all API state in memory)
      dispatch(api.util.resetApiState());

      // 4. Dispatch Logout Action
      // Since our root reducer handles 'auth/logout' by returning 'undefined',
      // this nukes the entire Redux state tree for the new user.
      dispatch(logoutAction());

      // 5. Navigate to Login
      router.replace('/login');

      console.log('✅ [useLogout] Cleanup complete. User logged out.');
    } catch (error) {
      console.error('❌ [useLogout] Error during logout cleanup:', error);
      // Fallback navigation even if error occurs
      router.replace('/login');
    }
  }, [dispatch, router]);

  return { logout };
};

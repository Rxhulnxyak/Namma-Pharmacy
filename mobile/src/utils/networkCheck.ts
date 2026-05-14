/**
 * Network diagnostic utility to verify if the mobile app can reach the backend.
 * Helpful for debugging (NOBRIDGE) errors on physical devices.
 */
import { API_URL } from '../config/env';

export const checkBackendReachable = async (): Promise<boolean> => {
  if (!API_URL) {
    console.error('❌ API_URL is not set in config/env.ts');
    return false;
  }

  try {
    console.log('🌐 Testing connection to:', `${API_URL}/health`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    
    if (response.ok) {
      console.log('✅ Backend reachable!');
      return true;
    } else {
      console.warn('⚠️ Backend responded but with status:', response.status);
      return false;
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error('❌ Backend timeout — server may be down or IP is wrong');
    } else {
      console.error('❌ Backend not reachable:', error.message);
    }
    console.error('   Configured API_URL:', API_URL);
    return false;
  }
};

import Constants from 'expo-constants';

// Dynamically resolve the local IP address if running on Expo Go
const getLocalHost = () => {
  const debuggerHost = Constants.expoConfig?.hostUri;
  if (debuggerHost) {
    return debuggerHost.split(':')[0];
  }
  return 'localhost';
};

// Use the machine IP directly for reliability across all devices
const localhost = '10.14.180.72';

// Point to the backend server running on port 5000
export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${localhost}:5000/v1`;
export const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || `http://${localhost}:5000`;

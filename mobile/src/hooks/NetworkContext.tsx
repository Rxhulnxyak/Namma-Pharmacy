import React, { createContext, useContext, useEffect, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

interface NetworkContextType {
  isOnline: boolean;
  connectionType: string | null;
  isConnecting: boolean;
}

const NetworkContext = createContext<NetworkContextType>({
  isOnline: true,
  connectionType: null,
  isConnecting: false,
});

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<NetworkContextType>({
    isOnline: true,
    connectionType: null,
    isConnecting: false,
  });

  useEffect(() => {
    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setStatus({
        isOnline: state.isConnected ?? false,
        connectionType: state.type,
        isConnecting: !state.isConnected && state.isInternetReachable === null,
      });
    });

    return () => unsubscribe();
  }, []);

  return <NetworkContext.Provider value={status}>{children}</NetworkContext.Provider>;
};

export const useNetworkStatus = () => useContext(NetworkContext);

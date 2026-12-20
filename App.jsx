import React, { useEffect } from 'react';
import { AppState, DeviceEventEmitter } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import store from './src/store';
import MainNavigator from './src/navigation/MainNavigator';
import { syncPendingOfflineLeave } from './src/utils/roomSessionManager';

const App = () => {
  useEffect(() => {
    syncPendingOfflineLeave();

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncPendingOfflineLeave();
      }
    });

    const netSub = DeviceEventEmitter.addListener('onNetworkStatusChange', (payload) => {
      if (payload?.isConnected) {
        syncPendingOfflineLeave();
      }
    });

    return () => {
      appStateSub.remove();
      netSub.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <PaperProvider>
            <NavigationContainer>
              <MainNavigator />
            </NavigationContainer>
          </PaperProvider>
        </GestureHandlerRootView>
      </Provider>
    </SafeAreaProvider>
  );
};

export default App;

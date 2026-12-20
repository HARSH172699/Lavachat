import { NativeModules, Platform } from 'react-native';
import { BASE_URL } from '../config';
import apiService from '../services/apiService';

const { RoomKillModule } = NativeModules;

export const syncNativeRoomSession = (roomId, userId, connectionId, authToken = 'tempToken') => {
  if (Platform.OS !== 'android' || !RoomKillModule) return;
  const rId = Number(roomId);
  const uId = Number(userId);
  if (!rId || !uId) return;
  try {
    RoomKillModule.setActiveRoomSession(
      rId,
      uId,
      connectionId ? String(connectionId) : null,
      BASE_URL || 'https://landing.hostingsky.in/',
      authToken || 'tempToken'
    );
  } catch (err) {
    console.log('RoomKillModule.setActiveRoomSession warning:', err);
  }
};

export const clearNativeRoomSession = () => {
  if (Platform.OS !== 'android' || !RoomKillModule) return;
  try {
    RoomKillModule.clearActiveRoomSession();
  } catch (err) {
    console.log('RoomKillModule.clearActiveRoomSession warning:', err);
  }
};

export const markPendingOfflineLeave = (roomId, userId, connectionId = null) => {
  if (Platform.OS !== 'android' || !RoomKillModule) return;
  const rId = Number(roomId);
  const uId = Number(userId);
  if (!rId || !uId) return;
  try {
    RoomKillModule.markPendingOfflineLeave(
      rId,
      uId,
      connectionId ? String(connectionId) : null
    );
  } catch (err) {
    console.log('RoomKillModule.markPendingOfflineLeave warning:', err);
  }
};

export const clearPendingOfflineLeave = () => {
  if (Platform.OS !== 'android' || !RoomKillModule) return;
  try {
    RoomKillModule.clearPendingOfflineLeave();
  } catch (err) {
    console.log('RoomKillModule.clearPendingOfflineLeave warning:', err);
  }
};

export const checkNetworkAvailable = async () => {
  if (Platform.OS === 'android' && RoomKillModule?.isNetworkAvailable) {
    try {
      return await RoomKillModule.isNetworkAvailable();
    } catch {
      return true;
    }
  }
  return true;
};

let syncingPending = false;
export const syncPendingOfflineLeave = async () => {
  if (Platform.OS !== 'android' || !RoomKillModule?.getPendingOfflineLeave || syncingPending) {
    return false;
  }
  try {
    const online = await checkNetworkAvailable();
    if (!online) return false;
    const pending = await RoomKillModule.getPendingOfflineLeave();
    if (!pending?.roomId || !pending?.userId) return false;

    syncingPending = true;
    await apiService.post(`/api/Room/${Number(pending.roomId)}/leave`, {
      userId: Number(pending.userId),
      ...(pending.connectionId ? { connectionId: pending.connectionId } : {}),
    });
    clearPendingOfflineLeave();
    console.log('✅ Synced pending offline room leave:', pending.roomId);
    return true;
  } catch (err) {
    console.log('Pending offline leave sync error:', err?.message || err);
    return false;
  } finally {
    syncingPending = false;
  }
};

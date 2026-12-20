package com.lavachat

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.util.Log
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class RoomKillModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var connectivityManager: ConnectivityManager? = null
    private var networkCallback: ConnectivityManager.NetworkCallback? = null

    override fun getName(): String = "RoomKillModule"

    override fun initialize() {
        super.initialize()
        registerNetworkObserver()
    }

    override fun invalidate() {
        unregisterNetworkObserver()
        super.invalidate()
    }

    private fun registerNetworkObserver() {
        try {
            val cm = reactContext.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
                ?: return
            connectivityManager = cm

            val callback = object : ConnectivityManager.NetworkCallback() {
                override fun onAvailable(network: Network) {
                    emitNetworkStatus(true)
                }

                override fun onLost(network: Network) {
                    val stillOnline = checkOnlineNow(cm)
                    emitNetworkStatus(stillOnline)
                }

                override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
                    val hasNet = capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    emitNetworkStatus(hasNet)
                }
            }
            networkCallback = callback
            cm.registerDefaultNetworkCallback(callback)
        } catch (e: Exception) {
            Log.w("RoomKillModule", "NetworkCallback registration failed: ${e.message}")
        }
    }

    private fun unregisterNetworkObserver() {
        try {
            val cm = connectivityManager
            val cb = networkCallback
            if (cm != null && cb != null) {
                cm.unregisterNetworkCallback(cb)
            }
        } catch (_: Exception) {
        } finally {
            networkCallback = null
        }
    }

    private fun checkOnlineNow(cm: ConnectivityManager?): Boolean {
        if (cm == null) return true
        val activeNetwork = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(activeNetwork) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun emitNetworkStatus(isConnected: Boolean) {
        try {
            if (!reactContext.hasActiveReactInstance()) return
            val map = Arguments.createMap().apply {
                putBoolean("isConnected", isConnected)
            }
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("onNetworkStatusChange", map)
        } catch (_: Exception) {
        }
    }

    @ReactMethod
    fun setActiveRoomSession(
        roomId: Double,
        userId: Double,
        connectionId: String?,
        baseUrl: String?,
        authToken: String?
    ) {
        val prefs = reactContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putBoolean(RoomSessionPrefs.KEY_IS_IN_ROOM, true)
            .putLong(RoomSessionPrefs.KEY_ROOM_ID, roomId.toLong())
            .putLong(RoomSessionPrefs.KEY_USER_ID, userId.toLong())
            .putString(RoomSessionPrefs.KEY_CONN_ID, connectionId)
            .putString(RoomSessionPrefs.KEY_BASE_URL, baseUrl ?: "https://landing.hostingsky.in/")
            .putString(RoomSessionPrefs.KEY_TOKEN, authToken ?: "tempToken")
            .apply()

        try {
            val intent = Intent(reactContext, RoomExitService::class.java)
            reactContext.startService(intent)
        } catch (e: Exception) {
            Log.w("RoomKillModule", "startService warning: ${e.message}")
        }
    }

    @ReactMethod
    fun clearActiveRoomSession() {
        val prefs = reactContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putBoolean(RoomSessionPrefs.KEY_IS_IN_ROOM, false)
            .remove(RoomSessionPrefs.KEY_ROOM_ID)
            .remove(RoomSessionPrefs.KEY_CONN_ID)
            .apply()

        try {
            reactContext.stopService(Intent(reactContext, RoomExitService::class.java))
        } catch (_: Exception) {
        }
    }

    @ReactMethod
    fun markPendingOfflineLeave(roomId: Double, userId: Double, connectionId: String?) {
        val prefs = reactContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putLong(RoomSessionPrefs.KEY_PENDING_ROOM_ID, roomId.toLong())
            .putLong(RoomSessionPrefs.KEY_PENDING_USER_ID, userId.toLong())
            .putString(RoomSessionPrefs.KEY_PENDING_CONN_ID, connectionId)
            .apply()
    }

    @ReactMethod
    fun getPendingOfflineLeave(promise: Promise) {
        try {
            val prefs = reactContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
            val pendingRoomId = prefs.getLong(RoomSessionPrefs.KEY_PENDING_ROOM_ID, -1L)
            val pendingUserId = prefs.getLong(RoomSessionPrefs.KEY_PENDING_USER_ID, -1L)
            if (pendingRoomId <= 0L || pendingUserId <= 0L) {
                promise.resolve(null)
                return
            }
            val map = Arguments.createMap().apply {
                putDouble("roomId", pendingRoomId.toDouble())
                putDouble("userId", pendingUserId.toDouble())
                putString("connectionId", prefs.getString(RoomSessionPrefs.KEY_PENDING_CONN_ID, null))
            }
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("PENDING_LEAVE_ERR", e)
        }
    }

    @ReactMethod
    fun clearPendingOfflineLeave() {
        val prefs = reactContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .remove(RoomSessionPrefs.KEY_PENDING_ROOM_ID)
            .remove(RoomSessionPrefs.KEY_PENDING_USER_ID)
            .remove(RoomSessionPrefs.KEY_PENDING_CONN_ID)
            .apply()
    }

    @ReactMethod
    fun isNetworkAvailable(promise: Promise) {
        try {
            val cm = connectivityManager
                ?: (reactContext.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager)
            promise.resolve(checkOnlineNow(cm))
        } catch (e: Exception) {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Required for RN event emitter compatibility
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for RN event emitter compatibility
    }
}

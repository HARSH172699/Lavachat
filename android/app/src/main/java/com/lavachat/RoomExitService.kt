package com.lavachat

import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.IBinder
import android.util.Log
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.security.SecureRandom
import java.security.cert.X509Certificate
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLContext
import javax.net.ssl.TrustManager
import javax.net.ssl.X509TrustManager

object RoomSessionPrefs {
    const val PREF_NAME = "LavachatRoomSession"
    const val KEY_IS_IN_ROOM = "is_in_room"
    const val KEY_ROOM_ID = "room_id"
    const val KEY_USER_ID = "user_id"
    const val KEY_CONN_ID = "connection_id"
    const val KEY_BASE_URL = "base_url"
    const val KEY_TOKEN = "auth_token"

    const val KEY_PENDING_ROOM_ID = "pending_room_id"
    const val KEY_PENDING_USER_ID = "pending_user_id"
    const val KEY_PENDING_CONN_ID = "pending_connection_id"
}

class RoomExitService : Service() {

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Do not restart automatically if OS reclaims process cleanly;
        // stopWithTask="false" in Manifest ensures onTaskRemoved is called on swipe-kill.
        return START_NOT_STICKY
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        val prefs = applicationContext.getSharedPreferences(RoomSessionPrefs.PREF_NAME, Context.MODE_PRIVATE)
        val isInRoom = prefs.getBoolean(RoomSessionPrefs.KEY_IS_IN_ROOM, false)
        val roomId = prefs.getLong(RoomSessionPrefs.KEY_ROOM_ID, -1L)
        val userId = prefs.getLong(RoomSessionPrefs.KEY_USER_ID, -1L)
        val connId = prefs.getString(RoomSessionPrefs.KEY_CONN_ID, null)
        val baseUrl = prefs.getString(RoomSessionPrefs.KEY_BASE_URL, "https://landing.hostingsky.in/")
            ?: "https://landing.hostingsky.in/"
        val authToken = prefs.getString(RoomSessionPrefs.KEY_TOKEN, "tempToken") ?: "tempToken"

        if (isInRoom && roomId > 0L && userId > 0L) {
            // Mark session inactive immediately so subsequent launches don't think user is still in room
            prefs.edit().putBoolean(RoomSessionPrefs.KEY_IS_IN_ROOM, false).apply()

            val latch = CountDownLatch(1)
            val worker = Thread {
                var success = false
                try {
                    val cleanBase = baseUrl.trimEnd('/')
                    val endpoint = "$cleanBase/api/Room/$roomId/leave"
                    val url = URL(endpoint)
                    val connection = (url.openConnection() as HttpURLConnection).apply {
                        if (this is HttpsURLConnection) {
                            configureTrustAllSsl(this)
                        }
                        requestMethod = "POST"
                        connectTimeout = 2000
                        readTimeout = 2000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json")
                        setRequestProperty("Accept", "application/json")
                        setRequestProperty("Authorization", "Bearer $authToken")
                    }

                    val bodyJson = JSONObject().apply {
                        put("userId", userId)
                        if (!connId.isNullOrBlank()) {
                            put("connectionId", connId)
                        }
                    }

                    OutputStreamWriter(connection.outputStream, Charsets.UTF_8).use { writer ->
                        writer.write(bodyJson.toString())
                        writer.flush()
                    }

                    val code = connection.responseCode
                    success = code in 200..299
                    Log.d("RoomExitService", "onTaskRemoved leave room=$roomId status=$code")
                    connection.disconnect()
                } catch (e: Exception) {
                    Log.e("RoomExitService", "onTaskRemoved leave failed: ${e.message}", e)
                } finally {
                    if (!success) {
                        // Persist pending leave so JS sends it immediately when network/app recovers
                        prefs.edit()
                            .putLong(RoomSessionPrefs.KEY_PENDING_ROOM_ID, roomId)
                            .putLong(RoomSessionPrefs.KEY_PENDING_USER_ID, userId)
                            .putString(RoomSessionPrefs.KEY_PENDING_CONN_ID, connId)
                            .apply()
                    } else {
                        prefs.edit()
                            .remove(RoomSessionPrefs.KEY_PENDING_ROOM_ID)
                            .remove(RoomSessionPrefs.KEY_PENDING_USER_ID)
                            .remove(RoomSessionPrefs.KEY_PENDING_CONN_ID)
                            .apply()
                    }
                    latch.countDown()
                }
            }
            worker.start()
            try {
                latch.await(2500, TimeUnit.MILLISECONDS)
            } catch (_: InterruptedException) {
            }
        }

        stopSelf()
        super.onTaskRemoved(rootIntent)
    }

    private fun configureTrustAllSsl(conn: HttpsURLConnection) {
        try {
            val trustAll = arrayOf<TrustManager>(object : X509TrustManager {
                override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) {}
                override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {}
                override fun getAcceptedIssuers(): Array<X509Certificate> = arrayOf()
            })
            val sslContext = SSLContext.getInstance("TLS")
            sslContext.init(null, trustAll, SecureRandom())
            conn.sslSocketFactory = sslContext.socketFactory
            conn.setHostnameVerifier { _, _ -> true }
        } catch (e: Exception) {
            Log.w("RoomExitService", "SSL config warning: ${e.message}")
        }
    }
}

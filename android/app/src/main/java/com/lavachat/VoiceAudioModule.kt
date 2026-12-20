package com.lavachat

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File

class VoiceAudioModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var recorder: MediaRecorder? = null
    private var currentRecordPath: String? = null
    private var recordStartMs: Long = 0L

    private var player: MediaPlayer? = null
    private var playingMessageId: String? = null

    override fun getName(): String = "VoiceAudio"

    private fun emitEvent(eventName: String, messageId: String?) {
        try {
            val params = Arguments.createMap().apply {
                putString("messageId", messageId ?: "")
            }
            reactApplicationContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
        } catch (_: Exception) {
        }
    }

    @ReactMethod
    fun startRecording(promise: Promise) {
        try {
            stopRecorderInternal()
            val outFile = File(
                reactApplicationContext.cacheDir,
                "voice_${System.currentTimeMillis()}.m4a"
            )
            val mr = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(reactApplicationContext)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }
            mr.setAudioSource(MediaRecorder.AudioSource.MIC)
            mr.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            mr.setAudioEncodingBitRate(64000)
            mr.setAudioSamplingRate(22050)
            mr.setOutputFile(outFile.absolutePath)
            mr.prepare()
            mr.start()

            recorder = mr
            currentRecordPath = outFile.absolutePath
            recordStartMs = System.currentTimeMillis()
            promise.resolve(outFile.absolutePath)
        } catch (e: Exception) {
            stopRecorderInternal()
            promise.reject("RECORD_START_ERROR", e.message ?: "Failed to start recording", e)
        }
    }

    @ReactMethod
    fun stopRecording(promise: Promise) {
        try {
            val path = currentRecordPath
            val elapsedMs = if (recordStartMs > 0L) System.currentTimeMillis() - recordStartMs else 0L
            val mr = recorder
            recorder = null
            currentRecordPath = null
            recordStartMs = 0L

            if (mr != null) {
                try {
                    mr.stop()
                } catch (_: Exception) {
                }
                try {
                    mr.release()
                } catch (_: Exception) {
                }
            }

            if (path.isNullOrEmpty() || !File(path).exists()) {
                promise.reject("RECORD_STOP_ERROR", "Recorded audio file not found")
                return
            }

            val totalSec = Math.max(1, ((elapsedMs + 500) / 1000).toInt())
            val mins = totalSec / 60
            val secs = totalSec % 60
            val label = String.format("%02d:%02d", mins, secs)

            val map = Arguments.createMap().apply {
                putString("filePath", path)
                putString("uri", "file://$path")
                putInt("durationSec", totalSec)
                putString("durationLabel", label)
            }
            promise.resolve(map)
        } catch (e: Exception) {
            stopRecorderInternal()
            promise.reject("RECORD_STOP_ERROR", e.message ?: "Failed to stop recording", e)
        }
    }

    @ReactMethod
    fun cancelRecording(promise: Promise) {
        val oldPath = currentRecordPath
        stopRecorderInternal()
        try {
            if (!oldPath.isNullOrEmpty()) {
                File(oldPath).delete()
            }
        } catch (_: Exception) {
        }
        promise.resolve(true)
    }

    @ReactMethod
    fun startPlaying(urlOrPath: String, messageId: String, promise: Promise) {
        try {
            stopPlayerInternal()
            if (urlOrPath.isBlank()) {
                promise.reject("PLAY_ERROR", "Audio URL is empty")
                return
            }

            val mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .build()
                )
                setDataSource(urlOrPath)
                setOnPreparedListener {
                    it.start()
                    emitEvent("onVoicePlaybackStarted", messageId)
                }
                setOnCompletionListener {
                    val finishedId = playingMessageId
                    stopPlayerInternal()
                    emitEvent("onVoicePlaybackEnded", finishedId)
                }
                setOnErrorListener { _, _, _ ->
                    val failedId = playingMessageId
                    stopPlayerInternal()
                    emitEvent("onVoicePlaybackEnded", failedId)
                    true
                }
                prepareAsync()
            }
            player = mp
            playingMessageId = messageId
            promise.resolve(true)
        } catch (e: Exception) {
            stopPlayerInternal()
            promise.reject("PLAY_ERROR", e.message ?: "Failed to play audio", e)
        }
    }

    @ReactMethod
    fun stopPlaying(promise: Promise) {
        val prevId = playingMessageId
        stopPlayerInternal()
        emitEvent("onVoicePlaybackEnded", prevId)
        promise.resolve(true)
    }

    private fun stopRecorderInternal() {
        recorder?.let {
            try { it.stop() } catch (_: Exception) {}
            try { it.release() } catch (_: Exception) {}
        }
        recorder = null
        currentRecordPath = null
        recordStartMs = 0L
    }

    private fun stopPlayerInternal() {
        player?.let {
            try {
                if (it.isPlaying) it.stop()
            } catch (_: Exception) {}
            try { it.release() } catch (_: Exception) {}
        }
        player = null
        playingMessageId = null
    }

    override fun invalidate() {
        stopRecorderInternal()
        stopPlayerInternal()
        super.invalidate()
    }
}

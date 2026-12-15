package com.solfeggio2app

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import kotlin.math.PI
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

class SolfeggioAudioModule(
    reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {
    private val lock = Any()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activeTrack: AudioTrack? = null
    private var pendingStop: Runnable? = null

    override fun getName() = "SolfeggioAudio"

    @ReactMethod
    fun playNote(noteNumber: Double, durationMs: Double, velocity: Double, promise: Promise) {
        if (!noteNumber.isFinite() || noteNumber % 1.0 != 0.0 || noteNumber !in 0.0..127.0) {
            promise.reject("INVALID_NOTE", "MIDI note number must be an integer from 0 to 127.")
            return
        }
        if (!durationMs.isFinite() || durationMs <= 0.0 || durationMs > MAX_DURATION_MS) {
            promise.reject("INVALID_DURATION", "Note duration must be between 0 and 30000 milliseconds.")
            return
        }
        if (!velocity.isFinite() || velocity !in 0.0..1.0) {
            promise.reject("INVALID_VELOCITY", "Note velocity must be a number from 0 to 1.")
            return
        }

        val sampleCount = (SAMPLE_RATE * durationMs / 1000.0).toInt().coerceAtLeast(1)
        val samples = createSamples(noteNumber.toInt(), durationMs / 1000.0, velocity, sampleCount)
        val track = try {
            createTrack(samples)
        } catch (error: Exception) {
            promise.reject("AUDIO_INITIALIZATION_FAILED", "Unable to initialize audio output.", error)
            return
        }

        try {
            synchronized(lock) {
                stopActiveTrack()
                track.play()
                activeTrack = track
                val stop = Runnable { stopTrack(track) }
                pendingStop = stop
                if (!mainHandler.postDelayed(stop, durationMs.toLong() + 100)) {
                    throw IllegalStateException("Unable to schedule audio cleanup.")
                }
            }
            promise.resolve(null)
        } catch (error: Exception) {
            synchronized(lock) {
                if (activeTrack === track) {
                    activeTrack = null
                    pendingStop?.let(mainHandler::removeCallbacks)
                    pendingStop = null
                }
            }
            track.release()
            promise.reject("AUDIO_PLAYBACK_FAILED", "Unable to play audio on this device.", error)
        }
    }

    @ReactMethod
    fun stopAudio(promise: Promise) {
        try {
            synchronized(lock) {
                stopActiveTrack()
            }
            promise.resolve(null)
        } catch (error: Exception) {
            promise.reject("AUDIO_STOP_FAILED", "Unable to stop audio on this device.", error)
        }
    }

    private fun createSamples(
        noteNumber: Int,
        durationSeconds: Double,
        velocity: Double,
        sampleCount: Int,
    ): ShortArray {
        val frequency = 440.0 * 2.0.pow((noteNumber - 69) / 12.0)
        val attackSeconds = min(0.01, durationSeconds / 3.0)
        val releaseSeconds = min(0.04, durationSeconds / 3.0)

        return ShortArray(sampleCount) { index ->
            val elapsed = index.toDouble() / SAMPLE_RATE
            val attack = min(1.0, elapsed / attackSeconds)
            val release = min(1.0, (durationSeconds - elapsed) / releaseSeconds)
            val envelope = velocity * attack * release
            (sin(2.0 * PI * frequency * elapsed) * envelope * Short.MAX_VALUE).roundToInt().toShort()
        }
    }

    private fun createTrack(samples: ShortArray): AudioTrack {
        val track = AudioTrack.Builder()
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build(),
            )
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(SAMPLE_RATE)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build(),
            )
            .setBufferSizeInBytes(samples.size * Short.SIZE_BYTES)
            .setTransferMode(AudioTrack.MODE_STATIC)
            .build()

        try {
            if (track.state != AudioTrack.STATE_INITIALIZED) {
                throw IllegalStateException("Android did not initialize the audio output.")
            }
            val written = track.write(samples, 0, samples.size)
            if (written != samples.size) {
                throw IllegalStateException("Wrote $written of ${samples.size} audio samples.")
            }
            return track
        } catch (error: Exception) {
            track.release()
            throw error
        }
    }

    private fun stopTrack(track: AudioTrack) {
        synchronized(lock) {
            if (activeTrack !== track) {
                return
            }
            activeTrack = null
            pendingStop = null
            releaseTrack(track)
        }
    }

    private fun stopActiveTrack() {
        pendingStop?.let(mainHandler::removeCallbacks)
        pendingStop = null
        val track = activeTrack
        activeTrack = null
        if (track != null) {
            releaseTrack(track)
        }
    }

    private fun releaseTrack(track: AudioTrack) {
        try {
            if (track.playState == AudioTrack.PLAYSTATE_PLAYING) {
                track.stop()
            }
        } finally {
            track.release()
        }
    }

    companion object {
        private const val SAMPLE_RATE = 44100
        private const val MAX_DURATION_MS = 30000.0
    }
}

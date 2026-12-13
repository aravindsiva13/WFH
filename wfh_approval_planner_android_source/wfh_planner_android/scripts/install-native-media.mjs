import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('android');
const app = path.join(root, 'app');
const java = path.join(app, 'src/main/java/com/zivaaq/wfhplanner');
const raw = path.join(app, 'src/main/res/raw');
fs.mkdirSync(java, { recursive: true });
fs.mkdirSync(raw, { recursive: true });

const plugin = `package com.zivaaq.wfhplanner

import android.content.ComponentName
import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.datasource.RawResourceDataSource
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.getcapacitor.*
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.common.util.concurrent.ListenableFuture

@CapacitorPlugin(name = "WFHMedia")
class WFHMediaPlugin : Plugin() {
    private var controllerFuture: ListenableFuture<MediaController>? = null
    private fun controller(done: (MediaController?) -> Unit) {
        val future = controllerFuture ?: MediaController.Builder(
            context,
            SessionToken(context, ComponentName(context, WFHPlaybackService::class.java))
        ).buildAsync().also { controllerFuture = it }
        future.addListener({ try { done(future.get()) } catch (_: Exception) { done(null) } }, context.mainExecutor)
    }
    @PluginMethod fun play(call: PluginCall) {
        val track = call.getString("track", "surya") ?: "surya"
        val resource = if (track == "ganesh") R.raw.ganesh_mantra else R.raw.surya_mantra
        controller { c ->
            if (c == null) { call.reject("Media service could not start. Check that audio assets are installed."); return@controller }
            val uri = RawResourceDataSource.buildRawResourceUri(resource)
            c.setMediaItem(MediaItem.fromUri(uri))
            c.prepare()
            c.repeatMode = if (call.getBoolean("loop", false) == true) Player.REPEAT_MODE_ONE else Player.REPEAT_MODE_OFF
            c.play()
            call.resolve(JSObject().put("playing", true).put("track", track))
        }
    }
    @PluginMethod fun pause(call: PluginCall) { controller { c -> if (c == null) call.reject("Player unavailable") else { c.pause(); call.resolve() } } }
    @PluginMethod fun resume(call: PluginCall) { controller { c -> if (c == null) call.reject("Player unavailable") else { c.play(); call.resolve() } } }
    @PluginMethod fun stop(call: PluginCall) { controller { c -> if (c == null) call.resolve() else { c.stop(); call.resolve() } } }
    @PluginMethod fun setLoop(call: PluginCall) {
        val enabled = call.getBoolean("enabled", false) ?: false
        controller { c -> if (c == null) call.reject("Player unavailable") else { c.repeatMode = if (enabled) Player.REPEAT_MODE_ONE else Player.REPEAT_MODE_OFF; call.resolve() } }
    }
    @PluginMethod fun getState(call: PluginCall) {
        controller { c -> if (c == null) call.resolve(JSObject().put("playing", false)) else call.resolve(JSObject().put("playing", c.isPlaying).put("position", c.currentPosition).put("duration", c.duration)) }
    }
}
`;
const service = `package com.zivaaq.wfhplanner

import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

class WFHPlaybackService : MediaSessionService() {
    private var mediaSession: MediaSession? = null
    override fun onCreate() {
        super.onCreate()
        val player = ExoPlayer.Builder(this).build()
        player.setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(), true)
        mediaSession = MediaSession.Builder(this, player).build()
    }
    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = mediaSession
    override fun onDestroy() {
        mediaSession?.run { player.release(); release() }
        mediaSession = null
        super.onDestroy()
    }
}
`;
fs.writeFileSync(path.join(java, 'WFHMediaPlugin.kt'), plugin);
fs.writeFileSync(path.join(java, 'WFHPlaybackService.kt'), service);

const mainActivity = path.join(java, 'MainActivity.java');
const mainKotlin = path.join(java, 'MainActivity.kt');
if (fs.existsSync(mainKotlin)) {
  let s = fs.readFileSync(mainKotlin, 'utf8');
  if (!s.includes('WFHMediaPlugin')) s = s.replace(/class MainActivity : BridgeActivity\(\)\s*\{?/, m => m + '\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n        registerPlugin(WFHMediaPlugin::class.java)\n        super.onCreate(savedInstanceState)\n    }\n');
  fs.writeFileSync(mainKotlin, s);
} else {
  fs.writeFileSync(mainKotlin, `package com.zivaaq.wfhplanner
import android.os.Bundle
import com.getcapacitor.BridgeActivity
class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(WFHMediaPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
`);
}
const manifestPath = path.join(app, 'src/main/AndroidManifest.xml');
let xml = fs.readFileSync(manifestPath, 'utf8');
const perms = ['android.permission.FOREGROUND_SERVICE','android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK','android.permission.WAKE_LOCK','android.permission.POST_NOTIFICATIONS'];
for (const p of perms) if (!xml.includes(p)) xml = xml.replace('<application', `    <uses-permission android:name="${p}" />\n    <application`);
if (!xml.includes('WFHPlaybackService')) xml = xml.replace('</application>', `
        <service android:name="com.zivaaq.wfhplanner.WFHPlaybackService" android:exported="true" android:foregroundServiceType="mediaPlayback">
            <intent-filter><action android:name="androidx.media3.session.MediaSessionService" /></intent-filter>
        </service>
    </application>`);
fs.writeFileSync(manifestPath, xml);
const gradle = path.join(app, 'build.gradle');
if (fs.existsSync(gradle)) {
 let g=fs.readFileSync(gradle,'utf8');
 if (!g.includes('media3-exoplayer')) g=g.replace(/dependencies\s*\{/, `dependencies {
    implementation "androidx.media3:media3-exoplayer:1.5.1"
    implementation "androidx.media3:media3-session:1.5.1"
    implementation "androidx.media3:media3-datasource:1.5.1"`);
 fs.writeFileSync(gradle,g);
}
const audioDir = path.resolve('audio');
for (const [source,target] of [['surya-mantra.mp3','surya_mantra.mp3'],['ganesh-mantra.mp3','ganesh_mantra.mp3']]) {
 const from=path.join(audioDir,source);
 if (fs.existsSync(from)) fs.copyFileSync(from,path.join(raw,target));
}
console.log('Native Media3 service, Capacitor plugin and manifest configured. Audio files are copied when audio/surya-mantra.mp3 and audio/ganesh-mantra.mp3 are present.');

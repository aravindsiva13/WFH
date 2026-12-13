import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('android');
const app = path.join(root, 'app');
const java = path.join(app, 'src/main/java/com/zivaaq/wfhplanner');
const raw = path.join(app, 'src/main/res/raw');
fs.mkdirSync(java, { recursive: true });
fs.mkdirSync(raw, { recursive: true });

const plugin = `package com.zivaaq.wfhplanner;
import android.content.ComponentName;
import android.os.Looper;
import androidx.media3.common.MediaItem;
import androidx.media3.common.Player;
import androidx.media3.datasource.RawResourceDataSource;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
@CapacitorPlugin(name = "WFHMedia")
public class WFHMediaPlugin extends Plugin {
 private ListenableFuture<MediaController> future;
 private void withController(PluginCall call, java.util.function.Consumer<MediaController> action) {
  if(future==null) future=new MediaController.Builder(getContext(),new SessionToken(getContext(),new ComponentName(getContext(),WFHPlaybackService.class))).setApplicationLooper(Looper.getMainLooper()).buildAsync();
  future.addListener(()->{try{action.accept(future.get());}catch(Exception e){call.reject("Media player unavailable: "+e.getMessage());}},getActivity().getMainExecutor());
 }
 @PluginMethod public void play(PluginCall call){String track=call.getString("track","surya");boolean loop=call.getBoolean("loop",false);int res="ganesh".equals(track)?R.raw.ganesh_mantra:R.raw.surya_mantra;withController(call,p->{p.setMediaItem(MediaItem.fromUri(RawResourceDataSource.buildRawResourceUri(res)));p.setRepeatMode(loop?Player.REPEAT_MODE_ONE:Player.REPEAT_MODE_OFF);p.prepare();p.play();JSObject result=new JSObject();result.put("playing",true);result.put("track",track);call.resolve(result);});}
 @PluginMethod public void pause(PluginCall call){withController(call,p->{p.pause();call.resolve();});}
 @PluginMethod public void resume(PluginCall call){withController(call,p->{p.play();call.resolve();});}
 @PluginMethod public void stop(PluginCall call){withController(call,p->{p.stop();call.resolve();});}
 @PluginMethod public void setLoop(PluginCall call){boolean enabled=call.getBoolean("enabled",false);withController(call,p->{p.setRepeatMode(enabled?Player.REPEAT_MODE_ONE:Player.REPEAT_MODE_OFF);call.resolve();});}
 @PluginMethod public void getState(PluginCall call){withController(call,p->{JSObject result=new JSObject();result.put("playing",p.isPlaying());result.put("position",p.getCurrentPosition());result.put("duration",p.getDuration());call.resolve(result);});}
}
`;
const service = `package com.zivaaq.wfhplanner;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
public class WFHPlaybackService extends MediaSessionService {
 private ExoPlayer player; private MediaSession session;
 @Override public void onCreate(){super.onCreate();player=new ExoPlayer.Builder(this).build();player.setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(),true);session=new MediaSession.Builder(this,player).build();}
 @Override public MediaSession onGetSession(MediaSession.ControllerInfo info){return session;}
 @Override public void onDestroy(){if(session!=null)session.release();if(player!=null)player.release();super.onDestroy();}
}
`;
fs.writeFileSync(path.join(java,'WFHMediaPlugin.java'),plugin);
fs.writeFileSync(path.join(java,'WFHPlaybackService.java'),service);
const mainActivity=path.join(java,'MainActivity.java');
if(fs.existsSync(mainActivity)){
 let m=fs.readFileSync(mainActivity,'utf8');
 if(!m.includes('registerPlugin(WFHMediaPlugin.class)')){
  const onCreate=/(@Override\s+)?protected\s+void\s+onCreate\s*\(\s*(?:android\.os\.)?Bundle\s+\w+\s*\)\s*\{/;
  const match=m.match(onCreate);
  if(match){
   const insertAt=match.index+match[0].length;
   m=m.slice(0,insertAt)+'\n        registerPlugin(WFHMediaPlugin.class);'+m.slice(insertAt);
  } else {
   const classOpen=m.indexOf('{',m.indexOf('class MainActivity'));
   if(classOpen<0) throw new Error('Could not locate MainActivity class body');
   m=m.slice(0,classOpen+1)+'\n @Override public void onCreate(android.os.Bundle savedInstanceState){registerPlugin(WFHMediaPlugin.class);super.onCreate(savedInstanceState);}\n'+m.slice(classOpen+1);
  }
  fs.writeFileSync(mainActivity,m);
 }
}else{
 fs.writeFileSync(mainActivity,`package com.zivaaq.wfhplanner;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(android.os.Bundle savedInstanceState){registerPlugin(WFHMediaPlugin.class);super.onCreate(savedInstanceState);}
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

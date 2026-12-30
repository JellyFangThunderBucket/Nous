package com.jellyfangthunderbucket.nous.android;
import android.app.*;
import android.os.*;
import android.content.*;
import android.webkit.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** SDK-only instrumentation against the actual toolbar, WebView and bundled engine. */
public final class SmokeTest extends Instrumentation {
    private static final String FIXTURE="<!doctype html><meta name='viewport' content='width=device-width,initial-scale=1'><title>Android fixture</title><h1>Local test article</h1><p>Public rendered article text.</p><video preload='none' src='/flower.mp4?sig=a%2Bb#t=1'></video><a href='https://example.org/'>Example</a>";
    private final AtomicReference<MainActivity> current=new AtomicReference<>();
    private final AtomicInteger generation=new AtomicInteger();
    private final ConcurrentLinkedDeque<String> lifecycle=new ConcurrentLinkedDeque<>();
    private final AtomicReference<String> console=new AtomicReference<>("no console errors");
    private String phase="launch";
    private FixtureServer server;
    private static final class ActivityChanged extends Exception { ActivityChanged(String message){super(message);} }
    private void event(String name,Activity activity){
        lifecycle.add(activity==null?name+" no current Activity":name+"#"+System.identityHashCode(activity)+" changing="+activity.isChangingConfigurations()+" finishing="+activity.isFinishing()+" config="+activity.getChangingConfigurations());
        while(lifecycle.size()>24)lifecycle.poll();
    }
    @Override public void callActivityOnCreate(Activity activity,Bundle state){
        super.callActivityOnCreate(activity,state);
        if(activity instanceof MainActivity){current.set((MainActivity)activity);generation.incrementAndGet();event("created",activity);
            ((MainActivity)activity).web.setWebChromeClient(new WebChromeClient(){@Override public boolean onConsoleMessage(ConsoleMessage message){console.set(message.message()+" at "+message.lineNumber());return true;}});
        }
    }
    @Override public void callActivityOnResume(Activity activity){super.callActivityOnResume(activity);if(activity instanceof MainActivity){current.set((MainActivity)activity);event("resumed",activity);}}
    @Override public void callActivityOnDestroy(Activity activity){if(activity instanceof MainActivity){event("destroyed",activity);current.compareAndSet((MainActivity)activity,null);}super.callActivityOnDestroy(activity);}
    private MainActivity live()throws ActivityChanged{
        MainActivity activity=current.get();if(activity==null||activity.isDestroyed()||activity.isFinishing())throw new ActivityChanged("No live Activity during "+phase);return activity;
    }
    private String jsOn(MainActivity expected,String script)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>(),error=new AtomicReference<>();
        runOnMainSync(()->{
            if(expected!=current.get()||expected.isDestroyed()||expected.isFinishing()){error.set("Activity changed before evaluation during "+phase);latch.countDown();return;}
            expected.web.evaluateJavascript(script,result->{value.set(result);latch.countDown();});
        });
        long deadline=SystemClock.elapsedRealtime()+15000;
        while(!latch.await(100,TimeUnit.MILLISECONDS)){
            if(expected!=current.get())throw new ActivityChanged("Activity recreated during "+phase+"; pending evaluation invalidated");
            if(SystemClock.elapsedRealtime()>=deadline)throw new Exception("WebView evaluation timed out during "+phase+": "+script.substring(0,Math.min(script.length(),100)));
        }
        if(error.get()!=null||expected!=current.get())throw new ActivityChanged(error.get()==null?"Activity changed after evaluation during "+phase:error.get());
        return value.get();
    }
    private String js(String script)throws Exception{return jsOn(live(),script);}
    private void waitFor(String expression)throws Exception{
        long deadline=SystemClock.elapsedRealtime()+15000;
        while(SystemClock.elapsedRealtime()<deadline){if("true".equals(js("!!("+expression+")")))return;Thread.sleep(100);}throw new Exception("Timed out during "+phase+": "+expression);
    }
    private MainActivity window(String title)throws Exception{
        long deadline=SystemClock.elapsedRealtime()+45000;
        while(SystemClock.elapsedRealtime()<deadline){AtomicReference<MainActivity> ready=new AtomicReference<>();runOnMainSync(()->{
            MainActivity activity=current.get();if(activity!=null&&!activity.isDestroyed()&&!activity.isFinishing()&&activity.hasWindowFocus()&&activity.web.isShown()&&activity.web.getWidth()>0&&activity.web.getProgress()==100&&title.equals(activity.web.getTitle()))ready.set(activity);
        });if(ready.get()!=null)return ready.get();Thread.sleep(100);}throw new Exception("Window/page did not become ready during "+phase);
    }
    private void paint(MainActivity activity)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);AtomicBoolean posted=new AtomicBoolean();runOnMainSync(()->{
            if(activity==current.get()&&!activity.isDestroyed()){posted.set(true);activity.web.postVisualStateCallback(generation.get(),new WebView.VisualStateCallback(){@Override public void onComplete(long id){latch.countDown();}});}
        });if(!posted.get())throw new ActivityChanged("Activity changed before visual state during "+phase);
        long deadline=SystemClock.elapsedRealtime()+45000;
        while(!latch.await(100,TimeUnit.MILLISECONDS)){if(activity!=current.get())throw new ActivityChanged("Activity changed during visual state during "+phase);if(SystemClock.elapsedRealtime()>=deadline)throw new Exception("WebView paint did not complete during "+phase);}
    }
    private void inspector()throws Exception{
        // Rebind only when an observed lifecycle change invalidates setup. Never
        // replay Run, Capture, exports or an assertion after an unknown failure.
        long deadline=SystemClock.elapsedRealtime()+45000;
        while(SystemClock.elapsedRealtime()<deadline){try{
            MainActivity activity=window("Android fixture");paint(activity);
            if(!"true".equals(js("!!document.getElementById('nous-bookmarklet')")))runOnMainSync(()->{if(activity==current.get()&&!activity.isDestroyed())activity.nous.performClick();});
            waitFor("document.getElementById('nous-bookmarklet')?.shadowRoot?.querySelector('#workbenchtab')");
            waitFor("document.getElementById('nous-bookmarklet').dataset.nousNativeSave==='ready'");
            js("window.q=s=>document.getElementById('nous-bookmarklet').shadowRoot.querySelector(s)");return;
        }catch(ActivityChanged changed){event("setup-rebind",current.get());}}
        throw new Exception("Activity kept changing during inspector setup");
    }
    private void developer()throws Exception{
        long deadline=SystemClock.elapsedRealtime()+45000;
        while(SystemClock.elapsedRealtime()<deadline){try{
            inspector();
            js("if(!q('#developer-mode').checked)q('#developer-mode').click();if(q('#wb-panel').hidden)q('#workbenchtab').click();q('#wb-source').value='pasted';q('#wb-source').dispatchEvent(new Event('change',{bubbles:true}));");
            waitFor("q('#developer-mode').checked&&!q('#wb-panel').hidden&&!q('#wb-input').hidden");return;
        }catch(ActivityChanged changed){event("developer-setup-rebind",current.get());}}
        throw new Exception("Activity kept changing during Developer setup");
    }
    private MainActivity recreate()throws Exception{
        MainActivity old=live();runOnMainSync(old::recreate);
        MainActivity replacement=window("Android fixture");
        long deadline=SystemClock.elapsedRealtime()+15000;
        while(replacement==old&&SystemClock.elapsedRealtime()<deadline){Thread.sleep(100);replacement=window("Android fixture");}
        if(replacement==old||!old.isDestroyed()||old.isFinishing())throw new Exception("Did not reproduce a destroyed, non-finishing Activity");
        try{jsOn(old,"true");throw new Exception("Stale Activity was accepted");}catch(ActivityChanged expected){}
        paint(replacement);return replacement;
    }
    private String diagnostics(){AtomicReference<String> result=new AtomicReference<>();runOnMainSync(()->{
        MainActivity activity=current.get();result.set(activity==null?"no current Activity":activity.isDestroyed()?"current Activity destroyed":activity.web.getUrl()+"; focus="+activity.hasWindowFocus()+"; progress="+activity.web.getProgress());
    });return "phase="+phase+"; generation="+generation.get()+"; "+result.get()+"; lifecycle="+lifecycle+"; console="+console.get();}
    @Override public void onCreate(Bundle arguments){super.onCreate(arguments);start();}
    @Override public void onStart(){Bundle result=new Bundle();int outcome=Activity.RESULT_CANCELED;try{
        server=new FixtureServer();Intent intent=new Intent(getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);startActivitySync(intent);waitForIdleSync();paint(window("Nous"));
        phase="fixture";MainActivity initial=live();runOnMainSync(()->initial.web.loadUrl(server.url()));paint(window("Android fixture"));inspector();
        phase="recreate before Developer mode";recreate();developer();
        phase="Developer and worker";
        js("q('#wb-input').value='Repository: https://github.com/JellyFangThunderBucket\\nAPI: https://api.github.com\\nWebsite: https://chatgpt.com';q('#wb-input').dispatchEvent(new Event('input'));q('#wb-run').click();");
        waitFor("q('#wb-results').querySelectorAll('.wb-row').length===3");
        if(!"true".equals(js("q('#developer-mode').checked&&!!q('#elementstab')&&!!q('#sourcestab')")))throw new Exception("Developer Elements unavailable");
        phase="capture";js("q('#contenttab').click()");waitFor("!q('#content-capture').disabled");js("q('#content-capture').click()");waitFor("q('#content-history').querySelectorAll('option[value^=capture-]').length===1");
        phase="close and relaunch";js("q('#close').click()");waitFor("!document.getElementById('nous-bookmarklet')");inspector();js("q('#contenttab').click()");waitFor("q('#content-history').querySelectorAll('option[value^=capture-]').length===1");
        phase="capture persistence across Activity recreation";recreate();inspector();js("q('#contenttab').click()");waitFor("q('#content-history').querySelectorAll('option[value^=capture-]').length===1");
        android.graphics.Bitmap image=getUiAutomation().takeScreenshot();File folder=new File(getTargetContext().getExternalFilesDir(null),"validation");folder.mkdirs();
        if(image!=null){try(FileOutputStream file=new FileOutputStream(new File(folder,"android-nous.png"))){image.compress(android.graphics.Bitmap.CompressFormat.PNG,100,file);}image.recycle();}
        result.putString("stream","NOUS_ANDROID_LIFECYCLE_PASS: original destroyed without finishing; live replacement and stale evaluation guard; two recreations\nNOUS_ANDROID_SMOKE_PASS: native toolbar; real WebView; Developer mode; worker URL extraction (3 results); capture persistence; close/relaunch; two Activity recreations; WebView "+WebView.getCurrentWebViewPackage().versionName+"\n"+diagnostics()+"\n");outcome=Activity.RESULT_OK;
    }catch(Throwable error){result.putString("stream","NOUS_ANDROID_SMOKE_FAIL: "+error+"; "+diagnostics()+"\n");}
    finally{if(server!=null)try{server.close();}catch(IOException ignored){}finish(outcome,result);}}
    private static final class FixtureServer implements AutoCloseable {
        private final ServerSocket socket;
        FixtureServer()throws IOException{socket=new ServerSocket(0,8,InetAddress.getByName("127.0.0.1"));Thread thread=new Thread(()->{while(!socket.isClosed())try(Socket client=socket.accept()){
            client.setSoTimeout(3000);BufferedReader input=new BufferedReader(new InputStreamReader(client.getInputStream(),StandardCharsets.US_ASCII));String request=input.readLine();for(int i=0;i<100;i++){String line=input.readLine();if(line==null||line.isEmpty())break;}
            boolean page=request!=null&&request.startsWith("GET /fixture ");byte[] body=page?FIXTURE.getBytes(StandardCharsets.UTF_8):new byte[0];OutputStream output=client.getOutputStream();output.write(((page?"HTTP/1.1 200 OK":"HTTP/1.1 204 No Content")+"\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Length: "+body.length+"\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));output.write(body);
        }catch(IOException ignored){}});thread.setDaemon(true);thread.start();}
        String url(){return "http://127.0.0.1:"+socket.getLocalPort()+"/fixture";}
        public void close()throws IOException{socket.close();}
    }
}

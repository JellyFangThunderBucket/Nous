package com.jellyfangthunderbucket.nous.android;
import android.app.*;
import android.os.*;
import android.content.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** SDK-only instrumentation, no application test dependencies. */
public final class SmokeTest extends Instrumentation {
    private static final String FIXTURE="<!doctype html><meta name='viewport' content='width=device-width,initial-scale=1'><title>Android fixture</title><h1>Local test article</h1><p>Public rendered article text.</p><video preload='none' src='/flower.mp4?sig=a%2Bb#t=1'></video><a href='https://example.org/'>Example</a>";
    private MainActivity activity;
    private final AtomicReference<String> console=new AtomicReference<>("no console errors");
    private String js(String script)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> result=new AtomicReference<>();
        runOnMainSync(()->activity.web.evaluateJavascript(script,value->{result.set(value);latch.countDown();}));
        if(!latch.await(15,TimeUnit.SECONDS))throw new Exception("WebView evaluation timed out: "+script.substring(0,Math.min(script.length(),100)));return result.get();
    }
    private void waitFor(String expression)throws Exception{for(int i=0;i<150;i++){if("true".equals(js("!!("+expression+")")))return;Thread.sleep(100);}throw new Exception("Timed out: "+expression);}
    @Override public void onCreate(Bundle arguments){super.onCreate(arguments);start();}
    @Override public void onStart(){Bundle result=new Bundle();try{
        Intent intent=new Intent(getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);activity=(MainActivity)startActivitySync(intent);
        waitForIdleSync();
        boolean booted=false;
        for(int i=0;i<450;i++){
            AtomicReference<Boolean> visible=new AtomicReference<>(false);
            runOnMainSync(()->visible.set(activity.hasWindowFocus()&&activity.web.isShown()&&activity.web.getWidth()>0&&activity.web.getProgress()==100&&"Nous".equals(activity.web.getTitle())));
            if(visible.get()){booted=true;break;}Thread.sleep(100);
        }
        if(!booted)throw new Exception("Initial app window/page did not become ready");
        CountDownLatch firstPaint=new CountDownLatch(1);
        runOnMainSync(()->activity.web.postVisualStateCallback(1,new android.webkit.WebView.VisualStateCallback(){@Override public void onComplete(long id){firstPaint.countDown();}}));
        if(!firstPaint.await(45,TimeUnit.SECONDS))throw new Exception("Initial WebView paint did not complete");
        runOnMainSync(()->activity.web.setWebChromeClient(new android.webkit.WebChromeClient(){@Override public boolean onConsoleMessage(android.webkit.ConsoleMessage message){console.set(message.message()+" at "+message.lineNumber());return true;}}));
        CountDownLatch ready=new CountDownLatch(1);
        runOnMainSync(()->{
            android.webkit.WebViewClient delegate=activity.web.getWebViewClient();
            activity.web.setWebViewClient(new android.webkit.WebViewClient(){
                @Override public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView view,android.webkit.WebResourceRequest request){
                    return new android.webkit.WebResourceResponse("text/html","UTF-8",new java.io.ByteArrayInputStream(FIXTURE.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
                }
                @Override public void onPageStarted(android.webkit.WebView view,String url,android.graphics.Bitmap icon){delegate.onPageStarted(view,url,icon);}
                @Override public void onPageFinished(android.webkit.WebView view,String url){delegate.onPageFinished(view,url);if(url.equals("https://fixture.nous.invalid/"))ready.countDown();}
            });
            activity.web.loadUrl("https://fixture.nous.invalid/");
        });
        if(!ready.await(45,TimeUnit.SECONDS))throw new Exception("Fixture page did not finish loading");
        CountDownLatch fixturePaint=new CountDownLatch(1);
        runOnMainSync(()->activity.web.postVisualStateCallback(2,new android.webkit.WebView.VisualStateCallback(){@Override public void onComplete(long id){fixturePaint.countDown();}}));
        if(!fixturePaint.await(45,TimeUnit.SECONDS))throw new Exception("Fixture WebView paint did not complete");
        waitFor("document.title==='Android fixture'");js("window.addEventListener('message',e=>console.log('Native port origin='+e.origin+'; source='+(e.source===null?'null':e.source===window?'window':'frame')))");runOnMainSync(()->activity.nous.performClick());waitFor("document.getElementById('nous-bookmarklet')?.shadowRoot?.querySelector('#workbenchtab')");
        waitFor("document.getElementById('nous-bookmarklet').dataset.nousNativeSave==='ready'");
        js("window.q=s=>document.getElementById('nous-bookmarklet').shadowRoot.querySelector(s);q('#developer-mode').click();q('#workbenchtab').click();q('#wb-input').value='Repository: https://github.com/JellyFangThunderBucket\\nAPI: https://api.github.com\\nWebsite: https://chatgpt.com';q('#wb-input').dispatchEvent(new Event('input'));q('#wb-run').click();");
        waitFor("document.getElementById('nous-bookmarklet').shadowRoot.querySelectorAll('.wb-row').length===3");
        if(!"true".equals(js("q('#developer-mode').checked&&!!q('#elementstab')&&!!q('#sourcestab')")))throw new Exception("Developer Elements unavailable");
        js("q('#contenttab').click()");waitFor("!q('#content-capture').disabled");js("q('#content-capture').click()");waitFor("q('#content-history').querySelectorAll('option[value^=capture-]').length===1");
        js("q('#close').click()");waitFor("!document.getElementById('nous-bookmarklet')");runOnMainSync(()->activity.nous.performClick());waitFor("document.getElementById('nous-bookmarklet')");
        js("q('#contenttab').click()");waitFor("q('#content-history').querySelectorAll('option[value^=capture-]').length===1");
        android.graphics.Bitmap image=getUiAutomation().takeScreenshot();
        java.io.File folder=new java.io.File(getTargetContext().getExternalFilesDir(null),"validation");folder.mkdirs();
        if(image!=null){try(java.io.FileOutputStream file=new java.io.FileOutputStream(new java.io.File(folder,"android-nous.png"))){image.compress(android.graphics.Bitmap.CompressFormat.PNG,100,file);}image.recycle();}
        result.putString("stream","NOUS_ANDROID_SMOKE_PASS: native toolbar; WebView injection; Developer mode; worker URL extraction (3 results); capture persistence; close/relaunch; WebView "+android.webkit.WebView.getCurrentWebViewPackage().versionName+"\n");finish(Activity.RESULT_OK,result);
    }catch(Throwable error){AtomicReference<String> url=new AtomicReference<>();runOnMainSync(()->url.set(activity==null?"no activity":activity.web.getUrl()+"; destroyed="+activity.isDestroyed()+"; finishing="+activity.isFinishing()+"; focus="+activity.hasWindowFocus()+"; progress="+activity.web.getProgress()));
        result.putString("stream","NOUS_ANDROID_SMOKE_FAIL: "+error+"; URL="+url.get()+"; console="+console.get()+"\n");finish(Activity.RESULT_CANCELED,result);}}
}

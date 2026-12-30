package com.jellyfangthunderbucket.nous.android;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

/** A single-page WebView shell. The inspector itself is the unchanged shared Nous engine. */
public final class MainActivity extends Activity {
    WebView web;
    Button nous;
    private EditText address;
    private LinearLayout layout;
    private FrameLayout frame;
    private View fullscreen;
    private WebChromeClient.CustomViewCallback fullscreenCallback;
    private ValueCallback<Uri[]> chooser;
    private WebMessagePort port;
    private Uri saveUri;
    private OutputStream output;
    private long bytes;
    private int epoch, saveEpoch;
    private boolean savePending;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private static final int FILE_PICK=10, FILE_SAVE=11;
    private static final long LIMIT=16L*1024*1024;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
        layout.setBackgroundColor(Color.rgb(228,240,235));
        layout.setOnApplyWindowInsetsListener((view,insets)->{
            view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;
        });
        LinearLayout row=new LinearLayout(this);address=new EditText(this);
        address.setSingleLine(true);address.setTextSize(14);address.setHint("Website address");
        address.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
        address.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_GO);
        address.setOnEditorActionListener((v,id,event)->{navigate(address.getText().toString());return true;});
        row.addView(address,new LinearLayout.LayoutParams(0,(int)(48*getResources().getDisplayMetrics().density),1));row.addView(button("Go",()->navigate(address.getText().toString())));layout.addView(row);
        LinearLayout tools=new LinearLayout(this);
        tools.addView(button("Back",()->{if(web.canGoBack())web.goBack();}));
        tools.addView(button("Forward",()->{if(web.canGoForward())web.goForward();}));
        tools.addView(button("Reload",()->web.reload()));nous=button("Nous",this::launchNous);tools.addView(nous);layout.addView(tools);
        frame=new FrameLayout(this);web=new WebView(this);frame.addView(web,new FrameLayout.LayoutParams(-1,-1));layout.addView(frame,new LinearLayout.LayoutParams(-1,0,1));setContentView(layout);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportMultipleWindows(true);
        CookieManager.getInstance().setAcceptCookie(true);CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !isWeb(request.getUrl());}
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon){invalidatePort();address.setText(url);}
            @Override public void onPageFinished(WebView view,String url){address.setText(url);}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(chooser!=null)chooser.onReceiveValue(null);chooser=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                try{startActivityForResult(intent,FILE_PICK);}catch(ActivityNotFoundException error){chooser.onReceiveValue(null);chooser=null;}return true;
            }
            @Override public void onPermissionRequest(PermissionRequest request){request.deny();}
            @Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback callback){callback.invoke(origin,false,false);}
            @Override public void onShowCustomView(View view,CustomViewCallback callback){if(fullscreen!=null){callback.onCustomViewHidden();return;}fullscreen=view;fullscreenCallback=callback;frame.addView(view,new FrameLayout.LayoutParams(-1,-1));}
            @Override public void onHideCustomView(){hideFullscreen();}
            @Override public boolean onCreateWindow(WebView view,boolean dialog,boolean userGesture,Message message){
                if(!userGesture)return false;
                WebView child=new WebView(MainActivity.this);
                child.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){Uri url=request.getUrl();if(isWeb(url)){try{startActivity(new Intent(Intent.ACTION_VIEW,url));}catch(ActivityNotFoundException error){notice("No browser is available for Open.");}}child.destroy();return true;}});
                ((WebView.WebViewTransport)message.obj).setWebView(child);message.sendToTarget();return true;
            }
        });
        web.setDownloadListener((url,agent,disposition,mime,length)->confirmDownload(url,URLUtil.guessFileName(url,disposition,mime)));
        if(state!=null&&web.restoreState(state)!=null)return;
        web.loadDataWithBaseURL("https://nous.local.invalid/","<!doctype html><meta name='viewport' content='width=device-width,initial-scale=1'><title>Nous</title><body style='font:16px system-ui;color:#254b42;padding:24px'><h1>Nous</h1><p>Open a website, then tap Nous to inspect it.</p><p>This browser stores its own local website data. It does not share your other browsers’ sessions.</p>","text/html","UTF-8",null);
    }
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setTextSize(12);b.setMinWidth(0);b.setMinimumWidth(0);b.setOnClickListener(v->action.run());return b;}
    static boolean isWeb(Uri uri){return uri!=null&&("https".equalsIgnoreCase(uri.getScheme())||"http".equalsIgnoreCase(uri.getScheme()))&&uri.getHost()!=null&&uri.getUserInfo()==null;}
    private void navigate(String value){String url=value.trim();if(!url.contains(":"))url="https://"+url;Uri uri=Uri.parse(url);if(!isWeb(uri)){notice("Enter an HTTP or HTTPS website address.");return;}((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(),0);web.requestFocus();web.loadUrl(uri.toString());}
    private String asset(String name)throws IOException{try(InputStream in=getAssets().open(name)){ByteArrayOutputStream buffer=new ByteArrayOutputStream();byte[] block=new byte[8192];int count;while((count=in.read(block))!=-1)buffer.write(block,0,count);return buffer.toString(StandardCharsets.UTF_8.name());}}
    void launchNous(){
        if(!isWeb(Uri.parse(web.getUrl()==null?"":web.getUrl()))){notice("Open an HTTP or HTTPS page first.");return;}
        nous.setEnabled(false);final int launchEpoch=epoch;
        try{web.evaluateJavascript(asset("nous.js"),result->{
            nous.setEnabled(true);if(launchEpoch!=epoch)return;
            try{JSONObject value=new JSONObject(result);if(!value.optBoolean("ok"))throw new Exception(value.optString("error","Nous could not open on this page."));if(value.optBoolean("opened"))connectPort();else invalidatePort();}
            catch(Exception error){notice(error.getMessage());}
        });}catch(IOException error){nous.setEnabled(true);notice("The bundled Nous engine is unavailable.");}
    }
    private void connectPort()throws Exception{
        invalidatePort();Uri uri=Uri.parse(web.getUrl());Uri origin=new Uri.Builder().scheme(uri.getScheme()).encodedAuthority(uri.getEncodedAuthority()).build();
        final int current=epoch;String token=java.util.UUID.randomUUID().toString();
        String handshake=new JSONObject().put("type","nous-native-port").put("token",token).toString();
        web.evaluateJavascript(asset("adapter.js").replace("\"NOUS_ANDROID_CHANNEL_TOKEN\"",JSONObject.quote(token)),ignored->{
            if(current!=epoch)return;
            WebMessagePort[] ports=web.createWebMessageChannel();port=ports[0];
            port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){@Override public void onMessage(WebMessagePort p,WebMessage message){if(current==epoch)receive(message.getData(),current);}});
            web.postWebMessage(new WebMessage(handshake,new WebMessagePort[]{ports[1]}),origin);
        });
    }
    private void receive(String raw,int current){
        try{
            if(raw==null||raw.length()>90000)throw new IOException("Invalid save message");
            JSONObject message=new JSONObject(raw);String type=message.optString("type");
            if(type.equals("closed")){invalidatePort();return;}
            if(type.equals("url")){confirmDownload(message.getString("url"),message.optString("name"));reply(current,null);return;}
            if(type.equals("cancel")){closeOutput();return;}
            if(type.equals("begin")){
                if(savePending||output!=null)throw new IOException("A save is already active");savePending=true;saveEpoch=current;bytes=0;
                String mime=message.optString("mime","application/octet-stream").split(";")[0];if(!mime.matches("[\\w.+-]+/[\\w.+-]+"))mime="application/octet-stream";
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,fileName(message.optString("name")));startActivityForResult(intent,FILE_SAVE);return;
            }
            if(type.equals("chunk")){
                if(output==null)throw new IOException("Choose a destination before writing");byte[] chunk=android.util.Base64.decode(message.getString("data"),android.util.Base64.NO_WRAP);if(chunk.length>65536||bytes+chunk.length>LIMIT)throw new IOException("Local file save exceeds its size limit");bytes+=chunk.length;OutputStream stream=output;
                io.execute(()->{try{stream.write(chunk);runOnUiThread(()->reply(current,null));}catch(IOException error){runOnUiThread(()->{closeOutput();reply(current,"The destination could not be written");});}});return;
            }
            if(type.equals("finish")){if(output==null)throw new IOException("No file save is active");closeOutput();reply(current,null);return;}
            throw new IOException("Unsupported native operation");
        }catch(Exception error){reply(current,error.getMessage());}
    }
    private void reply(int current,String error){if(current!=epoch||port==null)return;try{JSONObject response=new JSONObject();if(error!=null)response.put("error",error);else response.put("ok",true);port.postMessage(new WebMessage(response.toString()));}catch(Exception ignored){}}
    private void closeOutput(){OutputStream old=output;output=null;saveUri=null;if(old!=null)io.execute(()->{try{old.close();}catch(IOException ignored){}});}
    private void invalidatePort(){epoch++;if(port!=null){port.close();port=null;}closeOutput();}
    private static String fileName(String value){String name=value.replaceAll("[\\\\/\\p{Cntrl}]","_").trim();return name.isEmpty()||name.equals(".")||name.equals("..")?"nous-export":name.substring(0,Math.min(name.length(),160));}
    private void confirmDownload(String url,String name){Uri uri=Uri.parse(url);if(!isWeb(uri)){notice("This download needs the Nous local-file save control.");return;}
        new AlertDialog.Builder(this).setTitle("Download file?").setMessage("Save "+fileName(name)+" from "+uri.getHost()+"? Website login credentials are not forwarded.").setNegativeButton("Cancel",null).setPositiveButton("Download",(d,which)->{
            try{DownloadManager.Request request=new DownloadManager.Request(uri).setTitle(fileName(name)).setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED).setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,fileName(name));((DownloadManager)getSystemService(DOWNLOAD_SERVICE)).enqueue(request);}
            catch(Exception error){notice("Download could not start. Use Open or Copy URL instead.");}
        }).show();
    }
    @Override protected void onActivityResult(int code,int result,Intent data){super.onActivityResult(code,result,data);
        if(code==FILE_PICK&&chooser!=null){chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));chooser=null;}
        if(code==FILE_SAVE){savePending=false;if(saveEpoch!=epoch)return;if(result!=RESULT_OK||data==null||data.getData()==null){reply(epoch,"Save cancelled");return;}saveUri=data.getData();final int current=epoch;Uri destination=saveUri;
            io.execute(()->{try{OutputStream stream=getContentResolver().openOutputStream(destination,"wt");if(stream==null)throw new IOException();runOnUiThread(()->{if(current!=epoch){io.execute(()->{try{stream.close();}catch(IOException ignored){}});return;}output=stream;reply(current,null);});}catch(IOException error){runOnUiThread(()->reply(current,"The selected destination is unavailable"));}});
        }
    }
    private void notice(String message){new AlertDialog.Builder(this).setTitle("Nous").setMessage(message).setPositiveButton("OK",null).show();}
    private void hideFullscreen(){if(fullscreen!=null){frame.removeView(fullscreen);fullscreen=null;fullscreenCallback.onCustomViewHidden();fullscreenCallback=null;}}
    @Override public void onBackPressed(){if(fullscreen!=null)hideFullscreen();else if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onSaveInstanceState(Bundle state){web.saveState(state);super.onSaveInstanceState(state);}
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){invalidatePort();if(chooser!=null)chooser.onReceiveValue(null);hideFullscreen();web.stopLoading();if(web.getParent() instanceof ViewGroup)((ViewGroup)web.getParent()).removeView(web);web.destroy();io.shutdown();super.onDestroy();}
}

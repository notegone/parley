package app.parley;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.OutputStream;

/** A thin shell: shows the bundled page and lends it files, a reminder and a privacy flag. */
public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private static final int SAVE = 1, OPEN = 2;
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private String pending;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (prefs().getBoolean("secure", false)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(true);
        web.addJavascriptInterface(new Bridge(), "ParleyNative");
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith(HOME)) return false;
                if (url.startsWith("https:") || url.startsWith("tel:")) {
                    try { startActivity(new Intent(url.startsWith("tel:") ? Intent.ACTION_DIAL : Intent.ACTION_VIEW, Uri.parse(url))); }
                    catch (Exception e) { toast("No app here can open " + url); }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN); return true; }
                catch (Exception e) { chooser = null; toast("No file picker found"); return false; }
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    SharedPreferences prefs() { return getSharedPreferences("shell", MODE_PRIVATE); }
    void toast(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }
    static boolean isNight(Configuration c) { return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("window.parleyNight&&parleyNight(" + isNight(c) + ")", null);
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.parleyBack&&parleyBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }

    @Override protected void onActivityResult(int code, int result, Intent d) {
        Uri u = result == RESULT_OK && d != null ? d.getData() : null;
        if (code == OPEN && chooser != null) { chooser.onReceiveValue(u == null ? null : new Uri[]{u}); chooser = null; }
        if (code == SAVE) {
            if (u != null && pending != null) {
                try {
                    OutputStream o = getContentResolver().openOutputStream(u);
                    try { o.write(pending.getBytes("UTF-8")); } finally { o.close(); }
                    toast("Saved");
                } catch (Exception e) { toast("Couldn’t save the file. Try another folder."); }
            }
            pending = null;
        }
    }

    @Override protected void onDestroy() { if (web != null) { web.destroy(); } super.onDestroy(); }

    class Bridge {
        @JavascriptInterface public boolean night() { return isNight(getResources().getConfiguration()); }

        @JavascriptInterface public void bars(final boolean dark) {
            runOnUiThread(new Runnable() { @SuppressWarnings("deprecation") public void run() {
                getWindow().setStatusBarColor(Color.parseColor(dark ? "#15212C" : "#DCE6E8"));
                getWindow().setNavigationBarColor(Color.parseColor(dark ? "#1B2935" : "#EDF2F1"));
                getWindow().getDecorView().setBackgroundColor(Color.parseColor(dark ? "#15212C" : "#DCE6E8"));
                int f = 0;
                if (!dark) { f = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR; if (Build.VERSION.SDK_INT >= 26) f |= 0x10; } // LIGHT_NAVIGATION_BAR
                getWindow().getDecorView().setSystemUiVisibility(f);
            } });
        }

        @JavascriptInterface public void save(final String name, final String type, final String text) {
            runOnUiThread(new Runnable() { public void run() {
                pending = text;
                try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), SAVE); }
                catch (Exception e) { pending = null; toast("No file picker found"); }
            } });
        }

        @JavascriptInterface public void setReminder(final boolean on, final int h, final int m) {
            prefs().edit().putBoolean("on", on).putInt("h", h).putInt("m", m).apply();
            runOnUiThread(new Runnable() { public void run() {
                if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 9);
                Reminder.schedule(MainActivity.this);
            } });
        }

        @JavascriptInterface public void setSecure(final boolean on) {
            prefs().edit().putBoolean("secure", on).apply();
            runOnUiThread(new Runnable() { public void run() {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            } });
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (code == 9 && (r.length == 0 || r[0] != PackageManager.PERMISSION_GRANTED)) toast("Reminders need notifications. You can allow them in Android settings.");
    }
}

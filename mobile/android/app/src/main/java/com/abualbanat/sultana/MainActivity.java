package com.abualbanat.sultana;

import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.app.DownloadManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.core.app.ActivityCompat;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.regex.Pattern;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT <= 28) {
            ActivityCompat.requestPermissions(this,
                new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
        }
        final WebView wv = this.bridge.getWebView();
        wv.addJavascriptInterface(new SaveBridge(), "AndroidSaver");
        wv.setDownloadListener((url, ua, cd, mime, len) -> {
            try {
                String name = safeName(URLUtil.guessFileName(url, cd, mime));
                if (url.startsWith("blob:")) {
                    if (!BLOB_URL.matcher(url).matches()) return;
                    String js = "(function(){var x=new XMLHttpRequest();x.open('GET'," + JSONObject.quote(url) +
                        ",true);x.responseType='blob';x.onload=function(){var r=new FileReader();" +
                        "r.onloadend=function(){AndroidSaver.save(r.result," + JSONObject.quote(name) + ");};" +
                        "r.readAsDataURL(x.response);};x.send();})();";
                    wv.evaluateJavascript(js, null);
                } else if (url.startsWith("data:")) {
                    saveDataUrl(url, name);
                } else {
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
                    ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(req);
                    toast(name);
                }
            } catch (Exception e) { }
        });
    }

    static final Pattern BLOB_URL = Pattern.compile("^blob:[A-Za-z0-9:/._-]+$");

    static String safeName(String n) {
        if (n == null) n = "";
        n = n.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").replaceAll("^\\.+", "");
        if (n.length() > 120) n = n.substring(n.length() - 120);
        return n.isEmpty() ? "sultana-file" : n;
    }

    void toast(final String n) {
        runOnUiThread(() -> Toast.makeText(this, "تم الحفظ في مجلد التنزيلات: " + n, Toast.LENGTH_LONG).show());
    }

    void saveDataUrl(String dataUrl, String name) throws Exception {
        int comma = dataUrl.indexOf(',');
        byte[] bytes = Base64.decode(dataUrl.substring(comma + 1), Base64.DEFAULT);
        writeToDownloads(bytes, safeName(name));
    }

    void writeToDownloads(byte[] bytes, String name) throws Exception {
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
            cv.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri item = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
            OutputStream os = getContentResolver().openOutputStream(item);
            os.write(bytes); os.close();
            cv.clear(); cv.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(item, cv, null, null);
        } else {
            File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!dir.exists()) dir.mkdirs();
            FileOutputStream fos = new FileOutputStream(new File(dir, name));
            fos.write(bytes); fos.close();
        }
        toast(name);
    }

    class SaveBridge {
        @JavascriptInterface
        public void save(String dataUrl, String name) {
            try { saveDataUrl(dataUrl, name); } catch (Exception e) { }
        }
    }
}

package com.ketsat.baomat;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageDecoder;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

@CapacitorPlugin(name = "MediaVault")
public class MediaVaultPlugin extends Plugin {

    private ActivityResultLauncher<IntentSenderRequest> deleteRequestLauncher;
    private PluginCall pendingDeleteCall;
    private int pendingDeleteTotalCount = 0;

    @Override
    public void load() {
        super.load();
        deleteRequestLauncher = getActivity().registerForActivityResult(
            new ActivityResultContracts.StartIntentSenderForResult(),
            result -> {
                if (pendingDeleteCall == null) return;
                PluginCall call = pendingDeleteCall;
                int total = pendingDeleteTotalCount;
                pendingDeleteCall = null;
                pendingDeleteTotalCount = 0;

                JSObject ret = new JSObject();
                ret.put("mode", "prompt");
                if (result.getResultCode() == Activity.RESULT_OK) {
                    ret.put("deletedCount", total);
                    ret.put("failedCount", 0);
                    ret.put("errorReason", "");
                } else {
                    ret.put("deletedCount", 0);
                    ret.put("failedCount", total);
                    ret.put("errorReason", "Người dùng đã từ chối xác nhận xóa tệp gốc.");
                }
                call.resolve(ret);
            }
        );
    }

    @PluginMethod
    public void hasAllFilesAccess(PluginCall call) {
        JSObject ret = new JSObject();
        boolean granted = Build.VERSION.SDK_INT < Build.VERSION_CODES.R || Environment.isExternalStorageManager();
        ret.put("granted", granted);
        ret.put("sdkInt", Build.VERSION.SDK_INT);
        call.resolve(ret);
    }

    @PluginMethod
    public void openAllFilesAccessSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Intent intent = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                try {
                    getActivity().startActivity(intent);
                } catch (Exception e) {
                    Intent fallback = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
                    getActivity().startActivity(fallback);
                }
            }
            JSObject ret = new JSObject();
            ret.put("opened", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Không thể mở cài đặt quyền truy cập tệp: " + e.getMessage());
        }
    }

    @PluginMethod
    public void pickMedia(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "image/*", "video/*", "audio/*" });
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        startActivityForResult(call, intent, "pickMediaResult");
    }

    @ActivityCallback
    private void pickMediaResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject ret = new JSObject();
        JSArray filesArr = new JSArray();

        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            ret.put("files", filesArr);
            ret.put("cancelled", true);
            call.resolve(ret);
            return;
        }

        Intent data = result.getData();
        List<Uri> uris = new ArrayList<>();
        ClipData clipData = data.getClipData();
        if (clipData != null) {
            for (int i = 0; i < clipData.getItemCount(); i++) {
                Uri u = clipData.getItemAt(i).getUri();
                if (u != null) uris.add(u);
            }
        } else if (data.getData() != null) {
            uris.add(data.getData());
        }

        for (Uri uri : uris) {
            JSObject info = inspectMediaUri(uri);
            if (info != null) {
                filesArr.put(info);
            }
        }

        ret.put("files", filesArr);
        ret.put("cancelled", false);
        call.resolve(ret);
    }

    private JSObject inspectMediaUri(Uri uri) {
        Context ctx = getContext();
        ContentResolver cr = ctx.getContentResolver();
        String name = "media-" + System.currentTimeMillis();
        long size = 0;
        String mimeType = cr.getType(uri);

        try (Cursor cursor = cr.query(uri, new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE }, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int nameIdx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                int sizeIdx = cursor.getColumnIndex(OpenableColumns.SIZE);
                if (nameIdx >= 0 && !cursor.isNull(nameIdx)) name = cursor.getString(nameIdx);
                if (sizeIdx >= 0 && !cursor.isNull(sizeIdx)) size = cursor.getLong(sizeIdx);
            }
        } catch (Exception ignored) {}

        Uri mediaStoreUri = resolveMediaStoreUri(uri, name, size, mimeType);
        String filePath = queryDataPath(mediaStoreUri);

        JSObject obj = new JSObject();
        obj.put("uri", uri.toString());
        obj.put("mediaStoreUri", mediaStoreUri != null ? mediaStoreUri.toString() : "");
        obj.put("filePath", filePath != null ? filePath : "");
        obj.put("name", name);
        obj.put("mimeType", mimeType != null ? mimeType : "");
        obj.put("size", size);
        return obj;
    }

    private Uri resolveMediaStoreUri(Uri uri, String displayName, long size, String mimeType) {
        Context ctx = getContext();

        // Case 1: Already a MediaStore external content URI
        if ("media".equals(uri.getAuthority())) {
            return uri;
        }

        // Case 2: MediaDocumentsProvider (e.g., content://com.android.providers.media.documents/document/image%3A12345)
        if (DocumentsContract.isDocumentUri(ctx, uri) && "com.android.providers.media.documents".equals(uri.getAuthority())) {
            try {
                String docId = DocumentsContract.getDocumentId(uri);
                String[] parts = docId.split(":");
                if (parts.length == 2) {
                    String type = parts[0];
                    long id = Long.parseLong(parts[1]);
                    if ("image".equals(type)) {
                        return ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id);
                    } else if ("video".equals(type)) {
                        return ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id);
                    } else if ("audio".equals(type)) {
                        return ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
                    }
                }
            } catch (Exception ignored) {}
        }

        // Case 3: Fallback MediaStore query by DISPLAY_NAME (+ SIZE if > 0)
        Uri[] tables;
        if (mimeType != null && mimeType.startsWith("video/")) {
            tables = new Uri[] { MediaStore.Video.Media.EXTERNAL_CONTENT_URI };
        } else if (mimeType != null && mimeType.startsWith("audio/")) {
            tables = new Uri[] { MediaStore.Audio.Media.EXTERNAL_CONTENT_URI };
        } else if (mimeType != null && mimeType.startsWith("image/")) {
            tables = new Uri[] { MediaStore.Images.Media.EXTERNAL_CONTENT_URI };
        } else {
            tables = new Uri[] {
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
            };
        }

        ContentResolver cr = ctx.getContentResolver();
        for (Uri table : tables) {
            String selection = size > 0
                ? MediaStore.MediaColumns.DISPLAY_NAME + "=? AND " + MediaStore.MediaColumns.SIZE + "=?"
                : MediaStore.MediaColumns.DISPLAY_NAME + "=?";
            String[] selectionArgs = size > 0
                ? new String[] { displayName, String.valueOf(size) }
                : new String[] { displayName };
            try (Cursor c = cr.query(table, new String[] { MediaStore.MediaColumns._ID }, selection, selectionArgs, MediaStore.MediaColumns.DATE_ADDED + " DESC")) {
                if (c != null && c.moveToFirst()) {
                    long id = c.getLong(0);
                    return ContentUris.withAppendedId(table, id);
                }
            } catch (Exception ignored) {}
        }

        return null;
    }

    private String queryDataPath(Uri mediaStoreUri) {
        if (mediaStoreUri == null) return null;
        try (Cursor c = getContext().getContentResolver().query(mediaStoreUri, new String[] { MediaStore.MediaColumns.DATA }, null, null, null)) {
            if (c != null && c.moveToFirst() && !c.isNull(0)) {
                return c.getString(0);
            }
        } catch (Exception ignored) {}
        return null;
    }

    @PluginMethod
    public void readMediaBase64(PluginCall call) {
        String uriStr = call.getString("uri");
        String fileName = call.getString("name", "");
        String mimeHint = call.getString("mimeType", "");
        if (uriStr == null || uriStr.isEmpty()) {
            call.reject("Thiếu URI tệp cần đọc.");
            return;
        }
        Uri uri = Uri.parse(uriStr);
        ContentResolver cr = getContext().getContentResolver();
        String detectedMime = cr.getType(uri);
        String effectiveMime = (detectedMime != null && !detectedMime.isEmpty()) ? detectedMime : mimeHint;
        String lowerName = fileName.toLowerCase();
        boolean isHeic = (effectiveMime != null && (effectiveMime.equalsIgnoreCase("image/heic") || effectiveMime.equalsIgnoreCase("image/heif")))
            || lowerName.endsWith(".heic") || lowerName.endsWith(".heif");

        if (isHeic) {
            try {
                Bitmap bitmap = null;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    ImageDecoder.Source source = ImageDecoder.createSource(cr, uri);
                    bitmap = ImageDecoder.decodeBitmap(source);
                } else {
                    try (InputStream in = cr.openInputStream(uri)) {
                        if (in != null) bitmap = BitmapFactory.decodeStream(in);
                    }
                }
                if (bitmap != null) {
                    ByteArrayOutputStream jpegOut = new ByteArrayOutputStream();
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 92, jpegOut);
                    bitmap.recycle();
                    String b64 = Base64.encodeToString(jpegOut.toByteArray(), Base64.NO_WRAP);
                    JSObject ret = new JSObject();
                    ret.put("data", b64);
                    ret.put("convertedMime", "image/jpeg");
                    ret.put("convertedExt", ".jpg");
                    call.resolve(ret);
                    return;
                }
            } catch (Exception ignored) {
                // Fall back to raw bytes if ImageDecoder fails
            }
        }

        try (InputStream in = cr.openInputStream(uri)) {
            if (in == null) {
                call.reject("Không thể mở luồng đọc dữ liệu từ URI.");
                return;
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[32768];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
            String b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
            JSObject ret = new JSObject();
            ret.put("data", b64);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Lỗi đọc tệp gốc: " + e.getMessage());
        }
    }

    @PluginMethod
    public void deleteMediaBatch(PluginCall call) {
        JSArray items = call.getArray("items");
        if (items == null || items.length() == 0) {
            JSObject ret = new JSObject();
            ret.put("deletedCount", 0);
            ret.put("failedCount", 0);
            ret.put("errorReason", "");
            ret.put("mode", "none");
            call.resolve(ret);
            return;
        }

        ContentResolver cr = getContext().getContentResolver();
        boolean hasAllFiles = Build.VERSION.SDK_INT < Build.VERSION_CODES.R || Environment.isExternalStorageManager();

        // Tier 1: Silent instant deletion when All Files Access is granted (or Android <= 10)
        if (hasAllFiles) {
            int deletedCount = 0;
            int failedCount = 0;
            StringBuilder errors = new StringBuilder();

            for (int i = 0; i < items.length(); i++) {
                try {
                    JSONObject item = items.getJSONObject(i);
                    String msUriStr = item.optString("mediaStoreUri", "");
                    String docUriStr = item.optString("uri", "");
                    String filePath = item.optString("filePath", "");
                    boolean deleted = false;

                    if (!msUriStr.isEmpty()) {
                        try {
                            int rows = cr.delete(Uri.parse(msUriStr), null, null);
                            if (rows > 0) deleted = true;
                        } catch (Exception ignored) {}
                    }

                    if (!filePath.isEmpty()) {
                        try {
                            File f = new File(filePath);
                            if (f.exists() && f.delete()) {
                                deleted = true;
                            }
                        } catch (Exception ignored) {}
                    }

                    if (!deleted && !docUriStr.isEmpty()) {
                        try {
                            if (DocumentsContract.deleteDocument(cr, Uri.parse(docUriStr))) {
                                deleted = true;
                            }
                        } catch (Exception ignored) {}
                    }

                    if (deleted) {
                        deletedCount++;
                    } else {
                        failedCount++;
                    }
                } catch (Exception e) {
                    failedCount++;
                    if (errors.length() > 0) errors.append("; ");
                    errors.append(e.getMessage());
                }
            }

            JSObject ret = new JSObject();
            ret.put("deletedCount", deletedCount);
            ret.put("failedCount", failedCount);
            ret.put("errorReason", errors.toString());
            ret.put("mode", "silent");
            call.resolve(ret);
            return;
        }

        // Tier 2: Android 11+ Scoped Storage fallback via MediaStore.createDeleteRequest
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            List<Uri> urisToDelete = new ArrayList<>();
            for (int i = 0; i < items.length(); i++) {
                try {
                    JSONObject item = items.getJSONObject(i);
                    String msUriStr = item.optString("mediaStoreUri", "");
                    if (!msUriStr.isEmpty()) {
                        urisToDelete.add(Uri.parse(msUriStr));
                    }
                } catch (Exception ignored) {}
            }

            if (urisToDelete.isEmpty()) {
                JSObject ret = new JSObject();
                ret.put("deletedCount", 0);
                ret.put("failedCount", items.length());
                ret.put("errorReason", "Không ánh xạ được MediaStore URI của tệp gốc.");
                ret.put("mode", "prompt");
                call.resolve(ret);
                return;
            }

            try {
                PendingIntent pi = MediaStore.createDeleteRequest(cr, urisToDelete);
                pendingDeleteCall = call;
                pendingDeleteTotalCount = urisToDelete.size();
                IntentSenderRequest req = new IntentSenderRequest.Builder(pi.getIntentSender()).build();
                deleteRequestLauncher.launch(req);
            } catch (Exception e) {
                pendingDeleteCall = null;
                pendingDeleteTotalCount = 0;
                JSObject ret = new JSObject();
                ret.put("deletedCount", 0);
                ret.put("failedCount", urisToDelete.size());
                ret.put("errorReason", "Không thể mở hộp thoại xóa của hệ thống: " + e.getMessage());
                ret.put("mode", "prompt");
                call.resolve(ret);
            }
        }
    }

    private File getHiddenOriginalsDir() {
        File dir = new File(getContext().getFilesDir(), "zero_hidden_originals");
        if (!dir.exists()) {
            dir.mkdirs();
        }
        File nomedia = new File(dir, ".nomedia");
        if (!nomedia.exists()) {
            try {
                nomedia.createNewFile();
            } catch (Exception ignored) {}
        }
        return dir;
    }

    @PluginMethod
    public void backupHiddenOriginal(PluginCall call) {
        String id = call.getString("id", "");
        String uriStr = call.getString("uri", "");
        String filePath = call.getString("filePath", "");
        String name = call.getString("name", "media");

        if (id.isEmpty()) {
            call.reject("Thiếu ID bản ghi.");
            return;
        }

        String safeName = name.replaceAll("[^a-zA-Z0-9._-]", "_");
        String hiddenFileName = id + "_" + safeName;
        File hiddenDir = getHiddenOriginalsDir();
        File destFile = new File(hiddenDir, hiddenFileName);

        try {
            InputStream in = null;
            if (!filePath.isEmpty()) {
                File src = new File(filePath);
                if (src.exists() && src.canRead()) {
                    in = new FileInputStream(src);
                }
            }
            if (in == null && !uriStr.isEmpty()) {
                in = getContext().getContentResolver().openInputStream(Uri.parse(uriStr));
            }
            if (in == null) {
                call.reject("Không thể đọc tệp gốc để sao lưu ẩn.");
                return;
            }

            try (InputStream input = in; OutputStream out = new FileOutputStream(destFile)) {
                byte[] buf = new byte[32768];
                int n;
                while ((n = input.read(buf)) != -1) {
                    out.write(buf, 0, n);
                }
            }

            JSObject ret = new JSObject();
            ret.put("hiddenFileName", hiddenFileName);
            ret.put("originalPath", filePath);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Lỗi sao lưu tệp ẩn: " + e.getMessage());
        }
    }

    @PluginMethod
    public void restoreOriginalToGallery(PluginCall call) {
        String hiddenFileName = call.getString("hiddenFileName", "");
        String originalPath = call.getString("originalPath", "");
        String name = call.getString("name", "restored_media");
        String mimeType = call.getString("mimeType", "image/jpeg");

        if (hiddenFileName.isEmpty()) {
            call.reject("Không có bản sao ẩn để khôi phục.");
            return;
        }

        File hiddenFile = new File(getHiddenOriginalsDir(), hiddenFileName);
        if (!hiddenFile.exists()) {
            call.reject("Tệp gốc ẩn không còn tồn tại.");
            return;
        }

        try {
            String restoredLocation = "";
            boolean restoredToFile = false;

            File targetFile = null;
            if (!originalPath.isEmpty()) {
                File orig = new File(originalPath);
                File parent = orig.getParentFile();
                if (parent != null && (parent.exists() || parent.mkdirs()) && parent.canWrite()) {
                    targetFile = orig;
                }
            }
            if (targetFile == null) {
                File fallbackDir = new File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES),
                    "Zero_Restored"
                );
                if (!fallbackDir.exists()) fallbackDir.mkdirs();
                if (fallbackDir.canWrite()) {
                    targetFile = new File(fallbackDir, name);
                }
            }

            if (targetFile != null) {
                try (InputStream in = new FileInputStream(hiddenFile); OutputStream out = new FileOutputStream(targetFile)) {
                    byte[] buf = new byte[32768];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                    }
                    restoredToFile = true;
                    restoredLocation = targetFile.getAbsolutePath();
                    MediaScannerConnection.scanFile(
                        getContext(),
                        new String[] { restoredLocation },
                        new String[] { mimeType },
                        null
                    );
                } catch (Exception ignored) {
                    restoredToFile = false;
                }
            }

            // Fallback via MediaStore insert for Android 10+ Scoped Storage when direct write isn't permitted
            if (!restoredToFile) {
                ContentResolver cr = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                values.put(MediaStore.MediaColumns.MIME_TYPE, mimeType);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Zero_Restored");

                Uri table = mimeType.startsWith("video/")
                    ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI
                    : (mimeType.startsWith("audio/") ? MediaStore.Audio.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
                Uri inserted = cr.insert(table, values);
                if (inserted == null) {
                    call.reject("Không thể ghi tệp khôi phục vào MediaStore.");
                    return;
                }
                try (InputStream in = new FileInputStream(hiddenFile); OutputStream out = cr.openOutputStream(inserted)) {
                    if (out == null) throw new Exception("Không thể mở luồng ghi MediaStore.");
                    byte[] buf = new byte[32768];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                    }
                }
                restoredLocation = Environment.DIRECTORY_PICTURES + "/Zero_Restored/" + name;
            }

            hiddenFile.delete();
            JSObject ret = new JSObject();
            ret.put("restored", true);
            ret.put("path", restoredLocation);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Lỗi khôi phục về Bộ sưu tập: " + e.getMessage());
        }
    }

    @PluginMethod
    public void purgeHiddenOriginal(PluginCall call) {
        String hiddenFileName = call.getString("hiddenFileName", "");
        if (!hiddenFileName.isEmpty()) {
            File hiddenFile = new File(getHiddenOriginalsDir(), hiddenFileName);
            if (hiddenFile.exists()) {
                hiddenFile.delete();
            }
        }
        JSObject ret = new JSObject();
        ret.put("purged", true);
        call.resolve(ret);
    }
}

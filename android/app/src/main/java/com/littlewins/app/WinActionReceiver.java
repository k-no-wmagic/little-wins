package com.littlewins.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

public class WinActionReceiver extends BroadcastReceiver {
    static final Object LOCK = new Object();

    @Override
    public void onReceive(Context context, Intent intent) {
        int id = intent.getIntExtra("LocalNotificationId", Integer.MIN_VALUE);
        String action = intent.getStringExtra("LocalNotificationUserAction");
        String source = intent.getStringExtra("LocalNotficationObject");
        if (id == Integer.MIN_VALUE || action == null) return;
        try {
            JSONObject notification = new JSONObject(source == null ? "{}" : source);
            JSONObject extra = notification.optJSONObject("extra");
            JSONObject item = new JSONObject();
            item.put("action", action);
            item.put("taskId", extra == null ? "" : extra.optString("taskId"));
            item.put("title", notification.optString("body", "Reminder task"));
            item.put("at", System.currentTimeMillis());
            synchronized (LOCK) {
                SharedPreferences prefs = context.getSharedPreferences("little_wins_inbox", Context.MODE_PRIVATE);
                JSONArray items = new JSONArray(prefs.getString("items", "[]"));
                items.put(item);
                prefs.edit().putString("items", items.toString()).commit();
            }
        } catch (Exception e) {
            android.util.Log.e("LittleWins", "Could not save reminder action", e);
            return;
        }
        ((NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(id);
        WinInboxPlugin.ping();
    }
}

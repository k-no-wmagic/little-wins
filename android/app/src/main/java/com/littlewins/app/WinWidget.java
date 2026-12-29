package com.littlewins.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class WinWidget extends AppWidgetProvider {
    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("little_wins_widget", Context.MODE_PRIVATE);
    }

    static void save(Context c, String tasks) {
        prefs(c).edit().putString("tasks", tasks).commit();
        draw(c, false);
    }

    private static PendingIntent button(Context c, String action) {
        Intent i = new Intent(c, WinWidget.class).setAction(action);
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void draw(Context c, boolean next) {
        RemoteViews views = new RemoteViews(c.getPackageName(), R.layout.win_widget);
        try {
            JSONArray tasks = new JSONArray(prefs(c).getString("tasks", "[]"));
            String current = prefs(c).getString("current", null);
            if ((next || current == null) && tasks.length() > 0) {
                current = tasks.getJSONObject(new java.util.Random().nextInt(tasks.length())).toString();
                prefs(c).edit().putString("current", current).commit();
            }
            if (current != null) {
                JSONObject task = new JSONObject(current);
                views.setTextViewText(R.id.widget_task, task.optString("emoji") + " " + task.optString("title"));
            }
        } catch (org.json.JSONException e) {
            android.util.Log.e("LittleWins", "Widget", e);
        }
        views.setOnClickPendingIntent(R.id.widget_win, button(c, "win"));
        views.setOnClickPendingIntent(R.id.widget_next, button(c, "next"));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, WinWidget.class), views);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager manager, int[] ids) {
        draw(c, false);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        super.onReceive(c, intent);
        String action = intent.getAction();
        if ("win".equals(action)) {
            try {
                String current = prefs(c).getString("current", null);
                if (current == null) return;
                JSONObject task = new JSONObject(current);
                JSONObject item = new JSONObject().put("action", "win").put("taskId", task.optString("id"))
                    .put("title", task.optString("title")).put("at", System.currentTimeMillis());
                synchronized (WinActionReceiver.LOCK) {
                    SharedPreferences inbox = c.getSharedPreferences("little_wins_inbox", Context.MODE_PRIVATE);
                    JSONArray items = new JSONArray(inbox.getString("items", "[]")).put(item);
                    inbox.edit().putString("items", items.toString()).commit();
                }
                WinInboxPlugin.ping();
                draw(c, true);
            } catch (org.json.JSONException e) {
                android.util.Log.e("LittleWins", "Widget", e);
            }
        } else if ("next".equals(action)) {
            draw(c, true);
        }
    }
}

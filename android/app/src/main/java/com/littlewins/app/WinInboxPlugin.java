package com.littlewins.app;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WinInbox")
public class WinInboxPlugin extends Plugin {
    private static WinInboxPlugin instance;

    @Override
    public void load() {
        instance = this;
    }

    static void ping() {
        if (instance != null) instance.notifyListeners("changed", new JSObject());
    }

    @PluginMethod
    public void drain(PluginCall call) {
        try {
            JSObject result = new JSObject();
            synchronized (WinActionReceiver.LOCK) {
                SharedPreferences prefs = getContext().getSharedPreferences("little_wins_inbox", Context.MODE_PRIVATE);
                result.put("items", new JSArray(prefs.getString("items", "[]")));
                prefs.edit().remove("items").commit();
            }
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Could not read reminder actions", e);
        }
    }

    @com.getcapacitor.PluginMethod
    public void setWidget(PluginCall call) {
        WinWidget.save(getContext(), call.getArray("tasks", new JSArray()).toString());
        call.resolve();
    }
}

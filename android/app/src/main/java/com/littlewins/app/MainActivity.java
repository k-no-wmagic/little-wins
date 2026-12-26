package com.littlewins.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WinInboxPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

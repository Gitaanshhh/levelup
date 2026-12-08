package app.daymark.tracker;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle state) {
        registerPlugin(HabitStore.class);
        super.onCreate(state);
    }
}

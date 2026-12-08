package app.daymark.tracker

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.graphics.Color
import androidx.core.view.WindowCompat
import android.content.Intent
import androidx.core.content.FileProvider
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File

@CapacitorPlugin(name = "HabitStore")
class HabitStore : Plugin() {
    @PluginMethod
    fun pinWidget(call: PluginCall) {
        activity.runOnUiThread {
            val manager = AppWidgetManager.getInstance(context)
            val widget = ComponentName(context, TodayReceiver::class.java)
            if (manager.isRequestPinAppWidgetSupported && manager.requestPinAppWidget(widget, null, null)) {
                call.resolve()
            } else {
                call.reject("Open your launcher's widget picker and search for tracker.")
            }
        }
    }

    @PluginMethod
    fun setBarTheme(call: PluginCall) {
        activity.runOnUiThread {
            val dark = call.getBoolean("dark", false) == true
            val color = if (dark) Color.rgb(41, 43, 37) else Color.WHITE
            val window = activity.window
            window.decorView.setBackgroundColor(color)
            window.statusBarColor = color
            window.navigationBarColor = color
            WindowCompat.getInsetsController(window, window.decorView).apply {
                isAppearanceLightStatusBars = !dark
                isAppearanceLightNavigationBars = !dark
            }
            call.resolve()
        }
    }

    @PluginMethod
    fun read(call: PluginCall) {
        try {
            val raw = SharedStore(context).use { it.read() }
            call.resolve(JSObject().put("json",raw))
        } catch (e: Exception) { call.reject("Could not read local data.",e) }
    }
    @PluginMethod
    fun replace(call: PluginCall) {
        try {
            SharedStore(context).use { store ->
                store.update { current ->
                    check(current == call.getString("expected")) { "Data changed elsewhere. Review the calendar and retry." }
                    requireNotNull(call.getString("json"))
                }
            }
            TodayReceiver.refresh(context)
            call.resolve()
        } catch (e: Exception) { call.reject(e.message,e) }
    }
    @PluginMethod
    fun exportBackup(call: PluginCall) {
        try {
            val directory = File(context.cacheDir, "exports").apply { mkdirs() }
            val file = File(directory, "tracker-backup.json")
            file.writeText(requireNotNull(call.getString("json")))
            val uri = FileProvider.getUriForFile(context,context.packageName+".fileprovider",file)
            val share = Intent(Intent.ACTION_SEND).setType("application/json")
                .putExtra(Intent.EXTRA_STREAM,uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            activity.startActivity(Intent.createChooser(share,"Export backup"))
            call.resolve()
        } catch (e: Exception) { call.reject("Could not export backup.",e) }
    }
}


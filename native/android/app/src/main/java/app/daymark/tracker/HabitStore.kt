package app.daymark.tracker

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


package app.daymark.tracker

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.ActionParameters
import androidx.glance.action.actionParametersOf
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.CheckBox
import androidx.glance.appwidget.lazy.LazyColumn
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.flowOn
import org.json.JSONObject
import java.time.LocalDate
import java.time.ZoneId

private val tokenKey = ActionParameters.Key<String>("expected")
private val updates = MutableStateFlow(0L)

class TodayWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        fun loadRows() = SharedStore(context).use { dueRows(JSONObject(it.read()), LocalDate.now()) }
        val initial = loadRows()
        val changes = updates.map { loadRows() }.flowOn(Dispatchers.IO)
        val ink = TextStyle(color=ColorProvider(Color(0xff25271f)))
        provideContent {
            val rows by changes.collectAsState(initial)
            Column(GlanceModifier.fillMaxSize().background(Color(0xfff8f7f3)).padding(12.dp)) {
                Text("tracker · Today",style=ink)
                if (rows.isEmpty()) Text("All caught up",style=ink)
                else LazyColumn {
                    for (frequency in listOf("daily", "weekly", "monthly")) {
                        val group = rows.filter { it.frequency == frequency }
                        if (group.isEmpty()) continue
                        item { Text(frequency.replaceFirstChar { it.uppercase() } + " tasks", style = ink) }
                        items(group.size) { index ->
                            val row = group[index]
                            CheckBox(checked = false, text = row.name, style = ink,
                                onCheckedChange = actionRunCallback<CheckAction>(actionParametersOf(tokenKey to row.token)))
                        }
                    }
                }
            }
        }
    }
}
class CheckAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        parameters[tokenKey]?.let { complete(context,it) }
        TodayReceiver.refresh(context)
    }
}
class TodayReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = TodayWidget()
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            "app.daymark.MIDNIGHT", Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_DATE_CHANGED, Intent.ACTION_TIME_CHANGED -> refresh(context)
            else -> super.onReceive(context,intent)
        }
    }
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        updates.value = System.nanoTime()
        super.onUpdate(context,manager,ids)
        val alarm = context.getSystemService(AlarmManager::class.java)
        val tick = Intent(context,TodayReceiver::class.java).setAction("app.daymark.MIDNIGHT")
        val pending = PendingIntent.getBroadcast(context,1,tick,PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val midnight = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        alarm.setAndAllowWhileIdle(AlarmManager.RTC,midnight,pending)
    }
    companion object {
        fun refresh(context: Context) {
            val component = ComponentName(context,TodayReceiver::class.java)
            val ids = AppWidgetManager.getInstance(context).getAppWidgetIds(component)
            if (ids.isNotEmpty()) context.sendBroadcast(Intent(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
                .setComponent(component).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS,ids))
        }
    }
}



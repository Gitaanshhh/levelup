package app.daymark.tracker

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.temporal.ChronoUnit

private const val EMPTY = """{"schemaVersion":1,"tasks":[],"completions":[],"settings":{"username":"","displayName":"","avatarInitials":"","theme":"system"}}"""

class SharedStore(context: Context) : SQLiteOpenHelper(context, "daymark.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE workspace (id INTEGER PRIMARY KEY, json TEXT NOT NULL)")
        db.execSQL("INSERT INTO workspace VALUES (1, ?)", arrayOf(EMPTY))
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    fun read(): String = readableDatabase.rawQuery("SELECT json FROM workspace WHERE id=1", null).use {
        check(it.moveToFirst())
        it.getString(0)
    }
    fun update(change: (String) -> String) {
        val db = writableDatabase
        db.beginTransaction()
        try {
            val current = read()
            val next = change(current)
            if (current != next) db.execSQL("UPDATE workspace SET json=? WHERE id=1", arrayOf(next))
            db.setTransactionSuccessful()
        } finally { db.endTransaction() }
    }
}

data class DueRow(val id: String, val name: String, val period: String, val token: String)
private fun JSONArray.rows() = (0 until length()).map { getJSONObject(it) }
fun dueRows(state: JSONObject, date: LocalDate): List<DueRow> {
    val checks = state.getJSONArray("completions").rows().groupBy { it.getString("taskId") }
    return state.getJSONArray("tasks").rows().mapNotNull { task ->
        if (!task.isNull("archivedAt")) return@mapNotNull null
        val id = task.getString("id")
        val entries = checks[id].orEmpty()
        val created = task.getString("createdDate")
        val pin = if (task.isNull("trackingStartOverride")) null else task.getString("trackingStartOverride")
        val start = LocalDate.parse(pin ?: minOf(created, entries.minOfOrNull { it.getString("date") } ?: created))
        if (date < start) return@mapNotNull null
        val frequency = task.getString("frequency")
        val mode = task.getString("periodMode")
        val key = when {
            frequency == "daily" -> date
            mode == "rolling" -> {
                val length = if (frequency == "weekly") 7L else 30L
                start.plusDays(ChronoUnit.DAYS.between(start, date) / length * length)
            }
            frequency == "weekly" -> date.minusDays(date.dayOfWeek.value - 1L)
            else -> date.withDayOfMonth(1)
        }.toString()
        if (entries.any { it.optString("countedPeriodStart") == key }) null
        else DueRow(id, task.getString("name"), key, listOf(id,frequency,mode,pin,start,key).joinToString("|"))
    }.sortedBy { it.name.lowercase() }
}

fun complete(context: Context, token: String) {
    SharedStore(context).use { store ->
        store.update { raw ->
            val state = JSONObject(raw)
            val date = LocalDate.now()
            val row = dueRows(state,date).find { it.token == token } ?: return@update raw
            state.getJSONArray("completions").put(JSONObject().apply {
                put("taskId",row.id)
                put("date",date.toString())
                put("recordedAt",Instant.now().toString())
                put("countedPeriodStart",row.period)
            })
            state.toString()
        }
    }
}


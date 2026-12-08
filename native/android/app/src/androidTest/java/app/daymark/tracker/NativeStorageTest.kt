package app.daymark.tracker

import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import java.time.LocalDate
import java.util.UUID
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit

@RunWith(AndroidJUnit4::class)
class NativeStorageTest {
    @Test fun rewardMatchesWebRule() {
        val task = JSONObject("""{"id":"task","createdDate":"2026-12-01","frequency":"weekly","periodMode":"rolling"}""")
        val history = listOf(
            JSONObject("""{"taskId":"task","date":"2026-12-02","countedPeriodStart":"2026-12-01"}"""),
            JSONObject("""{"taskId":"task","date":"2026-12-09","countedPeriodStart":"2026-12-08"}""")
        )
        val date = LocalDate.parse("2026-12-15")
        assertEquals(14, completionReward(task, history, date))
        val otherRewards = listOf(20, 15, 10).map { xp ->
            JSONObject().put("taskId", "other").put("rewardDate", date.toString()).put("xpAwarded", xp)
        }
        assertEquals(5, completionReward(task, history + otherRewards, date))
        assertEquals(0, completionReward(task.put("habitType", "bad"), history, date))
    }

    @Test fun appAndWidgetShareCompletions() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val name = "Widget test " + UUID.randomUUID()
        ActivityScenario.launch(MainActivity::class.java).use { activity ->
            fun js(script: String): String {
                val result = LinkedBlockingQueue<String>()
                activity.onActivity { it.bridge.webView.evaluateJavascript(script) { value -> result.offer(value) } }
                return result.poll(5, TimeUnit.SECONDS) ?: error("WebView timed out")
            }
            fun awaitPage(predicate: String) {
                repeat(100) {
                    if (js(predicate) == "true") return
                    Thread.sleep(100)
                }
                error("WebView did not reach the expected state: " + predicate)
            }
            try {
                awaitPage("!!document.querySelector('[data-act=add]')")
                js("document.querySelector('[data-act=add]').click()")
                js("document.querySelector('input[name=name]').value = " + JSONObject.quote(name) +
                    "; document.querySelector('dialog form').requestSubmit()")
                awaitPage("document.querySelector('main').innerText.includes(" + JSONObject.quote(name) + ")")
                val due = SharedStore(context).use { dueRows(JSONObject(it.read()),LocalDate.now()).single { row -> row.name == name } }
                val expectedXp = SharedStore(context).use { store ->
                    val snapshot = JSONObject(store.read())
                    val tasks = snapshot.getJSONArray("tasks")
                    val task = (0 until tasks.length()).map { tasks.getJSONObject(it) }
                        .single { it.getString("id") == due.id }
                    val entries = snapshot.getJSONArray("completions")
                    completionReward(task, (0 until entries.length()).map { entries.getJSONObject(it) }, LocalDate.now())
                }
                complete(context,due.token)
                complete(context,due.token)
                js("document.dispatchEvent(new Event('resume'))")
                awaitPage("!document.querySelector('main').innerText.includes(" + JSONObject.quote(name) + ")")
                val checks = SharedStore(context).use { JSONObject(it.read()).getJSONArray("completions") }
                val saved = (0 until checks.length()).map { checks.getJSONObject(it) }
                    .single { it.getString("taskId") == due.id }
                assertEquals(expectedXp, saved.optInt("xpAwarded"))
            } finally {
                SharedStore(context).use { store ->
                    store.update { raw ->
                        val state = JSONObject(raw)
                        val tasks = state.getJSONArray("tasks")
                        val ids = (0 until tasks.length()).map { tasks.getJSONObject(it) }
                            .filter { it.getString("name") == name }.map { it.getString("id") }
                        for ((key,idKey) in listOf("tasks" to "id","completions" to "taskId")) {
                            val old = state.getJSONArray(key)
                            val kept = JSONArray()
                            for (i in 0 until old.length()) {
                                val row = old.getJSONObject(i)
                                if (row.getString(idKey) !in ids) kept.put(row)
                            }
                            state.put(key,kept)
                        }
                        state.toString()
                    }
                }
            }
        }
    }
}


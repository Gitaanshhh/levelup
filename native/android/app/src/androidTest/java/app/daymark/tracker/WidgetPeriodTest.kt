package app.daymark.tracker

import androidx.test.ext.junit.runners.AndroidJUnit4
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import java.time.LocalDate

@RunWith(AndroidJUnit4::class)
class WidgetPeriodTest {
    @Test fun staleWidgetActionsCannotCrossTheirWindow() {
        val state = JSONObject("""{"tasks":[{"id":"a","name":"Practice","frequency":"weekly","periodMode":"rolling","createdDate":"2026-12-09"}],"completions":[]}""")
        val friday = LocalDate.parse("2026-12-11")
        val original = dueRows(state,friday).single()
        assertEquals("2026-12-09",original.period)
        assertEquals(original.token,dueRows(state,friday.plusDays(4)).single().token)
        assertNotEquals(original.token,dueRows(state,friday.plusDays(5)).single().token)
        state.getJSONArray("completions").put(JSONObject().apply {
            put("taskId","a")
            put("date",friday.toString())
            put("countedPeriodStart",original.period)
        })
        assertTrue(dueRows(state,friday.plusDays(4)).isEmpty())
        assertEquals(1,dueRows(state,friday.plusDays(5)).size)
    }
}


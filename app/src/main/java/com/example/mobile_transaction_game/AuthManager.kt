package com.example.mobile_transaction_game

import android.content.Context
import androidx.core.content.edit

object AuthManager {
    private const val PREF_NAME = "AuthPrefs"
    private const val KEY_IS_AUTHENTICATED = "isAuthenticated"
    private const val KEY_SESSION_ID = "sessionId"

    fun setAuthenticated(context: Context, isAuthenticated: Boolean, sessionId: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_IS_AUTHENTICATED, isAuthenticated)
            .putString(KEY_SESSION_ID, sessionId)
            .apply()
    }

    fun isAuthenticated(context: Context): Boolean {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getBoolean(KEY_IS_AUTHENTICATED, false)
    }

    fun getSessionId(context: Context): String {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getString(KEY_SESSION_ID, "") ?: ""
    }
}
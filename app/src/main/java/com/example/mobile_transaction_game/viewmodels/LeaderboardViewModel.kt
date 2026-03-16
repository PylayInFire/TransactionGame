package com.example.mobile_transaction_game.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.mobile_transaction_game.LeaderboardApi
import com.example.mobile_transaction_game.models.LeaderboardEntry
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

class LeaderboardViewModel : ViewModel() {
    private val _leaderboard = MutableStateFlow<List<LeaderboardEntry>>(emptyList())
    val leaderboard: StateFlow<List<LeaderboardEntry>> = _leaderboard.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val api: LeaderboardApi = Retrofit.Builder()
        .baseUrl("http://172.30.208.1:5001/")
        .addConverterFactory(GsonConverterFactory.create())
        .build()
        .create(LeaderboardApi::class.java)

    init {
        fetchLeaderboard()
    }

    fun fetchLeaderboard() {
        viewModelScope.launch {
            _isLoading.value = true
            _error.value = null
            try {
                _leaderboard.value = api.getLeaderboard()
            } catch (e: Exception) {
                _error.value = "Помилка отримання лідерборду: ${e.localizedMessage}"
            } finally {
                _isLoading.value = false
            }
        }
    }
}
package com.example.mobile_transaction_game

import com.example.mobile_transaction_game.models.LeaderboardEntry
import retrofit2.http.GET

interface LeaderboardApi {
    @GET("auth/leaderboard")
    suspend fun getLeaderboard(): List<LeaderboardEntry>
}
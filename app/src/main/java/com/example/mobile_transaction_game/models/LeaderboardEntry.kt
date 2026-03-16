package com.example.mobile_transaction_game.models

data class LeaderboardEntry(
    val id: Int,
    val User: User,
    val total_wins: Int
)
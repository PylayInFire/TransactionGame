package com.example.mobile_transaction_game

import com.example.mobile_transaction_game.models.LoginRequest
import com.example.mobile_transaction_game.models.LoginResponse
import com.example.mobile_transaction_game.models.RegisterRequest
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.POST

interface AuthApi {
    @POST("/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest)
}
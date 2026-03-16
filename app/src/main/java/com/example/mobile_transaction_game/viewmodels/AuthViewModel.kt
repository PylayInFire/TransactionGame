package com.example.mobile_transaction_game.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.mobile_transaction_game.AuthApi
import com.example.mobile_transaction_game.models.LoginRequest
import com.example.mobile_transaction_game.models.LoginResponse
import com.example.mobile_transaction_game.models.RegisterRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import okhttp3.JavaNetCookieJar
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.net.CookieManager
import java.net.CookiePolicy

class AuthViewModel : ViewModel() {
    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()
    val logging = HttpLoggingInterceptor().setLevel(HttpLoggingInterceptor.Level.BODY)

    private val client = OkHttpClient.Builder()
        .addInterceptor(logging)
        .cookieJar(JavaNetCookieJar(CookieManager().apply {
            setCookiePolicy(CookiePolicy.ACCEPT_ALL)
        }))
        .build()

    private val api: AuthApi = Retrofit.Builder()
        .baseUrl("http://172.30.208.1:5001/")
        .client(client)
        .addConverterFactory(GsonConverterFactory.create())
        .build()
        .create(AuthApi::class.java)

    fun login(username: String, password: String, onSuccess: (String?) -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            _error.value = null
            try {
                val response: Response<LoginResponse> = api.login(LoginRequest(username, password))
                if (response.isSuccessful && response.body()?.message == "Успішний вхід") {
                    val sessionId = response.headers()["Set-Cookie"]?.split(";")?.firstOrNull { it.startsWith("connect.sid=") }?.substringAfter("connect.sid=")
                    if (sessionId != null) {
                        onSuccess(sessionId)
                    } else {
                        _error.value = "Идентификатор сесії не знайдений"
                    }
                } else {
                    _error.value = "Неочікувана відповідь від сервера: ${response.code()}"
                }
            } catch (e: Exception) {
                _error.value = e.message ?: "Невідома помилка"
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun register(username: String, password: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            _error.value = null
            try {
                api.register(RegisterRequest(username, password))
                onSuccess()
            } catch (e: Exception) {
                _error.value = "Помилка при реєстрації. Будь ласка, спробуйте пізніше"
            } finally {
                _isLoading.value = false
            }
        }
    }
}
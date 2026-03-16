package com.example.mobile_transaction_game.viewmodels

import android.content.Context
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.mobile_transaction_game.AuthManager
import com.example.mobile_transaction_game.models.Opponent
import com.example.mobile_transaction_game.models.Question
import com.example.mobile_transaction_game.models.Score
import io.socket.client.IO
import io.socket.client.Socket
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.net.URISyntaxException

class GameViewModel(private val context: Context) : ViewModel() {
    private val TAG = "GameViewModel"
    private var isConnected = false

    private val _gameState = MutableStateFlow("connecting")
    val gameState: StateFlow<String> = _gameState.asStateFlow()

    private val _question = MutableStateFlow<Question?>(null)
    val question: StateFlow<Question?> = _question.asStateFlow()

    private val _opponent = MutableStateFlow<Opponent?>(null)
    val opponent: StateFlow<Opponent?> = _opponent.asStateFlow()

    private val _score = MutableStateFlow(Score(0, 0))
    val score: StateFlow<Score> = _score.asStateFlow()

    private val _finalScore = MutableStateFlow<Score?>(null)
    val finalScore: StateFlow<Score?> = _finalScore.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private var sessionId: String? = null
    private var userId: String? = null
    private lateinit var socket: Socket

    init {
        connectToServer()
    }

    private fun connectToServer() {
        if (!AuthManager.isAuthenticated(context)) {
            _error.value = "Користувач не авторизований"
            _gameState.value = "error"
            return
        }

        if (isConnected) {
            Log.d(TAG, "Ви вже приєдналися.")
            return
        }

        try {
            val options = IO.Options().apply {
                forceNew = false
                reconnection = false
                timeout = 20000
                transports = arrayOf("websocket")
                extraHeaders = mapOf("Cookie" to listOf("connect.sid=${AuthManager.getSessionId(context)}"))
            }

            Log.d(TAG, "Connecting with session ID: ${AuthManager.getSessionId(context)}")

            socket = IO.socket("http://172.30.208.1:5001", options)

            setupSocketListeners()

            socket.connect()
        } catch (e: URISyntaxException) {
            Log.e(TAG, "Error creating socket", e)
            _error.value = "Помилка при створенні з'єднання: ${e.localizedMessage}"
            _gameState.value = "error"
        }
    }

    private fun setupSocketListeners() {
        socket.on(Socket.EVENT_CONNECT) {
            Log.d(TAG, "Connected to server")
            _gameState.value = "connected"
            socket.emit("join-game")
        }

        socket.on(Socket.EVENT_CONNECT_ERROR) { args ->
            val errorMessage = when {
                args.isNotEmpty() && args[0] is Exception -> (args[0] as Exception).message
                args.isNotEmpty() -> args[0].toString()
                else -> "Unknown error"
            }
            isConnected = false
            Log.e(TAG, "Connection error: $errorMessage")
            _error.value = "Не вдалося підключитися до сервера: $errorMessage"
            _gameState.value = "error"
        }

        socket.on(Socket.EVENT_DISCONNECT) {
            Log.d(TAG, "Disconnected from server")
            isConnected = false
            if (_gameState.value != "finished") {
                _error.value = "З'єднання втрачено"
                _gameState.value = "error"
            }
        }

        socket.on("waiting_for_opponent") {
            Log.d(TAG, "Waiting for opponent")
            _gameState.value = "waiting"
        }

        socket.on("game-started") { args ->
            if (args.isNotEmpty() && args[0] is JSONObject) {
                val data = args[0] as JSONObject
                Log.d(TAG, "Game started: $data")
                _gameState.value = "playing"
                _question.value = data.getJSONObject("question").toQuestion()
                _opponent.value = data.getJSONObject("opponent").toOpponent()
                sessionId = data.getString("sessionId")
                userId = data.getJSONObject("currentPlayer").getString("id")
                _score.value = Score(0, 0)
            }
        }

        socket.on("next-question") { args ->
            if (args.isNotEmpty() && args[0] is JSONObject) {
                Log.d(TAG, "Received next question")
                _question.value = (args[0] as JSONObject).toQuestion()
            }
        }

        socket.on("score-updated") { args ->
            if (args.isNotEmpty() && args[0] is JSONObject) {
                val data = args[0] as JSONObject
                val updatedUserId = data.getString("userId")
                val newScore = data.getInt("newScore")
                _score.value = if (updatedUserId == userId) {
                    _score.value.copy(user = newScore)
                } else {
                    _score.value.copy(opponent = newScore)
                }
            }
        }

        socket.on("game-ended") {
            Log.d(TAG, "Game ended")
            _gameState.value = "finished"
            _finalScore.value = _score.value
        }

        socket.on("error") { args ->
            if (args.isNotEmpty() && args[0] is JSONObject) {
                val errorMessage = (args[0] as JSONObject).getString("message")
                Log.e(TAG, "Server error: $errorMessage")
                _error.value = "Помилка сервера: $errorMessage"
                _gameState.value = "error"
            }
        }
    }

    fun handleAnswer(answer: String) {
        if (_gameState.value == "playing" && sessionId != null) {
            Log.d(TAG, "Sending answer: $answer")
            socket.emit("answer", JSONObject().apply {
                put("sessionId", sessionId)
                put("answer", answer)
            })
        } else {
            Log.w(TAG, "Cannot send answer. Game state: ${_gameState.value}, SessionId: $sessionId")
        }
    }

    override fun onCleared() {
        super.onCleared()
        Log.d(TAG, "ViewModel cleared, disconnecting socket")
        socket.disconnect()
    }
}

fun JSONObject.toQuestion(): Question {
    return Question(
        description = getString("description"),
        transaction_name = getString("transaction_name")
    )
}

fun JSONObject.toOpponent(): Opponent {
    return Opponent(username = getString("username"))
}
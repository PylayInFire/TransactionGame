package com.example.mobile_transaction_game.screens

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.mobile_transaction_game.viewmodels.GameViewModel
import com.example.mobile_transaction_game.viewmodels.GameViewModelFactory

@Composable
fun GameScreen(context: Context) {
    val viewModel: GameViewModel = viewModel(
        factory = GameViewModelFactory(context)
    )
    val gameState by viewModel.gameState.collectAsState()
    val question by viewModel.question.collectAsState()
    val opponent by viewModel.opponent.collectAsState()
    val score by viewModel.score.collectAsState()
    val finalScore by viewModel.finalScore.collectAsState()
    val error by viewModel.error.collectAsState()

    when (gameState) {
        "connecting", "connected", "waiting" -> {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator()
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = if (gameState == "connecting") "Підключення до сервера..."
                        else "Очікування суперника...",
                        style = MaterialTheme.typography.headlineSmall
                    )
                }
            }
        }
        "playing" -> {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Гра в процесі", style = MaterialTheme.typography.headlineMedium)
                Spacer(modifier = Modifier.height(16.dp))
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text("Суперник: ${opponent?.username ?: "Очікування..."}",
                            style = MaterialTheme.typography.titleMedium)
                        Text("Рахунок: Ви ${score.user} - ${score.opponent} Суперник",
                            style = MaterialTheme.typography.titleMedium)
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
                question?.let { q ->
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(q.description, style = MaterialTheme.typography.headlineSmall)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("Транзакція: ${q.transaction_name}",
                                style = MaterialTheme.typography.titleMedium)
                            Spacer(modifier = Modifier.height(16.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceEvenly
                            ) {
                                Button(onClick = { viewModel.handleAnswer("Дебет") }) {
                                    Text("Дебет")
                                }
                                Button(onClick = { viewModel.handleAnswer("Кредит") }) {
                                    Text("Кредит")
                                }
                            }
                        }
                    }
                }
            }
        }
        "finished" -> {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Гру закінчено!", style = MaterialTheme.typography.headlineMedium)
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        "Кінцевий рахунок: Ви ${finalScore?.user} - ${finalScore?.opponent} Суперник",
                        style = MaterialTheme.typography.titleLarge
                    )
                }
            }
        }
        "error" -> {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Помилка", style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.error)
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(error ?: "Невідома помилка", style = MaterialTheme.typography.bodyLarge)
                }
            }
        }
    }
}
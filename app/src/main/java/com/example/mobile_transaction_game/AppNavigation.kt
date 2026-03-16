package com.example.mobile_transaction_game

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.mobile_transaction_game.screens.GameScreen
import com.example.mobile_transaction_game.screens.HomeScreen
import com.example.mobile_transaction_game.screens.LeaderboardScreen
import com.example.mobile_transaction_game.screens.LoginScreen
import com.example.mobile_transaction_game.screens.RegisterScreen
import com.example.mobile_transaction_game.viewmodels.GameViewModel

@Composable
fun AppNavigation() {
    val navController = rememberNavController()
    val context = LocalContext.current

    NavHost(navController = navController, startDestination = "home") {
        composable("home") { HomeScreen(navController) }
        composable("login") { LoginScreen(navController) }
        composable("register") { RegisterScreen(navController) }
        composable("game") {
            if (AuthManager.isAuthenticated(context)) {
                GameScreen(context)
            } else {
                navController.navigate("login") {
                    popUpTo("home") { inclusive = true }
                }
            }
        }
        composable("leaderboard") { LeaderboardScreen() }
    }
}
import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { Typography, Button, Box, Card, CardContent, CircularProgress } from '@mui/material';

function Game() {
    const [socket, setSocket] = useState(null);
    const [gameState, setGameState] = useState('connecting');
    const [question, setQuestion] = useState(null);
    const [opponent, setOpponent] = useState(null);
    const [score, setScore] = useState({ user: 0, opponent: 0 });
    const [finalScore, setFinalScore] = useState(null);
    const [error, setError] = useState(null);
    const [sessionId, setSessionId] = useState(null);
    const userIdRef = useRef(null);
    const scoreRef = useRef(score);

    useEffect(() => {
        const newSocket = io('http://localhost:5001', {
            withCredentials: true,
        });

        newSocket.on('connect', () => {
            setGameState('connected');
            newSocket.emit('join-game');
        });

        newSocket.on('connect_error', (err) => {
            setError('Не вдалося підключитися до сервера');
            setGameState('error');
        });

        newSocket.on('waiting_for_opponent', () => {
            setGameState('waiting');
        });

        newSocket.on('game-started', (data) => {
            setGameState('playing');
            setQuestion(data.question);
            setOpponent(data.opponent);
            setSessionId(data.sessionId);
            userIdRef.current = data.currentPlayer.id;
            setScore({ user: 0, opponent: 0 });
        });

        newSocket.on('next-question', (data) => {
            setQuestion(data);
        });

        newSocket.on('score-updated', (data) => {
            setScore(prevScore => {
                const isCurrentUser = data.userId === userIdRef.current;
                const newScore = {
                    user: isCurrentUser ? data.newScore : prevScore.user,
                    opponent: !isCurrentUser ? data.newScore : prevScore.opponent
                };
                scoreRef.current = newScore;
                return newScore;
            });
        });

        newSocket.on('game-ended', (data) => {
            setGameState('finished');
            setFinalScore(scoreRef.current);
        });

        newSocket.on('error', (errorData) => {
            setError(`Помилка сервера: ${errorData.message}`);
            setGameState('error');
        });

        setSocket(newSocket);

        return () => newSocket.close();
    }, []);

    const handleAnswer = (answer) => {
        if (socket && gameState === 'playing' && sessionId) {
            socket.emit('answer', { sessionId, answer });
        }
    };

    if (gameState === 'connecting') {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>Підключення до сервера...</Typography>
            </Box>
        );
    }

    if (gameState === 'connected' || gameState === 'waiting') {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>Очікування суперника...</Typography>
            </Box>
        );
    }

    if (gameState === 'playing') {
        return (
            <Box sx={{ mt: 4 }}>
                <Typography variant="h4" gutterBottom>Гра в процесі</Typography>
                <Card sx={{ mb: 2 }}>
                    <CardContent>
                        <Typography variant="h6">Суперник: {opponent ? opponent.username : 'Очікування...'}</Typography>
                        <Typography variant="h6">Рахунок: Ви {score.user} - {score.opponent} Суперник</Typography>
                    </CardContent>
                </Card>
                {question && (
                    <Card>
                        <CardContent>
                            <Typography variant="h5" gutterBottom>{question.description}</Typography>
                            <Typography variant="subtitle1" gutterBottom>Транзакція: {question.transaction_name}</Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
                                <Button variant="contained" color="primary" onClick={() => handleAnswer('Дебет')}>Дебет</Button>
                                <Button variant="contained" color="secondary" onClick={() => handleAnswer('Кредит')}>Кредит</Button>
                            </Box>
                        </CardContent>
                    </Card>
                )}
            </Box>
        );
    }

    if (gameState === 'finished') {
        return (
            <Box sx={{ mt: 4 }}>
                <Typography variant="h4" gutterBottom>Гру закінчено!</Typography>
                <Typography variant="h5">Кінцевий рахунок: Ви {finalScore.user} - {finalScore.opponent} Суперник</Typography>
            </Box>
        );
    }

    if (gameState === 'error') {
        return (
            <Box sx={{ mt: 4 }}>
                <Typography variant="h4" color="error" gutterBottom>Помилка</Typography>
                <Typography>{error}</Typography>
            </Box>
        );
    }

    return null;
}

export default Game;

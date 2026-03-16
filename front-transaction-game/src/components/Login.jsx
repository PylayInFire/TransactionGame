import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Typography, Box, Card, CardContent, Alert } from '@mui/material';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
        } catch (e) {
            console.error('localStorage не працює:', e);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await axios.post('http://localhost:5001/auth/login', 
                { username, password },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    withCredentials: true
                }
            );

            if (response.data && response.data.message === "Успішний вхід") {
                try {
                    localStorage.setItem('isAuthenticated', 'true');
                } catch (storageError) {
                    console.error('Помилка при встановленні localStorage:', storageError);
                }
                navigate('/game');
            } else {
                setError('Неочікувана відповідь від сервера');
            }
        } catch (err) {
            if (err.response) {
                setError(err.response.data.error || 'Помилка під час входу');
            } else if (err.request) {
                setError('Відсутня відповідь від сервера');
            } else {
                setError('Помилка при запиті');
            }
        }
    };

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Вхід
            </Typography>
            <Card>
                <CardContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Ім'я користувача"
                            variant="outlined"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            fullWidth
                        />
                        <TextField
                            label="Пароль"
                            type="password"
                            variant="outlined"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            fullWidth
                        />
                        <Button type="submit" variant="contained" color="primary">
                            Увійти
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

export default Login;

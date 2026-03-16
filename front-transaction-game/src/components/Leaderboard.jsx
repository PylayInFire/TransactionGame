import { useState, useEffect } from 'react';
import axios from 'axios';
import { Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';

function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await axios.get('http://localhost:5001/auth/leaderboard');
                setLeaderboard(response.data);
            } catch (error) {
                console.error('Помилка отримання лідеборду:', error);
            }
        };
    
        fetchLeaderboard();
    }, []);

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h4" gutterBottom>Таблиця лідерів</Typography>
            <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="leaderboard table">
                    <TableHead>
                        <TableRow>
                            <TableCell>Місце</TableCell>
                            <TableCell>Ім'я користувача</TableCell>
                            <TableCell align="right">Загальна кількість перемог</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {leaderboard.map((user, index) => (
                            <TableRow key={user.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                <TableCell component="th" scope="row">
                                    {index + 1}
                                </TableCell>
                                <TableCell>{user.User.username}</TableCell>
                                <TableCell align="right">{user.total_wins}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default Leaderboard;
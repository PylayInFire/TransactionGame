import { Link as RouterLink } from 'react-router-dom';
import { Typography, Button, Box, Card, CardContent } from '@mui/material';
import React from 'react';

function Home() {
    const LinkBehavior = React.forwardRef((props, ref) => (
        <RouterLink ref={ref} {...props} />
    ));

    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom>
                Ласкаво просимо до гри "Бухгалтерія"
            </Typography>
            <Card>
                <CardContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Button component={LinkBehavior} to="/login" variant="contained" color="primary">
                            Увійти
                        </Button>
                        <Button component={LinkBehavior} to="/register" variant="outlined" color="primary">
                            Зареєструватися
                        </Button>
                        <Button component={LinkBehavior} to="/game" variant="contained" color="secondary">
                            Грати
                        </Button>
                        <Button component={LinkBehavior} to="/leaderboard" variant="outlined" color="secondary">
                            Таблиця лідерів
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

export default Home;

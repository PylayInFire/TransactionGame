import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Home from './components/Home';
import PrivateRoute from "./components/PrivateRoute";
import Game from "./components/Game";
import Leaderboard from "./components/Leaderboard";
import Register from "./components/Register";
import Login from "./components/Login";

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Container maxWidth="md">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/game" element={<PrivateRoute><Game /></PrivateRoute>} />
              <Route path="/leaderboard" element={<Leaderboard />} />
            </Routes>
          </Container>
        </Router>
      </ThemeProvider>
  );
}

export default App;
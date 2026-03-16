const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const session = require('express-session');
const authRoutes = require('./routes/auth');
const gameLogic = require('./game');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

const sessionMiddleware = session({
  secret: 'my_session_secret',
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
});

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(sessionMiddleware);
app.use(express.json());

app.use('/auth', authRoutes);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

io.use((socket, next) => {
  if (socket.request.session && socket.request.session.userId) {
    socket.userId = socket.request.session.userId;
    next();
  } else {
    next(new Error('Помилка авторизації'));
  }
});

gameLogic(io);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Сервер працює на порті ${PORT}`));

module.exports = { app, server, io };
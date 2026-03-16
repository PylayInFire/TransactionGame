const { Session, Question, User, Leaderboard } = require('./models');
const { Op } = require('sequelize');
const sequelize = require('sequelize');

module.exports = function (io) {
    const userSockets = new Map();

    io.on('connection', (socket) => {

        socket.on('join-game', async () => {
            try {
                const userId = socket.userId;

                if (!userId) {
                    socket.emit('error', { message: 'Ви повинні увійти, щоб приєднатися до гри' });
                    return;
                }

                userSockets.set(userId, socket.id);

                let session = await Session.findOne({
                    where: {
                        user2_id: null,
                        status: 'waiting'
                    }
                });


                if (!session) {
                    const questions = await Question.findAll({
                        order: sequelize.fn('RANDOM'),
                        limit: 10
                    });

                    if (questions.length === 0) {
                        socket.emit('error', { message: 'Запитання відсутні' });
                        return;
                    }

                    session = await Session.create({
                        user1_id: userId,
                        current_question_id: questions[0].id,
                        status: 'waiting',
                        questions: questions
                    });

                    socket.join(`session-${session.id}`);
                    socket.emit('waiting_for_opponent');
                } else {
                    session.user2_id = userId;
                    session.status = 'playing';
                    await session.save();

                    socket.join(`session-${session.id}`);

                    const player1 = await User.findByPk(session.user1_id);
                    const player2 = await User.findByPk(session.user2_id);
                    const currentQuestion = await Question.findByPk(session.current_question_id);

                    const player1Info = {
                        id: player1.id,
                        username: player1.username
                    };
                    const player2Info = {
                        id: player2.id,
                        username: player2.username
                    };

                    const player1SocketId = userSockets.get(player1.id);
                    const player2SocketId = userSockets.get(player2.id);

                    if (player1SocketId) {
                        io.to(player1SocketId).emit('game-started', {
                            sessionId: session.id,
                            question: currentQuestion ? {
                                id: currentQuestion.id,
                                description: currentQuestion.description,
                                transaction_name: currentQuestion.transaction_name
                            } : null,
                            currentPlayer: player1Info,
                            opponent: player2Info
                        });
                    }

                    if (player2SocketId) {
                        io.to(player2SocketId).emit('game-started', {
                            sessionId: session.id,
                            question: currentQuestion ? {
                                id: currentQuestion.id,
                                description: currentQuestion.description,
                                transaction_name: currentQuestion.transaction_name
                            } : null,
                            currentPlayer: player2Info,
                            opponent: player1Info
                        });
                    }

                }


            } catch (err) {
                console.error('Помилка приєднання до гри:', err);
                console.error('Помилка стеку:', err.stack);
                socket.emit('error', {
                    message: 'Виникла помилка при приєднанні до гри',
                    details: err.message
                });
            }
        });

        socket.on('answer', async ({ sessionId, answer }) => {
            try {
                const session = await Session.findByPk(sessionId, {
                    include: [{ model: Question, as: 'current_question' }],
                });

                if (!session || session.status !== 'playing') {
                    socket.emit('error', { message: 'Недійсна сесія' });
                    return;
                }

                const isCorrect = answer === session.current_question.correct_answer;
                const userId = socket.userId;
                const scoreField = session.user1_id === userId ? 'user1_score' : 'user2_score';


                if (isCorrect) {
                    session[scoreField] += 1;
                    await session.save();
                    socket.emit('correct-answer');

                    io.to(`session-${sessionId}`).emit('score-updated', {
                        userId: userId,
                        newScore: session[scoreField]
                    });

                } else {
                    socket.emit('wrong-answer');
                }

                const questions = session.questions;
                const currentIndex = questions.findIndex(q => q.id === session.current_question_id);
                if (currentIndex < questions.length - 1) {
                    session.current_question_id = questions[currentIndex + 1].id;
                    await session.save();
                    const nextQuestion = await Question.findByPk(session.current_question_id);
                    io.to(`session-${sessionId}`).emit('next-question', {
                        id: nextQuestion.id,
                        description: nextQuestion.description,
                        transaction_name: nextQuestion.transaction_name
                    });
                } else {
                    await endGame(session);
                }
            } catch (err) {
                console.error('Помилка обробки відповіді:', err);
                console.error('Помилка стеку:', err.stack);
                socket.emit('error', { message: 'Виникла помилка під час обробки вашої відповіді' });
            }
        });

        socket.on('disconnect', async () => {
            for (const [userId, socketId] of userSockets.entries()) {
                if (socketId === socket.id) {
                    userSockets.delete(userId);
                    break;
                }
            }

            const session = await Session.findOne({
                where: {
                    status: 'playing',
                    [Op.or]: [
                        { user1_id: socket.userId },
                        { user2_id: socket.userId }
                    ]
                }
            });

            if (session) {
                const opponentId = session.user1_id === socket.userId ? session.user2_id : session.user1_id;
                await endGame(session, opponentId);
            } else {
                console.log(`Активна сесія для відключеного користувача не знайдена. ID користувача: ${socket.userId}`);
            }
        });
    });

    async function endGame(session, winnerId = null) {
        session.status = 'finished';
        if (!winnerId) {
            winnerId = session.user1_score > session.user2_score ? session.user1_id : session.user2_id;
        }
        session.winner_id = winnerId;
        await session.save();

        const leaderboard = await Leaderboard.findOne({ where: { user_id: winnerId } });
        if (leaderboard) {
            leaderboard.total_wins += 1;
            await leaderboard.save();
        } else {
            console.error(`Таблиця лідерів не знайдена для ID користувача: ${winnerId}`);
        }

        io.to(`session-${session.id}`).emit('game-ended', {
            winnerId,
            user1Score: session.user1_score,
            user2Score: session.user2_score
        });
        console.log(`Подія про закінчення гри надіслана. ID сесії: ${session.id}`);
    }
};

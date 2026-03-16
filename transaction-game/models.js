const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const env = process.env.NODE_ENV || 'development';
const config = require(path.join(__dirname, 'config', 'config.json'))[env];

const sequelize = new Sequelize(config.dialect, null, null, {
    storage: config.storage,
    dialect: config.dialect
});

const User = sequelize.define('User', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
});

const Question = sequelize.define('Question', {
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    transaction_name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    correct_answer: {
        type: DataTypes.ENUM('Debit', 'Credit'),
        allowNull: false,
    },
});

const Session = sequelize.define('Session', {
    user1_score: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    user2_score: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    status: {
        type: DataTypes.ENUM('waiting', 'playing', 'finished'),
        defaultValue: 'waiting',
    },
    winner_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    questions: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
            const value = this.getDataValue('questions');
            return value ? JSON.parse(value) : null;
        },
        set(value) {
            this.setDataValue('questions', JSON.stringify(value));
        }
    }
});

const Leaderboard = sequelize.define('Leaderboard', {
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
    },
    total_wins: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
});

User.hasMany(Session, { foreignKey: 'user1_id', as: 'user1Sessions' });
User.hasMany(Session, { foreignKey: 'user2_id', as: 'user2Sessions' });
Session.belongsTo(User, { foreignKey: 'user1_id', as: 'user1' });
Session.belongsTo(User, { foreignKey: 'user2_id', as: 'user2' });
Session.belongsTo(User, { foreignKey: 'winner_id', as: 'winner' });
Session.belongsTo(Question, { foreignKey: 'current_question_id', as: 'current_question' });
User.hasOne(Leaderboard, { foreignKey: 'user_id' });
Leaderboard.belongsTo(User, { foreignKey: 'user_id' });

sequelize.sync({ force: true }).then(async () => {
    console.log('Database and tables created!');
    
    const questions = [
        { description: 'Яка бухгалтерська проводка для оплати оренди?', transaction_name: 'Оплата оренди', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання готівки від клієнта?', transaction_name: 'Отримання готівки', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для покупки товарів у кредит?', transaction_name: 'Покупка товарів', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для випуску акцій?', transaction_name: 'Випуск акцій', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для виплати дивідендів?', transaction_name: 'Виплата дивідендів', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для нарахування амортизації?', transaction_name: 'Амортизація', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання позики в банку?', transaction_name: 'Банківська позика', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для сплати відсотків за позикою?', transaction_name: 'Сплата відсотків', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для продажу товарів у кредит?', transaction_name: 'Продаж у кредит', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для списання безнадійних боргів?', transaction_name: 'Списання боргів', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для покупки обладнання?', transaction_name: 'Покупка обладнання', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для оплати комунальних послуг?', transaction_name: 'Оплата комунальних послуг', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для нарахування заробітної плати?', transaction_name: 'Нарахування зарплати', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання гранту?', transaction_name: 'Отримання гранту', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для нарахування витрат?', transaction_name: 'Нарахування витрат', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для обліку передоплачених витрат?', transaction_name: 'Передоплачені витрати', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання відшкодування?', transaction_name: 'Отримання відшкодування', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для передоплати?', transaction_name: 'Передоплата', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для оплати реклами?', transaction_name: 'Оплата реклами', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання відсоткового доходу?', transaction_name: 'Відсотковий дохід', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для покупки сировини?', transaction_name: 'Покупка сировини', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для надання послуг у кредит?', transaction_name: 'Дохід від послуг', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для оплати ремонту та обслуговування?', transaction_name: 'Ремонт та обслуговування', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання повернення позики?', transaction_name: 'Повернення позики', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для інвестування в іншу компанію?', transaction_name: 'Інвестиція', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для обліку витрат?', transaction_name: 'Облік витрат', correct_answer: 'Дебет' },
        { description: 'Яка бухгалтерська проводка для отримання дивідендів?', transaction_name: 'Отримання дивідендів', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для продажу активу?', transaction_name: 'Продаж активу', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для повернення товарів постачальнику?', transaction_name: 'Повернення товарів', correct_answer: 'Кредит' },
        { description: 'Яка бухгалтерська проводка для обліку податку на прибуток?', transaction_name: 'Податок на прибуток', correct_answer: 'Дебет' }
    ];

    await Question.bulkCreate(questions);
});

module.exports = { User, Question, Session, Leaderboard, sequelize };
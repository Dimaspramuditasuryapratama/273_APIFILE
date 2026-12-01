const db = require('../models');

async function connectDatabase() {
    try {
        await db.sequelize.authenticate();

        console.log('Database connected successfully.');

        await db.sequelize.sync({ alter: true });

        console.log('Database synchronized successfully.');

    } catch (error) {
        console.error('Database connection failed:', error.message);
        throw error;
    }
}

module.exports = {
    ...db,
    connectDatabase
};
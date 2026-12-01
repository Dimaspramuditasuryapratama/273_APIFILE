require('dotenv').config();

const express = require('express');

const path = require('path');

const { connectDatabase } = require('./config/db');

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// Static folder uploads
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

// Routes
app.use('/api', require('./routes/api'));

// Homepage
app.get('/', (req, res) => {

    res.json({
        message: 'REST API Manajemen Komik Praktikum 9 aktif.'
    });

});

// Error Handler
app.use((err, req, res, next) => {

    if (err instanceof require('multer').MulterError) {
        return res.status(400).json({
            message: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }

    next();

});

// Start Server
async function startServer() {

    try {

        await connectDatabase();

        app.listen(PORT, () => {

            console.log(
                `Server running at http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error(
            'Server gagal dijalankan karena database bermasalah.'
        );

        process.exit(1);

    }

}

startServer();
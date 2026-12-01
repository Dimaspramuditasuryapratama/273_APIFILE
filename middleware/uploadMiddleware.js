const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {

        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;

        cb(null, uniqueName);

    }

});

const allowedTypes = /jpeg|jpg|png/;

const fileFilter = (req, file, cb) => {

    const extensionValid = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );

    const mimeValid = [
        'image/jpeg',
        'image/png'
    ].includes(file.mimetype);

    if (extensionValid && mimeValid) {
        return cb(null, true);
    } else {
        return cb(
            new Error('Hanya file JPG, JPEG, dan PNG yang diperbolehkan.')
        );
    }

};

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 2 * 1024 * 1024
    }

});

module.exports = upload;
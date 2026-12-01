const db = require('../models');

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

const includeRelasi = [
    {
        model: Penulis,
        as: 'penulis',
        attributes: ['id', 'nama', 'email']
    },
    {
        model: Genre,
        as: 'genre',
        through: {
            attributes: []
        }
    }
];

// GET ALL KOMIK
async function getAll(req, res) {
    try {
        const komik = await Komik.findAll({
            include: includeRelasi,
            order: [['id', 'ASC']]
        });

        return res.status(200).json(komik);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

// CREATE KOMIK
async function create(req, res) {
    try {
        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id,
            genre_ids
        } = req.body;

        if (!judul || !sinopsis || !tahun_terbit || !penulis_id) {
            return res.status(400).json({
                message: 'Judul, sinopsis, tahun terbit, dan penulis_id wajib diisi.'
            });
        }

        const penulis = await Penulis.findByPk(penulis_id);

        if (!penulis) {
            return res.status(404).json({
                message: 'Penulis tidak ditemukan.'
            });
        }

        let genres = [];

        if (
            genre_ids !== undefined &&
            genre_ids !== null &&
            genre_ids !== ''
        ) {
            let ids = genre_ids;

            if (typeof ids === 'string') {
                try {
                    ids = JSON.parse(ids);
                } catch {
                    ids = [ids];
                }
            }

            if (!Array.isArray(ids)) {
                ids = [ids];
            }

            genres = await Genre.findAll({
                where: {
                    id: ids
                }
            });

            if (genres.length !== ids.length) {
                return res.status(400).json({
                    message: 'Satu atau lebih genre_ids tidak ditemukan.'
                });
            }
        }

        const komik = await Komik.create({
            judul,
            sinopsis,
            tahun_terbit: Number(tahun_terbit),
            gambar: req.file
                ? `/uploads/${req.file.filename}`
                : null,
            penulis_id: Number(penulis_id)
        });

        if (genres.length) {
            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(komik.id, {
            include: includeRelasi
        });

        return res.status(201).json({
            message: 'Komik berhasil ditambahkan.',
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

// UPDATE KOMIK
async function update(req, res) {
    try {
        const { id } = req.params;

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: 'Komik tidak ditemukan.'
            });
        }

        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id,
            genre_ids
        } = req.body;

        const updateData = {};

        if (judul !== undefined) {
            updateData.judul = judul;
        }

        if (sinopsis !== undefined) {
            updateData.sinopsis = sinopsis;
        }

        if (tahun_terbit !== undefined) {
            updateData.tahun_terbit = Number(tahun_terbit);
        }

        if (penulis_id !== undefined) {
            const penulis = await Penulis.findByPk(penulis_id);

            if (!penulis) {
                return res.status(404).json({
                    message: 'Penulis tidak ditemukan.'
                });
            }

            updateData.penulis_id = Number(penulis_id);
        }

        if (req.file) {
            updateData.gambar = `/uploads/${req.file.filename}`;
        }

        await komik.update(updateData);

        if (genre_ids !== undefined) {
            let ids = genre_ids;

            if (typeof ids === 'string') {
                try {
                    ids = JSON.parse(ids);
                } catch {
                    ids = [ids];
                }
            }

            if (!Array.isArray(ids)) {
                ids = [ids];
            }

            const genres = await Genre.findAll({
                where: {
                    id: ids
                }
            });

            if (genres.length !== ids.length) {
                return res.status(400).json({
                    message: 'Satu atau lebih genre_ids tidak ditemukan.'
                });
            }

            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(id, {
            include: includeRelasi
        });

        return res.status(200).json({
            message: 'Komik berhasil diperbarui.',
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

// DELETE KOMIK
async function remove(req, res) {
    try {
        const { id } = req.params;

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: 'Komik tidak ditemukan.'
            });
        }

        await komik.setGenre([]);

        await komik.destroy();

        return res.status(200).json({
            message: 'Komik berhasil dihapus.'
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getAll,
    create,
    update,
    remove
};
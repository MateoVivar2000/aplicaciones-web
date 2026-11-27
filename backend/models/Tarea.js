const mongoose = require('mongoose');

const tareaSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    estado: { type: String, default: 'Pendiente' },
    archivoUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Tarea', tareaSchema);
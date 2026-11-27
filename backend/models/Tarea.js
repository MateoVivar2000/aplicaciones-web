const mongoose = require('mongoose');

const ESTADOS = ['Pendiente', 'En progreso', 'Completada'];

const tareaSchema = new mongoose.Schema({
    titulo: { type: String, required: true, trim: true, maxlength: 120 },
    estado: { type: String, enum: ESTADOS, default: 'Pendiente' },
    archivoUrl: { type: String }
}, { timestamps: true });

// Índice para el orden de la lista (GET /api/tareas)
tareaSchema.index({ createdAt: 1 });

module.exports = mongoose.model('Tarea', tareaSchema);
module.exports.ESTADOS = ESTADOS;

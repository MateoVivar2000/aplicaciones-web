const mongoose = require('mongoose');
const Tarea = require('../models/Tarea');
const multer = require('multer');
const path = require('path');

const ESTADOS = Tarea.ESTADOS;

// Configuración de Multer para subir archivos (máx. 5 MB, solo tipos comunes)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = /\.(pdf|png|jpe?g|txt|docx?)$/i.test(file.originalname);
        cb(ok ? null : Object.assign(new Error('Tipo de archivo no permitido'), { status: 400 }), ok);
    },
});

// Valida el :id antes de consultar la base (evita errores 500 por CastError)
const validarId = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'ID de tarea no válido' });
    }
    next();
};

// Solo se aceptan estos campos desde el cliente
function limpiar(body = {}) {
    const datos = {};
    if (body.titulo !== undefined) datos.titulo = String(body.titulo).trim();
    if (body.estado !== undefined) datos.estado = String(body.estado);
    return datos;
}

function errorValidacion(datos, { parcial = false } = {}) {
    if (!parcial || datos.titulo !== undefined) {
        if (!datos.titulo) return 'Fallo de validación: El título es requerido';
        if (datos.titulo.length > 120) return 'Fallo de validación: El título admite máx. 120 caracteres';
    }
    if (datos.estado !== undefined && !ESTADOS.includes(datos.estado)) {
        return `Fallo de validación: estado debe ser ${ESTADOS.join(', ')}`;
    }
    return null;
}

// Lógica de los endpoints
const getTareas = async (req, res) => {
    try {
        // lean() devuelve objetos planos (más rápido); orden por creación
        const tareas = await Tarea.find().sort({ createdAt: 1 }).lean();
        res.status(200).json(tareas);
    } catch (error) {
        res.status(500).json({ error: 'Error interno al obtener tareas' });
    }
};

const createTarea = async (req, res) => {
    const datos = limpiar(req.body);
    const err = errorValidacion(datos);
    if (err) return res.status(400).json({ error: err });
    try {
        const nuevaTarea = await Tarea.create(datos);
        req.io?.emit('nuevaTarea', nuevaTarea); // Notificación en tiempo real
        res.status(201).json(nuevaTarea);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear la tarea' });
    }
};

const updateTarea = async (req, res) => {
    const datos = limpiar(req.body);
    const err = errorValidacion(datos, { parcial: true });
    if (err) return res.status(400).json({ error: err });
    try {
        const tarea = await Tarea.findByIdAndUpdate(req.params.id, datos, {
            new: true,
            runValidators: true,
        });
        if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
        res.status(200).json(tarea);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

const deleteTarea = async (req, res) => {
    try {
        const tarea = await Tarea.findByIdAndDelete(req.params.id);
        if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
        res.status(200).json({ mensaje: 'Tarea eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

const uploadArchivo = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No se envió ningún archivo' });
    try {
        const tarea = await Tarea.findById(req.params.id);
        if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada para adjuntar archivo' });

        tarea.archivoUrl = `/uploads/${req.file.filename}`;
        await tarea.save();

        res.status(200).json(tarea);
    } catch (error) {
        res.status(500).json({ error: 'Error al subir el archivo' });
    }
};

module.exports = {
    upload,
    validarId,
    getTareas,
    createTarea,
    updateTarea,
    deleteTarea,
    uploadArchivo,
};

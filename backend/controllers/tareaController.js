const Tarea = require('../models/Tarea');
const multer = require('multer');
const path = require('path');

// Configuración de Multer para subir archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Lógica de los endpoints
const getTareas = async (req, res) => {
    try {
        const tareas = await Tarea.find();
        res.status(200).json(tareas);
    } catch (error) {
        res.status(500).json({ error: 'Error interno al obtener tareas' });
    }
};

const createTarea = async (req, res) => {
    try {
        const { titulo, estado } = req.body;
        if (!titulo) return res.status(400).json({ error: 'Fallo de validación: El título es requerido' });

        const nuevaTarea = new Tarea({ titulo, estado });
        await nuevaTarea.save();

        req.io.emit('nuevaTarea', nuevaTarea); // Notificación en tiempo real
        res.status(201).json(nuevaTarea);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear la tarea' });
    }
};

const updateTarea = async (req, res) => {
    try {
        const tarea = await Tarea.findByIdAndUpdate(req.params.id, req.body, { new: true });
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

module.exports = { upload, getTareas, createTarea, updateTarea, deleteTarea, uploadArchivo };
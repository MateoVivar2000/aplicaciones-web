const express = require('express');
const router = express.Router();
const tareaController = require('../controllers/tareaController');

// Definición de rutas CRUD y de archivo
router.get('/', tareaController.getTareas);
router.post('/', tareaController.createTarea);
router.put('/:id', tareaController.updateTarea);
router.delete('/:id', tareaController.deleteTarea);
router.post('/:id/archivo', tareaController.upload.single('archivo'), tareaController.uploadArchivo);

module.exports = router;
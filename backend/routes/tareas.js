const express = require('express');
const router = express.Router();
const tareaController = require('../controllers/tareaController');

// Definición de rutas CRUD y de archivo
router.get('/', tareaController.getTareas);
router.post('/', tareaController.createTarea);
router.put('/:id', tareaController.validarId, tareaController.updateTarea);
router.delete('/:id', tareaController.validarId, tareaController.deleteTarea);
router.post(
    '/:id/archivo',
    tareaController.validarId,
    tareaController.upload.single('archivo'),
    tareaController.uploadArchivo,
);

module.exports = router;

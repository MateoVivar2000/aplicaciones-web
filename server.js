const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use((req, res, next) => {
    req.io = io;
    next();
});

mongoose.connect('mongodb://127.0.0.1:27017/gestion_tareas')
    .then(() => console.log('✅ MongoDB conectada'))
    .catch(err => console.error('❌ Error BD:', err));

io.on('connection', (socket) => {
    console.log('⚡ Cliente WebSocket conectado');
});

// Importar rutas (las crearemos en el próximo paso)
const tareasRoutes = require('./routes/tareas');
app.use('/api/tareas', tareasRoutes);

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
});
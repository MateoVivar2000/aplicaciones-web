const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// Asegura que exista la carpeta de adjuntos (no se sube a git)
fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use((req, res, next) => {
    req.io = io;
    next();
});

// En la nube usa la variable de entorno; en tu PC, la base local
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gestion_tareas';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ MongoDB conectada'))
    .catch(err => console.error('❌ Error BD:', err));

io.on('connection', (socket) => {
    console.log('⚡ Cliente WebSocket conectado');
});

const tareasRoutes = require('./routes/tareas');
app.use('/api/tareas', tareasRoutes);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
});
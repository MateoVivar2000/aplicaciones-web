const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const { createApp, allowedOrigins } = require('./app');

// En la nube usa la variable de entorno; en tu PC, la base local
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gestion_tareas';
const PORT = process.env.PORT || 3000; // Render asigna el puerto dinámicamente

const io = new Server({ cors: { origin: allowedOrigins } });
const app = createApp({ io });
const server = http.createServer(app);
io.attach(server);

io.on('connection', () => {
    console.log('⚡ Cliente WebSocket conectado');
});

mongoose
    .connect(MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('✅ MongoDB conectada'))
    .catch((err) => console.error('❌ Error BD:', err.message)); // sin imprimir la URI

server.listen(PORT, () => {
    console.log(`🚀 Servidor escuchando en el puerto ${PORT}`);
});

// Apagado ordenado: Render envía SIGTERM al reemplazar la instancia en cada deploy
function shutdown(signal) {
    console.log(`${signal} recibido, cerrando...`);
    server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Configuración de la aplicación Express (sin levantar el servidor).
// Se separa de server.js para poder probarla con supertest.
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const pkg = require('./package.json');
const tareasRoutes = require('./routes/tareas');

// Orígenes permitidos para CORS: lista separada por comas en CORS_ORIGINS.
// Ej.: CORS_ORIGINS=https://aplweb-u3.vercel.app,http://localhost:5173
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

const corsOptions = {
    origin(origin, cb) {
        // Peticiones sin Origin (curl, health checks de Render) se permiten
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        return cb(null, false); // el navegador bloqueará la respuesta
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
};

function createApp({ io } = {}) {
    const app = express();
    const isProd = process.env.NODE_ENV === 'production';

    // Render pone la app detrás de un proxy: necesario para IP real y rate limit
    app.set('trust proxy', 1);
    app.disable('x-powered-by');

    app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
    app.use(compression());
    app.use(cors(corsOptions));
    app.use(express.json({ limit: '100kb' }));

    // Logs de acceso: formato "combined" en producción, "dev" en local; silencio en tests
    if (process.env.NODE_ENV !== 'test') {
        app.use(morgan(isProd ? 'combined' : 'dev'));
    }

    // Health check: lo usa Render para saber si la instancia está sana
    app.get('/health', (req, res) => {
        const dbUp = mongoose.connection.readyState === 1;
        res.status(dbUp ? 200 : 503).json({
            status: dbUp ? 'ok' : 'degraded',
            db: dbUp ? 'connected' : 'disconnected',
            uptime: Math.round(process.uptime()),
            version: pkg.version,
            commit: process.env.RENDER_GIT_COMMIT?.slice(0, 7) || 'local',
            timestamp: new Date().toISOString(),
        });
    });

    // Límite de peticiones a la API (protección básica contra abuso)
    const apiLimiter = rateLimit({
        windowMs: 60 * 1000,
        limit: Number(process.env.RATE_LIMIT_PER_MIN) || 300,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        message: { error: 'Demasiadas peticiones, intenta en un minuto' },
    });

    // Adjuntos (nota: el disco de Render gratuito es efímero)
    fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
    app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1d' }));

    app.use('/api', apiLimiter, (req, res, next) => {
        req.io = io;
        next();
    });
    app.use('/api/tareas', tareasRoutes);

    app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

    // Manejador de errores: no expone detalles internos en producción
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
        console.error(err);
        const status = err.status || err.statusCode || 500;
        res.status(status).json({
            error: status === 500 && isProd ? 'Error interno del servidor' : err.message,
        });
    });

    return app;
}

module.exports = { createApp, corsOptions, allowedOrigins };

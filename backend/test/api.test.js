// Pruebas de la API con node:test + supertest.
// Las pruebas de integración con base de datos solo corren si existe MONGODB_URI_TEST
// (en GitHub Actions se levanta un MongoDB de servicio).
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGINS = 'https://front.ejemplo.app';

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { createApp } = require('../app');

const app = createApp();
const DB = process.env.MONGODB_URI_TEST;

describe('API sin base de datos', () => {
    test('GET /health responde JSON con estado', async () => {
        const res = await request(app).get('/health');
        assert.ok([200, 503].includes(res.status));
        assert.ok(['ok', 'degraded'].includes(res.body.status));
        assert.ok('uptime' in res.body);
    });

    test('POST sin título devuelve 400', async () => {
        const res = await request(app).post('/api/tareas').send({ estado: 'Pendiente' });
        assert.equal(res.status, 400);
        assert.match(res.body.error, /título/);
    });

    test('POST con estado inválido devuelve 400', async () => {
        const res = await request(app).post('/api/tareas').send({ titulo: 'x', estado: 'Hecho' });
        assert.equal(res.status, 400);
    });

    test('PUT con ID inválido devuelve 400 (no 500)', async () => {
        const res = await request(app).put('/api/tareas/123').send({ titulo: 'x' });
        assert.equal(res.status, 400);
    });

    test('CORS: permite el origen configurado', async () => {
        const res = await request(app).get('/health').set('Origin', 'https://front.ejemplo.app');
        assert.equal(res.headers['access-control-allow-origin'], 'https://front.ejemplo.app');
    });

    test('CORS: no autoriza orígenes desconocidos', async () => {
        const res = await request(app).get('/health').set('Origin', 'https://malicioso.com');
        assert.equal(res.headers['access-control-allow-origin'], undefined);
    });

    test('Cabeceras de seguridad (helmet) y sin X-Powered-By', async () => {
        const res = await request(app).get('/health');
        assert.equal(res.headers['x-content-type-options'], 'nosniff');
        assert.equal(res.headers['x-powered-by'], undefined);
    });

    test('Ruta inexistente devuelve 404 JSON', async () => {
        const res = await request(app).get('/no-existe');
        assert.equal(res.status, 404);
        assert.ok(res.body.error);
    });
});

describe('API con base de datos (integración)', { skip: !DB && 'MONGODB_URI_TEST no definido' }, () => {
    before(async () => {
        await mongoose.connect(DB);
        await mongoose.connection.db.dropDatabase();
    });
    after(async () => {
        await mongoose.connection.db.dropDatabase();
        await mongoose.disconnect();
    });

    let id;

    test('health = ok con la base conectada', async () => {
        const res = await request(app).get('/health');
        assert.equal(res.status, 200);
        assert.equal(res.body.db, 'connected');
    });

    test('CRUD completo persiste en MongoDB', async () => {
        let res = await request(app).post('/api/tareas').send({ titulo: 'Desplegar U4' });
        assert.equal(res.status, 201);
        assert.equal(res.body.estado, 'Pendiente');
        id = res.body._id;

        res = await request(app).get('/api/tareas');
        assert.equal(res.status, 200);
        assert.equal(res.body.length, 1);

        res = await request(app).put(`/api/tareas/${id}`).send({ estado: 'Completada' });
        assert.equal(res.status, 200);
        assert.equal(res.body.estado, 'Completada');

        res = await request(app).delete(`/api/tareas/${id}`);
        assert.equal(res.status, 200);

        res = await request(app).delete(`/api/tareas/${id}`);
        assert.equal(res.status, 404);
    });
});

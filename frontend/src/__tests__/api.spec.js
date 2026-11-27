import { describe, it, expect, vi, afterEach } from 'vitest'
import { tareasApi, ApiError } from '@/services/api'

function mockFetch(status, body) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  })
}

describe('servicio HTTP (api.js)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('listar() hace GET a /api/tareas y devuelve el JSON', async () => {
    mockFetch(200, [{ _id: '1', titulo: 'A', estado: 'Pendiente' }])
    const datos = await tareasApi.listar()
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/tareas$/), expect.any(Object))
    expect(datos).toHaveLength(1)
  })

  it('crear() envía POST con JSON', async () => {
    mockFetch(201, { _id: '2', titulo: 'B' })
    await tareasApi.crear({ titulo: 'B' })
    const [, opciones] = fetch.mock.calls[0]
    expect(opciones.method).toBe('POST')
    expect(opciones.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(opciones.body)).toEqual({ titulo: 'B' })
  })

  it('propaga el mensaje de error de la API como ApiError', async () => {
    mockFetch(400, { error: 'Fallo de validación: El título es requerido' })
    await expect(tareasApi.crear({})).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Fallo de validación: El título es requerido',
    })
  })

  it('error de red se convierte en ApiError con status 0', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await tareasApi.listar().catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err.status).toBe(0)
  })
})

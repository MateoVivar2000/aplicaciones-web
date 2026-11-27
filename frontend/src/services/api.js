// La URL de la API viene de la variable de entorno VITE_API_URL (Vercel / .env)
const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e // petición cancelada a propósito
    throw new ApiError('No se pudo conectar con el servidor. Revisa tu conexión.', 0)
  }

  const body = await res.json().catch(() => null)

  if (!res.ok) {
    // Tu API responde { error: "..." } cuando algo falla
    throw new ApiError(body?.error || `Error HTTP ${res.status}`, res.status)
  }
  return body
}

export const tareasApi = {
  listar: (signal) => request('/api/tareas', { signal }),
  crear: (datos) => request('/api/tareas', { method: 'POST', body: JSON.stringify(datos) }),
  actualizar: (id, datos) =>
    request(`/api/tareas/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
  eliminar: (id) => request(`/api/tareas/${id}`, { method: 'DELETE' }),
}
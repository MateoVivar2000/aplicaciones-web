import { ref, computed, onBeforeUnmount } from 'vue'
import { tareasApi } from '@/services/api'

export function useTareas() {
  const tareas = ref([])
  const cargando = ref(false) // cargando la lista
  const cargado = ref(false) // ya se cargó al menos una vez
  const error = ref(null) // error al cargar la lista
  const guardando = ref(false) // crear / editar / eliminar en curso
  const errorAccion = ref(null) // error de crear / editar / eliminar
  const exito = ref(null) // mensaje de éxito

  let controller = null
  let contador = 0

  // Muestra "vacío" solo cuando ya cargó sin errores y no hay tareas
  const vacio = computed(
    () => cargado.value && !cargando.value && !error.value && tareas.value.length === 0,
  )

  async function cargar() {
    controller?.abort() // cancela la petición anterior si sigue en curso
    controller = new AbortController()
    const mia = ++contador // identifica esta petición
    cargando.value = true
    error.value = null
    try {
      const datos = await tareasApi.listar(controller.signal)
      if (mia !== contador) return // llegó una más nueva: ignora esta respuesta
      tareas.value = datos
      cargado.value = true
    } catch (e) {
      if (e.name === 'AbortError' || mia !== contador) return
      error.value = e.message
    } finally {
      if (mia === contador) cargando.value = false
    }
  }

  async function ejecutar(accion) {
    guardando.value = true
    errorAccion.value = null
    exito.value = null
    try {
      exito.value = await accion()
      return true
    } catch (e) {
      errorAccion.value = e.message
      return false
    } finally {
      guardando.value = false
    }
  }

  const crear = (datos) =>
    ejecutar(async () => {
      const nueva = await tareasApi.crear(datos)
      tareas.value.push(nueva)
      return 'Tarea creada correctamente'
    })

  const actualizar = (id, datos) =>
    ejecutar(async () => {
      const act = await tareasApi.actualizar(id, datos)
      const i = tareas.value.findIndex((t) => t._id === id)
      if (i !== -1) tareas.value[i] = act
      return 'Tarea actualizada'
    })

  const eliminar = (id) =>
    ejecutar(async () => {
      await tareasApi.eliminar(id)
      tareas.value = tareas.value.filter((t) => t._id !== id)
      return 'Tarea eliminada'
    })

  onBeforeUnmount(() => controller?.abort())

  return {
    tareas, cargando, cargado, error, vacio,
    guardando, errorAccion, exito,
    cargar, crear, actualizar, eliminar,
  }
}
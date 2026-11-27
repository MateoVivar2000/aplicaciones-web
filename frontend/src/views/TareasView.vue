<script setup>
import { ref, onMounted } from 'vue'
import { useTareas } from '@/composables/useTareas'
import { useOnline } from '@/composables/useOnline'
import TareaForm from '@/components/TareaForm.vue'
import TareaCard from '@/components/TareaCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const {
  tareas, cargando, cargado, error, guardando, errorAccion, exito, vacio,
  cargar, crear, actualizar, eliminar,
} = useTareas()

const tareaEditando = ref(null)
const { enLinea } = useOnline()

onMounted(cargar)

async function guardar(datos) {
  if (tareaEditando.value) {
    await actualizar(tareaEditando.value._id, datos)
  } else {
    await crear(datos)
  }
  // Si la acción falló, errorAccion tiene valor: dejamos el formulario como está
  if (!errorAccion.value) tareaEditando.value = null
}

function editar(tarea) {
  tareaEditando.value = tarea
}

async function borrar(id) {
  if (!window.confirm('¿Eliminar esta tarea?')) return
  await eliminar(id)
  if (tareaEditando.value?._id === id) tareaEditando.value = null
}
</script>

<template>
  <main class="vista">
    <h1>Gestión de tareas</h1>

    <p v-if="!enLinea" class="offline" role="status">
      Sin conexión: mostrando la última lista guardada. Crear, editar y eliminar están deshabilitados.
    </p>

    <TareaForm
      :tarea="tareaEditando"
      :guardando="guardando || !enLinea"
      @guardar="guardar"
      @cancelar="tareaEditando = null"
    />

    <StateMessage v-if="errorAccion" type="error" :message="errorAccion" />
    <StateMessage v-else-if="exito" type="success" :message="exito" />

    <section aria-labelledby="titulo-lista">
      <h2 id="titulo-lista">Mis tareas</h2>

      <StateMessage
        v-if="cargando && !cargado"
        type="loading"
        message="Cargando tareas… la primera vez puede tardar hasta un minuto."
      />
      <StateMessage v-else-if="error" type="error" :message="error" @retry="cargar" />
      <StateMessage
        v-else-if="vacio"
        type="empty"
        message="Aún no hay tareas. Crea la primera con el formulario."
      />

      <ul v-else class="lista">
        <li v-for="t in tareas" :key="t._id">
          <TareaCard
            :tarea="t"
            :deshabilitado="guardando || !enLinea"
            @editar="editar"
            @eliminar="borrar"
          />
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.vista {
  max-width: 960px;
  margin: 0 auto;
  padding: 1rem;
  display: grid;
  gap: 1.25rem;
}
h1 {
  margin: 0;
  font-size: 1.6rem;
}
h2 {
  margin: 0 0 0.75rem;
  font-size: 1.2rem;
}
.lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
.offline {
  margin: 0;
  padding: 0.75rem 1rem;
  border: 1px solid #9a6700;
  border-radius: 8px;
  background: #fff8c5;
  color: #4d2d00;
}
</style>
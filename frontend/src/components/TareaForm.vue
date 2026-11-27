<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  tarea: { type: Object, default: null }, // null = crear, objeto = editar
  guardando: { type: Boolean, default: false },
})
const emit = defineEmits(['guardar', 'cancelar'])

const ESTADOS = ['Pendiente', 'En progreso', 'Completada']

const titulo = ref('')
const estado = ref('Pendiente')
const tocado = ref(false)

const editando = computed(() => props.tarea !== null)

// Al cambiar la tarea a editar, el formulario se rellena (o se limpia)
watch(
  () => props.tarea,
  (t) => {
    titulo.value = t?.titulo ?? ''
    estado.value = t?.estado ?? 'Pendiente'
    tocado.value = false
  },
  { immediate: true },
)

const errorTitulo = computed(() => {
  const v = titulo.value.trim()
  if (!v) return 'El título es obligatorio.'
  if (v.length < 3) return 'El título debe tener al menos 3 caracteres.'
  if (v.length > 100) return 'El título no puede superar 100 caracteres.'
  return ''
})

function enviar() {
  tocado.value = true
  if (errorTitulo.value) return
  emit('guardar', { titulo: titulo.value.trim(), estado: estado.value })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="enviar">
    <h2 class="form__titulo">{{ editando ? 'Editar tarea' : 'Nueva tarea' }}</h2>

    <div class="campo">
      <label for="titulo">Título</label>
      <input
        id="titulo"
        v-model="titulo"
        type="text"
        maxlength="100"
        autocomplete="off"
        :disabled="guardando"
        :aria-invalid="tocado && !!errorTitulo"
        :aria-describedby="tocado && errorTitulo ? 'titulo-error' : undefined"
        @blur="tocado = true"
      />
      <p v-if="tocado && errorTitulo" id="titulo-error" class="error" role="alert">
        {{ errorTitulo }}
      </p>
    </div>

    <div class="campo">
      <label for="estado">Estado</label>
      <select id="estado" v-model="estado" :disabled="guardando">
        <option v-for="e in ESTADOS" :key="e" :value="e">{{ e }}</option>
      </select>
    </div>

    <div class="acciones">
      <button type="submit" class="btn btn--primario" :disabled="guardando">
        {{ guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear tarea' }}
      </button>
      <button
        v-if="editando"
        type="button"
        class="btn"
        :disabled="guardando"
        @click="emit('cancelar')"
      >
        Cancelar
      </button>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  background: #fff;
  color: #1f2328;
}
.form__titulo {
  margin: 0;
  font-size: 1.15rem;
}
.campo {
  display: grid;
  gap: 0.35rem;
}
label {
  font-weight: 600;
}
input,
select {
  padding: 0.55rem 0.65rem;
  border: 1px solid #8c959f;
  border-radius: 6px;
  font: inherit;
}
input[aria-invalid='true'] {
  border-color: #b42318;
}
input:focus-visible,
select:focus-visible,
.btn:focus-visible {
  outline: 3px solid #0969da;
  outline-offset: 2px;
}
.error {
  margin: 0;
  color: #b42318;
  font-size: 0.9rem;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.btn {
  padding: 0.55rem 1rem;
  border: 1px solid #8c959f;
  border-radius: 6px;
  background: #f6f8fa;
  color: #1f2328;
  font: inherit;
  cursor: pointer;
}
.btn--primario {
  background: #0969da;
  border-color: #0969da;
  color: #fff;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
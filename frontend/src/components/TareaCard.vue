<script setup>
import { computed } from 'vue'

const props = defineProps({
  tarea: { type: Object, required: true },
  deshabilitado: { type: Boolean, default: false },
})

defineEmits(['editar', 'eliminar'])

const claseEstado = computed(() => {
  const mapa = { Pendiente: 'pendiente', 'En progreso': 'progreso', Completada: 'completada' }
  return mapa[props.tarea.estado] ?? 'otro'
})

const fecha = computed(() =>
  new Date(props.tarea.createdAt).toLocaleDateString('es-EC', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }),
)

const archivo = computed(() =>
  props.tarea.archivoUrl ? `${import.meta.env.VITE_API_URL}${props.tarea.archivoUrl}` : null,
)
</script>

<template>
  <article class="card">
    <header class="card__head">
      <h3 class="card__title">{{ tarea.titulo }}</h3>
      <span class="badge" :class="`badge--${claseEstado}`">{{ tarea.estado }}</span>
    </header>

    <p class="card__meta">Creada el {{ fecha }}</p>

    <a v-if="archivo" class="card__file" :href="archivo" target="_blank" rel="noopener">
      Ver archivo adjunto
    </a>

    <footer class="card__actions">
      <button
        type="button"
        :disabled="deshabilitado"
        :aria-label="`Editar tarea ${tarea.titulo}`"
        @click="$emit('editar', tarea)"
      >
        Editar
      </button>
      <button
        type="button"
        class="danger"
        :disabled="deshabilitado"
        :aria-label="`Eliminar tarea ${tarea.titulo}`"
        @click="$emit('eliminar', tarea._id)"
      >
        Eliminar
      </button>
    </footer>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #fff;
  color: #111827;
}
.card__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}
.card__title {
  margin: 0;
  font-size: 1.05rem;
  overflow-wrap: anywhere;
}
.card__meta {
  margin: 0;
  font-size: 0.85rem;
  color: #4b5563;
}
.card__file {
  font-size: 0.9rem;
  color: #1d4ed8;
}
.badge {
  flex-shrink: 0;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.badge--pendiente {
  background: #fef3c7;
  color: #78350f;
}
.badge--progreso {
  background: #dbeafe;
  color: #1e3a8a;
}
.badge--completada {
  background: #dcfce7;
  color: #14532d;
}
.badge--otro {
  background: #e5e7eb;
  color: #1f2937;
}
.card__actions {
  display: flex;
  gap: 0.5rem;
  margin-top: auto;
}
.card__actions button {
  padding: 0.4rem 0.9rem;
  border: 1px solid #6b7280;
  border-radius: 6px;
  background: #fff;
  color: #111827;
  font: inherit;
  cursor: pointer;
}
.card__actions button.danger {
  border-color: #b91c1c;
  color: #b91c1c;
}
.card__actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.card__actions button:focus-visible,
.card__file:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
</style>
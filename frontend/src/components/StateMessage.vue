<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (v) => ['loading', 'empty', 'error', 'success'].includes(v),
  },
  message: { type: String, default: '' },
})

defineEmits(['retry'])

const textos = {
  loading: 'Cargando… la primera vez puede tardar hasta un minuto mientras el servidor despierta.',
  empty: 'Todavía no hay tareas. ¡Crea la primera!',
  error: 'Ocurrió un error.',
  success: 'Operación realizada.',
}

const texto = computed(() => props.message || textos[props.type])
</script>

<template>
  <div
    class="state"
    :class="`state--${type}`"
    :role="type === 'error' ? 'alert' : 'status'"
    :aria-live="type === 'error' ? 'assertive' : 'polite'"
  >
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <p class="state__text">{{ texto }}</p>
    <button v-if="type === 'error'" type="button" class="state__retry" @click="$emit('retry')">
      Reintentar
    </button>
  </div>
</template>

<style scoped>
.state {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.9rem 1rem;
  border-radius: 8px;
  border: 1px solid transparent;
}
.state__text {
  margin: 0;
  flex: 1 1 14rem;
}
.state--loading {
  background: #eef2ff;
  border-color: #c7d2fe;
  color: #1e1b4b;
}
.state--empty {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #1f2937;
}
.state--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #7f1d1d;
}
.state--success {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #14532d;
}
.state__retry {
  padding: 0.4rem 0.9rem;
  border: 1px solid currentColor;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.state__retry:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.spinner {
  width: 1.1rem;
  height: 1.1rem;
  border: 3px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: giro 0.8s linear infinite;
}
@keyframes giro {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 3s;
  }
}
</style>
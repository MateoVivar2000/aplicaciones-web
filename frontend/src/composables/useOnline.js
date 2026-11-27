import { ref, onMounted, onBeforeUnmount } from 'vue'

export function useOnline() {
  const enLinea = ref(navigator.onLine)
  const actualizar = () => (enLinea.value = navigator.onLine)

  onMounted(() => {
    window.addEventListener('online', actualizar)
    window.addEventListener('offline', actualizar)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('online', actualizar)
    window.removeEventListener('offline', actualizar)
  })

  return { enLinea }
}
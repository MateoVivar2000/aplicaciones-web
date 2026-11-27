import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StateMessage from '@/components/StateMessage.vue'

describe('StateMessage', () => {
  it('muestra el estado de error con role="alert" y botón Reintentar', async () => {
    const w = mount(StateMessage, { props: { type: 'error', message: 'Sin conexión' } })
    expect(w.attributes('role')).toBe('alert')
    expect(w.text()).toContain('Sin conexión')
    await w.get('button').trigger('click')
    expect(w.emitted('retry')).toHaveLength(1)
  })

  it('estado vacío usa el texto por defecto y no muestra botón', () => {
    const w = mount(StateMessage, { props: { type: 'empty' } })
    expect(w.attributes('role')).toBe('status')
    expect(w.text()).toContain('no hay tareas')
    expect(w.find('button').exists()).toBe(false)
  })
})

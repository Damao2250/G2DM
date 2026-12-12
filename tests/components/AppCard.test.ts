// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppCard from '../../src/components/ui/AppCard.vue'

describe('AppCard', () => {
  it('renders slot content', () => {
    const wrapper = mount(AppCard, {
      slots: { default: '内容' }
    })

    expect(wrapper.text()).toContain('内容')
  })

  it('applies variant and padding classes', () => {
    const wrapper = mount(AppCard, {
      props: { variant: 'muted', padding: 'lg' }
    })

    expect(wrapper.classes()).toContain('app-card--muted')
    expect(wrapper.classes()).toContain('app-card--padding-lg')
  })

  it('emits click when clickable', async () => {
    const wrapper = mount(AppCard, {
      props: { clickable: true }
    })

    await wrapper.trigger('click')

    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})

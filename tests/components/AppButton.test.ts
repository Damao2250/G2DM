// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppButton from '../../src/components/ui/AppButton.vue'

const global = {
  stubs: {
    'wd-icon': { template: '<span class="wd-icon-stub" />' }
  }
}

describe('AppButton', () => {
  it('renders slot text', () => {
    const wrapper = mount(AppButton, {
      slots: { default: '保存' },
      global
    })

    expect(wrapper.text()).toContain('保存')
  })

  it('emits click when enabled', async () => {
    const wrapper = mount(AppButton, { global })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not emit click when disabled', async () => {
    const wrapper = mount(AppButton, { props: { disabled: true }, global })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('does not emit click when loading', async () => {
    const wrapper = mount(AppButton, { props: { loading: true }, global })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('applies variant and size classes', () => {
    const wrapper = mount(AppButton, {
      props: { variant: 'danger', size: 'lg' },
      global
    })

    expect(wrapper.classes()).toContain('app-btn--danger')
    expect(wrapper.classes()).toContain('app-btn--lg')
  })

  it('renders aria-label for icon-only buttons', () => {
    const wrapper = mount(AppButton, {
      props: { icon: 'add', iconOnly: true, label: '添加' },
      global
    })

    expect(wrapper.get('button').attributes('aria-label')).toBe('添加')
  })
})

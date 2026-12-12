// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppInput from '../../src/components/ui/AppInput.vue'

const global = {
  stubs: {
    'wd-icon': { template: '<span class="wd-icon-stub" />' }
  }
}

describe('AppInput', () => {
  it('renders placeholder', () => {
    const wrapper = mount(AppInput, {
      props: { placeholder: '请输入' },
      global
    })

    expect(wrapper.get('input').attributes('placeholder')).toBe('请输入')
  })

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: '' },
      global
    })

    await wrapper.get('input').trigger('input', { detail: { value: 'hello' } })

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello'])
  })

  it('clears the value when the clear button is clicked', async () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: 'hello', clearable: true },
      global
    })

    await wrapper.get('.app-input__clear').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('renders the suffix slot', () => {
    const wrapper = mount(AppInput, {
      slots: { suffix: '元' },
      global
    })

    expect(wrapper.text()).toContain('元')
  })

  it('applies the disabled class', () => {
    const wrapper = mount(AppInput, {
      props: { disabled: true },
      global
    })

    expect(wrapper.classes()).toContain('app-input--disabled')
  })
})

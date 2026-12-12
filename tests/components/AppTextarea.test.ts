// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppTextarea from '../../src/components/ui/AppTextarea.vue'

describe('AppTextarea', () => {
  it('renders placeholder', () => {
    const wrapper = mount(AppTextarea, {
      props: { placeholder: '请输入' }
    })

    expect(wrapper.get('textarea').attributes('placeholder')).toBe('请输入')
  })

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(AppTextarea, {
      props: { modelValue: '' }
    })

    await wrapper.get('textarea').trigger('input', { detail: { value: 'hello' } })

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hello'])
  })

  it('applies the disabled class', () => {
    const wrapper = mount(AppTextarea, {
      props: { disabled: true }
    })

    expect(wrapper.classes()).toContain('app-textarea--disabled')
  })
})

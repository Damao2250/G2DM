/// <reference types="@dcloudio/types" />

declare module '@vue/runtime-dom' {
  interface HTMLAttributes {
    type?: string
  }
}

declare module '@vue/runtime-core' {
  interface AllowedComponentProps {
    type?: string
  }
}

declare global {
  const __APP_VERSION__: string
}

export {}

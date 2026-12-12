import App from './App.vue'
import './styles/theme.scss'
import { createSSRApp } from 'vue'
import { installErrorHandler, installUniErrorHandler } from './utils/errorHandler'
import { migrateStorage } from './utils/storage'

export function createApp() {
  migrateStorage()

  const app = createSSRApp(App)

  installErrorHandler(app)
  installUniErrorHandler()

  return {
    app
  }
}

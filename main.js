import App from './App'
import { createSSRApp } from 'vue'
import { installLoading } from '@/utils/loading.js'

installLoading()

export function createApp() {
	const app = createSSRApp(App)
	return {
		app
	}
}

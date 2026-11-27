import { reactive } from 'vue'
import { t } from '@/locale/index.js'

function defaultTitle() {
	return t('加载中')
}

export const loadingState = reactive({
	visible: false,
	title: '加载中',
	count: 0
})

/**
 * 显示全屏 Loading（支持嵌套计数）
 * @param {string} [title]
 */
export function showLoading(title) {
	loadingState.count += 1
	loadingState.title = title || defaultTitle()
	loadingState.visible = true
}

/**
 * 隐藏全屏 Loading
 * @param {boolean} [force] 强制关闭（忽略计数）
 */
export function hideLoading(force = false) {
	if (force) {
		loadingState.count = 0
	} else {
		loadingState.count = Math.max(0, loadingState.count - 1)
	}
	if (loadingState.count === 0) {
		loadingState.visible = false
		loadingState.title = defaultTitle()
	}
}

/** 劫持 uni.showLoading / uni.hideLoading，统一走自定义样式 */
export function installLoading() {
	uni.showLoading = function (options = {}) {
		const title = (options && options.title) || defaultTitle()
		showLoading(title)
	}
	uni.hideLoading = function () {
		hideLoading()
	}
}

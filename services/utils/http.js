import config from './config'
import { getAcceptLanguage, t } from '@/locale/index.js'
import { clearSessionCache } from '@/stores/session.js'
import { clearGuestFlag } from '@/utils/guest.js'

/** 401 清登录跳转防抖，避免并发请求多次 reLaunch / 切号误回写 Token */
let authHandling = false

/**
 * 从多账号列表剔除指定 Token
 * @param {string} token
 */
export function removeAccountByToken(token) {
	if (!token) return
	try {
		const list = uni.getStorageSync('petUserList')
		if (!Array.isArray(list) || !list.length) return
		const next = list.filter((item) => item && item.PawFamToken !== token)
		if (next.length !== list.length) {
			uni.setStorageSync('petUserList', next)
		}
	} catch (e) {}
}

/**
 * 统一清理登录态
 * - 清 Token / UID / 用户名 / 历史密码 / 新人标记
 * - 清 Session 用户与宠物缓存
 * - 默认从 petUserList 剔除当前（或指定）账号 Token，避免「假退出」
 *
 * @param {object} [options]
 * @param {boolean} [options.purgeCurrentFromAccountList=true] 是否从多账号列表移除
 * @param {string} [options.token] 要剔除的 Token，默认取当前 PawFamToken
 */
export function clearAuthStorage(options = {}) {
	const { purgeCurrentFromAccountList = true, token: tokenArg } = options
	const token = tokenArg != null && tokenArg !== ''
		? tokenArg
		: (uni.getStorageSync('PawFamToken') || '')

	if (purgeCurrentFromAccountList && token) {
		removeAccountByToken(token)
	}

	uni.removeStorageSync('PawFamToken')
	uni.removeStorageSync('PawFamUID')
	clearGuestFlag()
	uni.removeStorageSync('myUsername')
	uni.removeStorageSync('myUserpass')
	uni.removeStorageSync('isNewLogin')
	clearSessionCache()
}

/** 是否正在因鉴权失败跳转登录（切号回滚等场景勿再写 Token） */
export function isAuthHandling() {
	return authHandling
}

/** 统一跳转登录，避免 H5 叠多层登录页 */
export function goLoginPage() {
	uni.reLaunch({
		url: '/pages/login/login'
	})
}

/**
 * 鉴权失败：清登录态并跳转登录（带防抖）
 * @param {*} [body] 原响应，原样返回给调用方
 */
export function handleAuthFailure(body) {
	if (!authHandling) {
		authHandling = true
		clearAuthStorage({ purgeCurrentFromAccountList: true })
		uni.reLaunch({
			url: '/pages/login/login',
			complete() {
				setTimeout(() => {
					authHandling = false
				}, 1000)
			}
		})
	}
	return body
}

/**
 * 统一请求头（鉴权 + 语言）
 * 与 PetPlusU 一致：accept-language 0=中文，1=非中文
 */
export function getRequestHeaders(extra = {}) {
	const headers = { ...extra }
	const token = uni.getStorageSync('PawFamToken')
	if (token) {
		headers['authorization'] = token
	}
	headers['accept-language'] = getAcceptLanguage()
	return headers
}

/**
 * 通用请求
 * @param {string} url
 * @param {object} data
 * @param {string} method
 * @param {object} [options]
 * @param {Function} [options.transformData] 发送前改 data
 * @param {Function} [options.parseBody] 解析响应体
 */
export function requests(url, data, method = 'get', options = {}) {
	const headers = getRequestHeaders()

	let payload = data
	if (typeof options.transformData === 'function') {
		payload = options.transformData(data)
	}

	return new Promise((resolve, reject) => {
		uni.request({
			url: config.baseurl + url,
			method,
			data: payload,
			header: headers,
			complete() {
				uni.hideLoading()
			},
			success(res) {
				if (res == null) {
					uni.showToast({ icon: 'none', title: t('网络异常，请重试') })
					reject(new Error('empty response'))
					return
				}
				let body = res.data
				if (typeof options.parseBody === 'function') {
					body = options.parseBody(res.data)
				}
				const httpUnauthorized = res.statusCode === 401
				const bizUnauthorized = body && body.code == 401
				if (httpUnauthorized || bizUnauthorized) {
					handleAuthFailure(body)
					reject(body || new Error('unauthorized'))
				} else {
					resolve(body)
				}
			},
			fail() {
				uni.showToast({
					icon: 'none',
					title: t('网络异常，请重试')
				})
				reject(new Error('network error'))
			}
		})
	})
}

import { t } from '@/locale/index.js'

const DEVICE_KEY = 'PawFamDeviceId'
const GUEST_KEY = 'PawFamIsGuest'

function randomDeviceId() {
	let id = ''
	for (let i = 0; i < 32; i++) {
		id += Math.floor(Math.random() * 16).toString(16)
	}
	return id
}

/** 本机稳定设备号，用于找回同一个游客 */
export function getDeviceId() {
	let id = ''
	try {
		id = String(uni.getStorageSync(DEVICE_KEY) || '')
	} catch (e) {
		id = ''
	}
	if (/^[A-Za-z0-9_-]{16,64}$/.test(id)) return id
	try {
		const sys = uni.getSystemInfoSync() || {}
		const raw = String(sys.deviceId || sys.uuid || '')
		const cleaned = raw.replace(/[^A-Za-z0-9_-]/g, '')
		if (cleaned.length >= 16 && cleaned.length <= 64) id = cleaned
	} catch (e) {}
	if (!/^[A-Za-z0-9_-]{16,64}$/.test(id)) id = randomDeviceId()
	uni.setStorageSync(DEVICE_KEY, id)
	return id
}

export function isGuestSession() {
	const flag = uni.getStorageSync(GUEST_KEY)
	return flag === 1 || flag === '1' || flag === true
}

export function markGuest(flag) {
	if (flag) uni.setStorageSync(GUEST_KEY, 1)
	else uni.removeStorageSync(GUEST_KEY)
}

export function clearGuestFlag() {
	try {
		uni.removeStorageSync(GUEST_KEY)
	} catch (e) {}
}

/**
 * @param {{ allowGuest?: boolean, redirect?: string, mode?: string }} [opt]
 */
export function buildLoginUrl(opt = {}) {
	const q = []
	if (opt.allowGuest) q.push('allowGuest=1')
	if (opt.mode) q.push('mode=' + encodeURIComponent(opt.mode))
	const redirect = opt.redirect || ''
	if (redirect.indexOf('/pages/') === 0 && redirect.indexOf('://') < 0) {
		q.push('redirect=' + encodeURIComponent(redirect))
	}
	return '/pages/login/login' + (q.length ? '?' + q.join('&') : '')
}

/** 游客点到需要正式账号的功能时弹出绑定。返回 true 表示已拦截 */
export function blockGuestAction() {
	if (!isGuestSession()) return false
	uni.showModal({
		title: t('绑定账号'),
		content: t('该功能需要绑定手机或邮箱'),
		confirmText: t('去绑定'),
		cancelText: t('取消'),
		success(res) {
			if (res.confirm) {
				uni.navigateTo({ url: buildLoginUrl({ mode: 'bind' }) })
			}
		}
	})
	return true
}

/** 只允许站内页面，避免把登录回跳做成开放跳转 */
export function safeRedirect(raw) {
	if (!raw) return ''
	let url = ''
	try {
		url = decodeURIComponent(String(raw))
	} catch (e) {
		return ''
	}
	if (url.indexOf('/pages/') !== 0) return ''
	if (url.indexOf('://') >= 0 || url.indexOf('..') >= 0) return ''
	return url
}

/**
 * Stripe 支付
 * - App：uni.requestPayment(provider: 'stripe') 原生 PaymentSheet
 * - H5：本地页 Stripe Elements（stripePay.vue）
 * - AI（ai_fee / ai_pack）：不进 payResult，页内验单
 */
import config from '@/services/utils/config.js'
import { t } from '@/locale/index.js'

const SECRET_KEY = 'PawFam_stripe_client_secret'
const META_KEY = 'PawFam_stripe_pay_meta'
const PAY_URL_KEY = 'PawFam_stripe_pay_webview_url'
const AI_FEE_PENDING_KEY = 'PawFam_ai_fee_pending'
const AI_PAY_RETURN_KEY = 'PawFam_ai_pay_return'
const AI_PAY_ROUTE_KEY = 'PawFam_ai_pay_route'
const AI_PAY_SETTLED_KEY = 'PawFam_ai_pay_settled'
const PAY_ROUTE_KEY = 'PawFam_pay_route'
const PAY_SETTLED_KEY = 'PawFam_pay_settled'
const META_TTL_MS = 30 * 60 * 1000

/** AI 支付完成/失败回跳（识别 / 问诊 / 次数包统一） */
export const AI_PAY_RETURN_EVENT = 'pawfam-ai-pay-return'
/** @deprecated 兼容旧名，等同 AI_PAY_RETURN_EVENT */
export const AI_RECOGNITION_RETURN_EVENT = AI_PAY_RETURN_EVENT

/** App 用原生 Stripe；其它端走 H5 Elements */
export function getPayPlatform() {
	// #ifdef APP-PLUS
	return 'app'
	// #endif
	// #ifndef APP-PLUS
	return 'h5'
	// #endif
}

export function isAiPayMeta(meta) {
	return !!(meta && (meta.biz === 'ai_fee' || meta.biz === 'ai_pack'))
}

export function setStripePayMeta(orderId, extra = {}) {
	try {
		const prev = getStripePayMeta() || {}
		const next = {
			...prev,
			...(extra && typeof extra === 'object' ? extra : {}),
			orderId: orderId != null ? String(orderId) : (prev.orderId || ''),
			createdAt: Date.now()
		}
		uni.setStorageSync(META_KEY, next)
		if (isAiPayMeta(next)) {
			rememberAiPayRoute({
				orderId: next.orderId,
				biz: next.biz,
				aiType: next.aiType
			})
		} else if (extra && Object.prototype.hasOwnProperty.call(extra, 'biz')) {
			clearAiPayRoute()
		}
		if (next.orderId && !isAiPayMeta(next)) {
			rememberPayRoute({
				orderId: next.orderId,
				biz: next.biz || ''
			})
		}
	} catch (e) {}
}

export function setStripePayWebviewUrl(url) {
	try {
		uni.setStorageSync(PAY_URL_KEY, {
			url: url != null ? String(url) : '',
			createdAt: Date.now()
		})
	} catch (e) {}
}

export function takeStripePayWebviewUrl() {
	try {
		const pack = uni.getStorageSync(PAY_URL_KEY)
		uni.removeStorageSync(PAY_URL_KEY)
		if (!pack) return ''
		if (typeof pack === 'string') return pack
		if (pack && typeof pack === 'object') {
			if (pack.createdAt && Date.now() - pack.createdAt > META_TTL_MS) return ''
			return pack.url ? String(pack.url) : ''
		}
	} catch (e) {}
	return ''
}

function readStoredPack(key) {
	try {
		const pack = uni.getStorageSync(key)
		if (!pack || typeof pack !== 'object') return null
		if (pack.at && Date.now() - pack.at > META_TTL_MS) {
			uni.removeStorageSync(key)
			return null
		}
		return pack
	} catch (e) {
		return null
	}
}

/** 支付宝回跳会晚于页内验单，meta 已被清掉。这条路由在验单后仍保留，用来拦住结果页。 */
export function rememberAiPayRoute(payload = {}) {
	const prev = readStoredPack(AI_PAY_ROUTE_KEY) || {}
	const orderId = payload.orderId != null ? String(payload.orderId) : (prev.orderId || '')
	if (orderId && prev.orderId && orderId !== String(prev.orderId)) {
		try {
			uni.removeStorageSync(AI_PAY_SETTLED_KEY)
		} catch (e) {}
	}
	try {
		uni.setStorageSync(AI_PAY_ROUTE_KEY, {
			orderId,
			biz: payload.biz || prev.biz || '',
			aiType: payload.aiType || prev.aiType || '',
			at: Date.now()
		})
	} catch (e) {}
}

export function clearAiPayRoute() {
	try {
		uni.removeStorageSync(AI_PAY_ROUTE_KEY)
		uni.removeStorageSync(AI_PAY_SETTLED_KEY)
	} catch (e) {}
}

export function getAiPayRoute() {
	return readStoredPack(AI_PAY_ROUTE_KEY)
}

/**
 * 结果页会清掉支付 meta，支付宝经浏览器回跳往往更晚。
 * 这条路由单独保留订单号和业务类型，晚到的 scheme 仍能验单。
 */
export function rememberPayRoute(payload = {}) {
	const prev = readStoredPack(PAY_ROUTE_KEY) || {}
	const orderId = payload.orderId != null ? String(payload.orderId) : (prev.orderId || '')
	if (!orderId) return
	if (prev.orderId && orderId !== String(prev.orderId)) {
		try {
			uni.removeStorageSync(PAY_SETTLED_KEY)
		} catch (e) {}
	}
	try {
		uni.setStorageSync(PAY_ROUTE_KEY, {
			orderId,
			biz: payload.biz != null ? String(payload.biz) : (prev.biz || ''),
			at: Date.now()
		})
	} catch (e) {}
}

export function getPayRoute() {
	return readStoredPack(PAY_ROUTE_KEY)
}

export function markPaySettled(orderId, status) {
	try {
		uni.setStorageSync(PAY_SETTLED_KEY, {
			orderId: orderId != null ? String(orderId) : '',
			status: status === 'success' ? 'success' : 'pending',
			at: Date.now()
		})
	} catch (e) {}
}

/** 同一单已经验过成功：浏览器晚到的 scheme 不要再开一页失败结果 */
export function shouldIgnoreLatePayReturn(orderId) {
	const pack = readStoredPack(PAY_SETTLED_KEY)
	if (!pack || pack.status !== 'success') return false
	if (!orderId || !pack.orderId) return false
	return String(pack.orderId) === String(orderId)
}

let lastPayResultNav = { id: '', at: 0 }

/** PaymentSheet 回调和 scheme 回跳会各开一次结果页，短时间内只放行一次 */
export function claimPayResultNav(orderId) {
	const id = orderId != null ? String(orderId) : ''
	const now = Date.now()
	if (id && lastPayResultNav.id === id && now - lastPayResultNav.at < 5000) return false
	lastPayResultNav = { id, at: now }
	return true
}

function markAiPaySettled(orderId) {
	try {
		uni.setStorageSync(AI_PAY_SETTLED_KEY, {
			orderId: orderId != null ? String(orderId) : '',
			at: Date.now()
		})
	} catch (e) {}
}

function isAiPaySettled(orderId) {
	const pack = readStoredPack(AI_PAY_SETTLED_KEY)
	if (!pack) return false
	if (!orderId || !pack.orderId) return true
	return String(pack.orderId) === String(orderId)
}

/**
 * 当前回跳是否必须留在 AI 业务页。
 * 商城/委托单会写入非 AI 的 biz，此时不再拦截。
 */
export function shouldKeepAiPayOnPage(orderId) {
	const meta = getStripePayMeta() || {}
	if (meta.biz && !isAiPayMeta(meta)) return false
	if (isAiPayMeta(meta)) {
		if (!orderId || !meta.orderId || String(meta.orderId) === String(orderId)) return true
	}
	const route = getAiPayRoute()
	if (route && (route.biz === 'ai_fee' || route.biz === 'ai_pack')) {
		if (!orderId || !route.orderId || String(route.orderId) === String(orderId)) return true
	}
	return false
}

/**
 * 通知 AI 业务页：支付结束，请页内验单
 * @param {{ orderId?: string, status?: 'success'|'fail', biz?: string, aiType?: string }} payload
 */
export function notifyAiPayReturn(payload = {}) {
	const meta = getStripePayMeta() || {}
	const route = getAiPayRoute() || {}
	const pack = {
		orderId: payload.orderId != null ? String(payload.orderId) : String(meta.orderId || route.orderId || ''),
		status: payload.status === 'fail' ? 'fail' : 'success',
		biz: payload.biz || meta.biz || route.biz || '',
		aiType: payload.aiType || meta.aiType || route.aiType || '',
		at: Date.now()
	}
	if (pack.biz === 'ai_fee' || pack.biz === 'ai_pack') {
		rememberAiPayRoute({
			orderId: pack.orderId,
			biz: pack.biz,
			aiType: pack.aiType
		})
	}
	if (pack.status !== 'fail') markAiPaySettled(pack.orderId)
	try {
		uni.setStorageSync(AI_PAY_RETURN_KEY, pack)
	} catch (e) {}
	try {
		uni.$emit(AI_PAY_RETURN_EVENT, pack)
	} catch (e) {}
	return pack
}

/**
 * AI 费用/次数包：通知业务页验单并拦住支付结果页。
 * 同一单只通知一次（支付宝浏览器回跳常常晚到，那时 meta 已经清掉）。
 * @returns {boolean} true 表示已按 AI 处理，调用方不要再打开 payResult
 */
export function handoffAiPayReturn(opts = {}) {
	const meta = getStripePayMeta() || {}
	const route = getAiPayRoute() || {}
	const orderId =
		opts.orderId != null && opts.orderId !== ''
			? String(opts.orderId)
			: String(meta.orderId || route.orderId || '')
	if (!shouldKeepAiPayOnPage(orderId)) return false
	const fail = opts.status === 'fail' || opts.fail === true
	if (!isAiPaySettled(orderId)) {
		notifyAiPayReturn({
			orderId,
			status: fail ? 'fail' : 'success',
			biz: opts.biz || meta.biz || route.biz || '',
			aiType: opts.aiType || meta.aiType || route.aiType || ''
		})
	}
	return true
}

/** 用户已取消：记下这一单，避免支付宝 scheme 晚到后再当成成功或打开结果页 */
export function sealAiPayReturn(orderId) {
	const route = getAiPayRoute() || {}
	const meta = getStripePayMeta() || {}
	markAiPaySettled(orderId || meta.orderId || route.orderId || '')
}

/** @deprecated 兼容旧调用 */
export function notifyAiRecognitionReturn(orderId) {
	return notifyAiPayReturn({
		orderId,
		status: 'success',
		biz: 'ai_fee',
		aiType: 'recognition'
	})
}

export function takeAiPayReturn() {
	try {
		const pack = uni.getStorageSync(AI_PAY_RETURN_KEY)
		if (!pack || typeof pack !== 'object') return null
		uni.removeStorageSync(AI_PAY_RETURN_KEY)
		if (pack.at && Date.now() - pack.at > META_TTL_MS) return null
		return pack
	} catch (e) {
		return null
	}
}

/** @deprecated 兼容旧调用 */
export function takeAiRecognitionReturn() {
	return takeAiPayReturn()
}

function openMallPayResult(orderId, fail) {
	if (!claimPayResultNav(orderId)) return
	const meta = getStripePayMeta() || {}
	const route = getPayRoute() || {}
	const biz = meta.biz || route.biz || ''
	const qs = []
	if (orderId) qs.push(`orderId=${encodeURIComponent(orderId)}`)
	if (biz) qs.push(`biz=${encodeURIComponent(biz)}`)
	if (meta.aiType) qs.push(`aiType=${encodeURIComponent(meta.aiType)}`)
	if (fail) qs.push('hint=fail')
	const url = '/pages/mall/payResult' + (qs.length ? `?${qs.join('&')}` : '')
	uni.reLaunch({
		url,
		fail: () => {
			uni.redirectTo({ url })
		}
	})
}

function openPayResult(orderId, fail) {
	const status = fail ? 'fail' : 'success'
	if (handoffAiPayReturn({ orderId, status })) return
	// iOS 上 PaymentSheet 关闭动画会吞掉紧接着的 redirectTo，延迟后再 reLaunch
	// 延迟窗口内若已确认是 AI 回跳（支付宝浏览器晚到），不再进结果页
	setTimeout(() => {
		if (handoffAiPayReturn({ orderId, status })) return
		openMallPayResult(orderId, fail)
	}, 400)
}

function clearAiFeePendingStorage() {
	try {
		uni.removeStorageSync(AI_FEE_PENDING_KEY)
	} catch (e) {}
}

function isUserCancel(err) {
	const msg = String(
		(err && (err.errMsg || err.message || err.code)) || err || ''
	).toLowerCase()
	return (
		msg.indexOf('cancel') >= 0 ||
		msg.indexOf('用户取消') >= 0 ||
		msg.indexOf('取消') >= 0 ||
		String((err && err.code) || '') === '102'
	)
}

/**
 * App 原生 PaymentSheet
 * @param {object} data startPay(platform=app) 返回
 * @param {{ orderId?: string|number }} [meta]
 */
function requestNativeStripePay(data, meta = {}) {
	const orderId =
		(meta.orderId != null && String(meta.orderId)) ||
		(data && (data.orderId || data.order_id)) ||
		''
	const paymentIntent =
		(data && (data.paymentIntent || data.clientSecret || data.client_secret)) || ''
	const publishKey =
		(data && (data.publishKey || data.publishableKey)) ||
		config.stripePublishableKey ||
		''
	const customer = (data && (data.customer || data.customerId)) || ''
	const ephemeralKey =
		(data && (data.ephemeralKey || data.ephemeralKeySecret)) || ''
	const merchantName = (data && data.merchantName) || 'PawFam'

	if (!paymentIntent || !publishKey) {
		uni.showToast({ icon: 'none', title: t('缺少支付参数') })
		return
	}

	setStripePayMeta(orderId)

	const orderInfo = {
		merchantName,
		paymentIntent,
		publishKey,
		customer,
		ephemeralKey
	}

	const tryPay = () => {
		uni.requestPayment({
			provider: 'stripe',
			orderInfo,
			success() {
				// success 仅表示 PaymentSheet 完成，最终以服务端验单为准
				openPayResult(orderId, false)
			},
			fail(err) {
				console.warn('[pay] requestPayment fail', err)
				if (isUserCancel(err)) {
					clearAiFeePendingStorage()
					const cur = getStripePayMeta() || {}
					if (isAiPayMeta(cur) || shouldKeepAiPayOnPage(orderId)) {
						notifyAiPayReturn({
							orderId,
							status: 'fail',
							biz: cur.biz,
							aiType: cur.aiType
						})
						sealAiPayReturn(orderId)
						uni.showToast({ icon: 'none', title: t('已取消支付') })
						return
					}
					// 委托单/商城：支付宝回跳的取消文案不可靠，已扣款也常带 cancel
				}
				// 不带 hint=fail，交给结果页向服务器验单
				openPayResult(orderId, false)
			}
		})
	}

	uni.getProvider({
		service: 'payment',
		success(res) {
			const list = (res && res.provider) || []
			if (list.indexOf('stripe') < 0) {
				clearAiFeePendingStorage()
				uni.showToast({
					icon: 'none',
					title: t('当前基座未集成 Stripe，请使用自定义基座打包')
				})
				return
			}
			tryPay()
		},
		fail() {
			// 部分基座 getProvider 异常时仍尝试拉起
			tryPay()
		}
	})
}

/**
 * H5：写入 secret + 与创建 PI 同账户的公钥后进 Elements 页
 */
function goH5StripePay(clientSecret, orderId, publishKey = '') {
	try {
		uni.setStorageSync(SECRET_KEY, clientSecret)
		setStripePayMeta(orderId, publishKey ? { publishKey } : {})
	} catch (e) {
		uni.showToast({ icon: 'none', title: t('支付参数写入失败') })
		return
	}
	uni.navigateTo({
		url: '/pages/mall/stripePay'
	})
}

/**
 * 统一拉起支付（推荐）
 * @param {object} data startPay 返回的 data
 * @param {{ orderId?: string|number, biz?: string, aiType?: string }} [meta]
 */
export function launchStripePay(data, meta = {}) {
	if (!data || typeof data !== 'object') {
		uni.showToast({ icon: 'none', title: t('缺少支付参数') })
		return
	}

	const orderId =
		(meta.orderId != null && String(meta.orderId)) ||
		String(data.orderId || data.order_id || '')

	// 显式传入的 biz 会覆盖上一次支付来源，避免委托单完成后仍进商城订单
	if (meta && Object.prototype.hasOwnProperty.call(meta, 'biz')) {
		setStripePayMeta(orderId, {
			biz: meta.biz || '',
			aiType: meta.aiType || ''
		})
	}

	// #ifdef APP-PLUS
	requestNativeStripePay(data, { orderId })
	return
	// #endif

	// #ifndef APP-PLUS
	const clientSecret = data.clientSecret || data.client_secret || data.paymentIntent
	if (!clientSecret) {
		uni.showToast({ icon: 'none', title: t('缺少支付参数') })
		return
	}
	const publishKey =
		data.publishKey ||
		data.publishableKey ||
		config.stripePublishableKey ||
		''
	goH5StripePay(clientSecret, orderId, publishKey)
	// #endif
}

/**
 * @deprecated 兼容旧调用；App 上若只有 clientSecret 无法走原生四件套
 * @param {string} clientSecret
 * @param {{ orderId?: string|number }} [meta]
 */
export function goStripePay(clientSecret, meta = {}) {
	if (!clientSecret) {
		uni.showToast({ icon: 'none', title: t('缺少支付参数') })
		return
	}
	launchStripePay({ clientSecret, paymentIntent: clientSecret }, meta)
}

export function takeStripeClientSecret() {
	let secret = ''
	try {
		secret = uni.getStorageSync(SECRET_KEY) || ''
		uni.removeStorageSync(SECRET_KEY)
	} catch (e) {}
	return secret
}

export function getStripePayMeta() {
	try {
		const meta = uni.getStorageSync(META_KEY)
		if (!meta || typeof meta !== 'object') return {}
		if (meta.createdAt && Date.now() - meta.createdAt > META_TTL_MS) {
			uni.removeStorageSync(META_KEY)
			uni.removeStorageSync(SECRET_KEY)
			return {}
		}
		return meta
	} catch (e) {
		return {}
	}
}

export function clearStripePayMeta() {
	try {
		uni.removeStorageSync(META_KEY)
		uni.removeStorageSync(SECRET_KEY)
		uni.removeStorageSync(PAY_URL_KEY)
	} catch (e) {}
}

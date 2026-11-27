/**
 * Stripe 支付
 * - App：uni.requestPayment(provider: 'stripe') 原生 PaymentSheet
 * - H5：本地页 Stripe Elements（stripePay.vue）
 */
import config from '@/services/utils/config.js'
import { t } from '@/locale/index.js'

const SECRET_KEY = 'PawFam_stripe_client_secret'
const META_KEY = 'PawFam_stripe_pay_meta'
const PAY_URL_KEY = 'PawFam_stripe_pay_webview_url'
const AI_FEE_PENDING_KEY = 'PawFam_ai_fee_pending'
const AI_RECOGNITION_RETURN_KEY = 'PawFam_ai_recognition_return'
const META_TTL_MS = 30 * 60 * 1000

export const AI_RECOGNITION_RETURN_EVENT = 'pawfam-ai-recognition-return'

/** App 用原生 Stripe；其它端走 H5 Elements */
export function getPayPlatform() {
	// #ifdef APP-PLUS
	return 'app'
	// #endif
	// #ifndef APP-PLUS
	return 'h5'
	// #endif
}

export function setStripePayMeta(orderId, extra = {}) {
	try {
		const prev = getStripePayMeta() || {}
		uni.setStorageSync(META_KEY, {
			...prev,
			...(extra && typeof extra === 'object' ? extra : {}),
			orderId: orderId != null ? String(orderId) : (prev.orderId || ''),
			createdAt: Date.now()
		})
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

function isAiRecognitionPay(meta) {
	return !!(meta && meta.biz === 'ai_fee' && meta.aiType === 'recognition')
}

/** 识别费付完留在 result，不进商城结果页 */
export function notifyAiRecognitionReturn(orderId) {
	try {
		uni.setStorageSync(AI_RECOGNITION_RETURN_KEY, {
			orderId: orderId != null ? String(orderId) : '',
			at: Date.now()
		})
	} catch (e) {}
	try {
		uni.$emit(AI_RECOGNITION_RETURN_EVENT)
	} catch (e) {}
}

export function takeAiRecognitionReturn() {
	try {
		const pack = uni.getStorageSync(AI_RECOGNITION_RETURN_KEY)
		if (!pack || typeof pack !== 'object') return null
		uni.removeStorageSync(AI_RECOGNITION_RETURN_KEY)
		if (pack.at && Date.now() - pack.at > META_TTL_MS) return null
		return pack
	} catch (e) {
		return null
	}
}

function openPayResult(orderId, fail) {
	const meta = getStripePayMeta() || {}
	if (isAiRecognitionPay(meta)) {
		notifyAiRecognitionReturn(orderId || meta.orderId || '')
		return
	}
	const qs = []
	if (orderId) qs.push(`orderId=${encodeURIComponent(orderId)}`)
	if (meta.biz) qs.push(`biz=${encodeURIComponent(meta.biz)}`)
	if (meta.aiType) qs.push(`aiType=${encodeURIComponent(meta.aiType)}`)
	if (fail) qs.push('hint=fail')
	const url = '/pages/mall/payResult' + (qs.length ? `?${qs.join('&')}` : '')
	// iOS 上 PaymentSheet 关闭动画会吞掉紧接着的 redirectTo，延迟后再 reLaunch
	setTimeout(() => {
		uni.reLaunch({
			url,
			fail: () => {
				uni.redirectTo({ url })
			}
		})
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
					uni.showToast({ icon: 'none', title: t('已取消支付') })
					return
				}
				// 支付宝等回跳常在已扣款后仍走 fail。不带 hint=fail，交给结果页向服务器验单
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
 * @param {{ orderId?: string|number }} [meta]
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

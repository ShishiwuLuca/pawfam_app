/**
 * AI 按次收费：余额支付 或 Stripe 全额支付（二选一，不组合）
 */
import { startAiFeePay, checkWalletPay, checkAiPackPay } from '@/services/api/mall.js'
import { launchStripePay, getPayPlatform, setStripePayMeta } from '@/utils/pay.js'
import { getCachedUser, setCachedUser } from '@/stores/session.js'
import { t } from '@/locale/index.js'

const PENDING_KEY = 'PawFam_ai_fee_pending'

let stripePayInFlight = false

export function setAiFeePending(payload) {
	try {
		uni.setStorageSync(PENDING_KEY, {
			...(payload || {}),
			paid: false,
			phase: 'checkout',
			createdAt: Date.now()
		})
	} catch (e) {}
}

export function clearAiFeePending() {
	try {
		uni.removeStorageSync(PENDING_KEY)
	} catch (e) {}
}

/** 仅验单成功后标记，页面回跳才会继续识别/问诊 */
export function markAiFeePendingPaid() {
	try {
		const pack = peekAiFeePending()
		if (!pack) return
		pack.paid = true
		uni.setStorageSync(PENDING_KEY, pack)
	} catch (e) {}
}

export function setAiFeeCheckoutPhase(phase) {
	try {
		const pack = uni.getStorageSync(PENDING_KEY)
		if (!pack || typeof pack !== 'object') return
		pack.phase = phase
		uni.setStorageSync(PENDING_KEY, pack)
	} catch (e) {}
}

/** 用户退出支付页且尚未提交时清掉暂存，避免下次进页面误扣余额 */
export function clearAiFeePendingIfAbandoned() {
	try {
		const pack = peekAiFeePending()
		if (!pack || pack.paid || pack.phase === 'confirming') return
		uni.removeStorageSync(PENDING_KEY)
	} catch (e) {}
}

export function peekAiFeePending() {
	try {
		const pack = uni.getStorageSync(PENDING_KEY)
		if (!pack || typeof pack !== 'object') return null
		if (pack.createdAt && Date.now() - pack.createdAt > 60 * 60 * 1000) return null
		return pack
	} catch (e) {
		return null
	}
}

/** 只取已验单成功的暂存；未支付的上下文不触发识别/问诊 */
export function takeAiFeePending() {
	try {
		const pack = peekAiFeePending()
		if (!pack || !pack.paid) return null
		uni.removeStorageSync(PENDING_KEY)
		return pack
	} catch (e) {
		return null
	}
}

export function getWalletBalance() {
	const u = getCachedUser()
	const n = Number(u && u.money)
	return Number.isFinite(n) ? n : 0
}

/** 用户资料接口字段为驼峰；兼容历史蛇形缓存 */
function readUserFee(camelKey, snakeKey) {
	const u = getCachedUser() || {}
	const raw = u[camelKey] != null && u[camelKey] !== '' ? u[camelKey] : u[snakeKey]
	const n = Number(raw)
	return Number.isFinite(n) && n > 0 ? n : 0
}

export function getAiFeeRecognition() {
	return readUserFee('aiFeeRecognition', 'ai_fee_recognition')
}

export function getAiFeeConsultation() {
	return readUserFee('aiFeeConsultation', 'ai_fee_consultation')
}

/** 次数包剩余次数。没有或未登录时为 0 */
export function readAiCredit(type, user) {
	const u = user || getCachedUser() || {}
	const camel = type === 'consultation' ? 'aiCreditConsultation' : 'aiCreditRecognition'
	const snake = type === 'consultation' ? 'ai_credit_consultation' : 'ai_credit_recognition'
	const raw = u[camel] != null && u[camel] !== '' ? u[camel] : u[snake]
	const n = parseInt(raw, 10)
	return Number.isFinite(n) && n > 0 ? n : 0
}

/** 是否有未核销的 Stripe AI 预付（已付待用） */
export function readAiPrepaid(type, user) {
	const u = user || getCachedUser() || {}
	const camel = type === 'consultation' ? 'aiPrepaidConsultation' : 'aiPrepaidRecognition'
	const snake = type === 'consultation' ? 'ai_prepaid_consultation' : 'ai_prepaid_recognition'
	const raw = u[camel] != null && u[camel] !== '' ? u[camel] : u[snake]
	return Number(raw) === 1 || raw === true || raw === '1'
}

/** 本地先减 1，避免同页连续使用仍显示旧次数 */
export function consumeCachedCredit(type) {
	const camel = type === 'consultation' ? 'aiCreditConsultation' : 'aiCreditRecognition'
	const u = { ...getCachedUser() }
	const left = readAiCredit(type, u)
	if (left <= 0) return 0
	u[camel] = left - 1
	setCachedUser(u)
	return left - 1
}

/** 识别/问诊费回跳后在当前页验单，最多约 12 秒 */
export async function pollAiFeePaid(orderId) {
	if (!orderId) return { verified: false, status: 'missing_order' }
	let last = { verified: false, status: 'unknown' }
	for (let i = 0; i < 8; i++) {
		try {
			const res = await checkWalletPay({ order_id: orderId })
			if (res && res.code === 200 && res.data && res.data.paid) {
				return { verified: true, status: 'paid' }
			}
			last = { verified: false, status: 'pending' }
		} catch (e) {
			last = { verified: false, status: 'error' }
		}
		if (i < 7) await new Promise((r) => setTimeout(r, 1500))
	}
	return last
}

/** 次数包回跳后在当前页验单 */
export async function pollAiPackPaid(orderId) {
	if (!orderId) return { verified: false, status: 'missing_order' }
	let last = { verified: false, status: 'unknown' }
	for (let i = 0; i < 8; i++) {
		try {
			const res = await checkAiPackPay({ order_id: orderId })
			if (res && res.code === 200 && res.data && res.data.paid) {
				return { verified: true, status: 'paid', data: res.data }
			}
			last = { verified: false, status: 'pending' }
		} catch (e) {
			last = { verified: false, status: 'error' }
		}
		if (i < 7) await new Promise((r) => setTimeout(r, 1500))
	}
	return last
}

/** 失败退费提示：按扣费通道区分文案 */
export function aiFeeRefundHint(via) {
	if (via === 'credit') return t('次数已退回')
	if (via === 'prepaid') return t('费用已原路退回支付账户')
	if (via === 'wallet') return t('资金已退回余额')
	return t('费用已按原支付方式退回')
}

/**
 * @param {'recognition'|'consultation'} aiType
 * @param {object} [pending] 支付成功后回跳用的上下文
 * @returns {Promise<'launched'|'alreadyPaid'|false>}
 */
export function payAiFeeWithStripe(aiType, pending = null) {
	if (stripePayInFlight) {
		uni.showToast({ icon: 'none', title: t('支付处理中') })
		return Promise.resolve(false)
	}
	stripePayInFlight = true
	uni.showLoading({ title: t('拉起支付'), mask: true })
	return startAiFeePay({
		type: aiType,
		platform: getPayPlatform()
	})
		.then((res) => {
			uni.hideLoading()
			if (!res || res.code !== 200) {
				stripePayInFlight = false
				uni.showToast({
					icon: 'none',
					title: (res && res.msg) || t('支付发起失败')
				})
				return false
			}
			const data = res.data || {}
			if (data.needPay === false) {
				stripePayInFlight = false
				// alreadyPaid：由调用方本页直接继续，不写 pending，避免下次误触发
				if (data.alreadyPaid) {
					return 'alreadyPaid'
				}
				return false
			}
			const orderId = data.orderId || data.order_id
			if (!orderId || (!data.clientSecret && !data.paymentIntent && !data.client_secret)) {
				stripePayInFlight = false
				uni.showToast({ icon: 'none', title: t('缺少支付参数') })
				return false
			}
			if (pending) setAiFeePending(pending)
			setStripePayMeta(orderId, {
				biz: 'ai_fee',
				aiType,
				amount: data.amount,
				fee: data.fee
			})
			launchStripePay(data, { orderId, biz: 'ai_fee', aiType })
			// PaymentSheet / 跳转后允许再次发起（取消场景）；成功由业务页内验单接管
			stripePayInFlight = false
			return 'launched'
		})
		.catch(() => {
			uni.hideLoading()
			stripePayInFlight = false
			uni.showToast({ icon: 'none', title: t('支付发起失败') })
			return false
		})
}

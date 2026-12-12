/**
 * App WebView 内 H5 支付完成后通知原生（关 WebView → App 结果页）
 * 双通道：uni.postMessage + pawfam://pay-done Scheme
 */
import { claimPayResultNav, handoffAiPayReturn } from '@/utils/pay.js'

export const PAY_DONE_SCHEME = 'pawfam://pay-done'

/**
 * @param {{ orderId?: string, status?: 'success'|'fail' }} payload
 */
export function notifyAppPayDone(payload = {}) {
	const orderId = payload.orderId != null ? String(payload.orderId) : ''
	const status = payload.status === 'fail' ? 'fail' : 'success'
	const data = {
		type: 'stripePayDone',
		orderId,
		status
	}

	try {
		uni.postMessage({ data })
	} catch (e) {}

	try {
		if (typeof window !== 'undefined') {
			window.parent && window.parent.postMessage(data, '*')
		}
	} catch (e) {}

	const q = `orderId=${encodeURIComponent(orderId)}&status=${encodeURIComponent(status)}`
	const scheme = `${PAY_DONE_SCHEME}?${q}`
	try {
		if (typeof window !== 'undefined') {
			window.location.href = scheme
		}
	} catch (e) {}

	return data
}

/**
 * 解析 App 收到的 deep link
 * @param {string} raw
 * @returns {{ orderId: string, status: 'success'|'fail' }|null}
 */
export function parsePayDoneScheme(raw) {
	if (!raw || typeof raw !== 'string') return null
	const s = raw.trim()
	if (s.indexOf('pawfam://pay-done') !== 0 && s.indexOf('pawfam://stripe') !== 0) {
		return null
	}
	try {
		const normalized = s.replace(/^pawfam:\/\//, 'https://pawfam.app/')
		const u = new URL(normalized)
		const orderId = u.searchParams.get('orderId') || u.searchParams.get('oid') || ''
		const redirectStatus = u.searchParams.get('redirect_status') || ''
		const paymentIntent = u.searchParams.get('payment_intent') || ''
		const status = u.searchParams.get('status') === 'fail' || redirectStatus === 'failed'
			? 'fail'
			: 'success'
		return { orderId, status, redirectStatus, paymentIntent }
	} catch (e) {
		const orderIdMatch = s.match(/[?&]orderId=([^&]*)/)
		const statusMatch = s.match(/[?&]status=([^&]*)/)
		const redirectMatch = s.match(/[?&]redirect_status=([^&]*)/)
		const intentMatch = s.match(/[?&]payment_intent=([^&]*)/)
		const redirectStatus = redirectMatch ? decodeURIComponent(redirectMatch[1]) : ''
		return {
			orderId: orderIdMatch ? decodeURIComponent(orderIdMatch[1]) : '',
			status: (statusMatch && statusMatch[1] === 'fail') || redirectStatus === 'failed' ? 'fail' : 'success',
			redirectStatus,
			paymentIntent: intentMatch ? decodeURIComponent(intentMatch[1]) : ''
		}
	}
}

/**
 * App 内跳转原生支付结果页（清掉 WebView 栈）
 * AI 费用 / 次数包留在业务页验单，不进 payResult。
 * @param {{ orderId?: string, status?: string }} opts
 */
export function openAppPayResult(opts = {}) {
	const orderId = opts.orderId != null ? String(opts.orderId) : ''
	const fail = opts.status === 'fail'
	if (handoffAiPayReturn({ orderId, status: fail ? 'fail' : 'success', biz: opts.biz || '' })) return
	if (!claimPayResultNav(orderId)) return
	const qs = []
	if (orderId) qs.push(`orderId=${encodeURIComponent(orderId)}`)
	if (opts.biz) qs.push(`biz=${encodeURIComponent(opts.biz)}`)
	if (fail) qs.push('hint=fail')
	const url = '/pages/mall/payResult' + (qs.length ? `?${qs.join('&')}` : '')
	uni.redirectTo({
		url,
		fail: () => {
			uni.reLaunch({ url })
		}
	})
}

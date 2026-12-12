/**
 * AI 页内验单：识别费 / 问诊费 / 次数包共用
 */
import {
	getStripePayMeta,
	clearStripePayMeta,
	takeAiPayReturn
} from '@/utils/pay.js'
import { clearAiFeePending, pollAiFeePaid, pollAiPackPaid } from '@/utils/aiFeePay.js'
import { t } from '@/locale/index.js'

/**
 * @param {object} opts
 * @param {'ai_fee'|'ai_pack'} opts.biz
 * @param {'recognition'|'consultation'|string} [opts.aiType]
 * @param {(result: object, orderId: string) => void} opts.onVerified
 * @param {(hint: string, extra?: object) => void} opts.onFailed
 * @param {() => void} [opts.onStart]
 * @param {object} [opts.owner] 页面实例，用于 _aiConfirming / _aiSettledOrderId
 */
export function handleAiPayReturn(opts) {
	const owner = opts.owner || {}
	if (owner._aiConfirming) {
		takeAiPayReturn()
		return
	}
	const flag = takeAiPayReturn()
	if (!flag) return
	if (opts.biz && flag.biz && flag.biz !== opts.biz) return
	if (opts.aiType && flag.aiType && flag.aiType !== opts.aiType) return

	const meta = getStripePayMeta() || {}
	const orderId = flag.orderId || meta.orderId || ''
	if (orderId && owner._aiSettledOrderId === orderId) return

	if (flag.status === 'fail') {
		if (opts.biz === 'ai_fee') clearAiFeePending()
		clearStripePayMeta()
		opts.onFailed && opts.onFailed(t('支付失败，请重试'), { status: 'fail', orderId })
		return
	}

	owner._aiConfirming = true
	opts.onStart && opts.onStart()

	const poll = opts.biz === 'ai_pack' ? pollAiPackPaid : pollAiFeePaid
	const finish = (result) => {
		owner._aiConfirming = false
		clearStripePayMeta()
		if (result && result.verified) {
			owner._aiSettledOrderId = orderId || ''
			if (opts.biz === 'ai_fee') clearAiFeePending()
			opts.onVerified && opts.onVerified(result, orderId)
			return
		}
		if (opts.biz === 'ai_fee' && (!result || result.status !== 'pending')) {
			clearAiFeePending()
		}
		const hint =
			result && result.status === 'pending'
				? t('支付尚未确认，请稍后重试')
				: t('支付失败，请重试')
		opts.onFailed && opts.onFailed(hint, { status: (result && result.status) || 'error', orderId, result })
	}

	if (!orderId) {
		finish({ verified: false, status: 'missing_order' })
		return
	}
	poll(orderId).then(finish).catch(() => finish({ verified: false, status: 'error' }))
}

/** Stripe GBP 底价提示（单价 < £0.30 时） */
export function stripeMinHint(fee) {
	const n = Number(fee)
	if (!Number.isFinite(n) || n <= 0 || n + 1e-9 >= 0.3) return ''
	return t('Stripe最低收款为£0.30，不足部分按£0.30收取')
}

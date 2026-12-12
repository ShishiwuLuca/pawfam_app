<script>
	import { preloadSession } from '@/stores/session.js'
	import '@/locale/index.js'
	import { setStripePayMeta, getStripePayMeta, getPayRoute, shouldIgnoreLatePayReturn } from '@/utils/pay.js'
	import { parsePayDoneScheme, openAppPayResult } from '@/utils/payBridge.js'

	let lastPayScheme = ''
	let payIntentBound = false

	function consumePayDeepLink() {
		// #ifdef APP-PLUS
		try {
			const args = plus.runtime.arguments
			if (!args || typeof args !== 'string') return
			if (args === lastPayScheme) return
			const parsed = parsePayDoneScheme(args)
			if (!parsed) return
			lastPayScheme = args
			try {
				plus.runtime.arguments = ''
			} catch (e) {}
			try {
				const wv = plus.webview.getWebviewById('pawfam-stripe-pay')
				if (wv) wv.close()
			} catch (e) {}
			const meta = getStripePayMeta() || {}
			const route = getPayRoute() || {}
			const orderId = parsed.orderId || meta.orderId || route.orderId || ''
			if (!orderId) return
			if (shouldIgnoreLatePayReturn(orderId)) return
			const biz = meta.biz || route.biz || ''
			setStripePayMeta(orderId, biz ? { biz } : {})
			// scheme 不带订单结果。redirect_status 在支付宝回跳里也不准，一律交给结果页向服务器验单
			openAppPayResult({ orderId, biz, status: 'success' })
		} catch (e) {}
		// #endif
	}

	function bindPayIntent() {
		// #ifdef APP-PLUS
		if (payIntentBound) return
		payIntentBound = true
		try {
			plus.globalEvent.addEventListener('newintent', () => {
				setTimeout(consumePayDeepLink, 50)
			})
		} catch (e) {}
		// #endif
	}

	export default {
		onLaunch: function() {
			preloadSession()
			bindPayIntent()
			consumePayDeepLink()
		},
		onShow: function() {
			consumePayDeepLink()
		},
		onHide: function() {}
	}
</script>

<style lang="scss">
	@import './styles/base.scss';
</style>

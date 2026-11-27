<script>
	import { preloadSession } from '@/stores/session.js'
	import '@/locale/index.js'
	import { setStripePayMeta, getStripePayMeta, notifyAiRecognitionReturn } from '@/utils/pay.js'
	import { parsePayDoneScheme, openAppPayResult } from '@/utils/payBridge.js'

	let lastPayScheme = ''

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
			const meta = getStripePayMeta()
			const orderId = parsed.orderId || meta.orderId || ''
			if (orderId) setStripePayMeta(orderId)
			const latest = getStripePayMeta()
			if (latest.biz === 'ai_fee' && latest.aiType === 'recognition') {
				notifyAiRecognitionReturn(orderId)
				return
			}
			openAppPayResult({ orderId, status: parsed.status })
		} catch (e) {}
		// #endif
	}

	export default {
		onLaunch: function() {
			preloadSession()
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

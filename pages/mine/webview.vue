<template>
	<view class="webview-page">
		<web-view
			v-if="url"
			:src="url"
			@message="onMessage"
			@onPostMessage="onMessage"
		></web-view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import config from '@/services/utils/config.js'
	import { setStripePayMeta, getStripePayMeta, takeStripePayWebviewUrl, handoffAiPayReturn } from '@/utils/pay.js'
	import { openAppPayResult } from '@/utils/payBridge.js'

	const ALLOWED_HOST_SUFFIXES = [
		'stripe.com',
		'stripecdn.com',
		'petplusunova.com',
		'petplusu.co.uk',
		'pawfam.com',
		'pawfam.app',
		'google.com',
		'googleapis.com'
	]

	function hostAllowed(hostname) {
		const host = String(hostname || '').toLowerCase()
		if (!host) return false
		return ALLOWED_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith('.' + suffix))
	}

	/** 不依赖 new URL，兼容部分 App JS 环境 */
	function parseHttpsHost(href) {
		const m = String(href || '').trim().match(/^https:\/\/([^\/\?#]+)/i)
		return m ? m[1].toLowerCase() : ''
	}

	function isTrustedPayUrl(href) {
		const s = String(href || '').trim()
		if (!/^https:\/\//i.test(s)) return false
		const host = parseHttpsHost(s)
		if (!hostAllowed(host)) return false
		const base = String(config.h5BaseUrl || '').replace(/\/$/, '').toLowerCase()
		if (base && s.toLowerCase().indexOf(base) === 0) return true
		return host === 'h5.petplusunova.com' || host.endsWith('.petplusunova.com')
	}

	export function sanitizeWebviewUrl(raw) {
		if (!raw || typeof raw !== 'string') return ''
		let href = raw.trim()
		if (!href) return ''
		if (
			(href.charAt(0) === '"' && href.charAt(href.length - 1) === '"') ||
			(href.charAt(0) === "'" && href.charAt(href.length - 1) === "'")
		) {
			href = href.slice(1, -1).trim()
		}
		if (/^(javascript|data|vbscript|file):/i.test(href)) return ''
		if (href.startsWith('//')) href = 'https:' + href
		if (!/^https:\/\//i.test(href)) return ''
		const host = parseHttpsHost(href)
		if (!hostAllowed(host)) return ''
		return href
	}

	export default {
		mixins: [i18n],
		data() {
			return {
				url: '',
				isPayWebview: false,
				_payHandled: false
			}
		},
		onLoad(option) {
			this.isPayWebview = !!(
				option &&
				(option.pay === '1' || option.pay === 1 || option.stripe === '1' || option.stripe === 1)
			)
			let raw = ''
			if (this.isPayWebview) {
				raw = takeStripePayWebviewUrl()
			}
			if (!raw) {
				try {
					raw = option.url ? JSON.parse(decodeURIComponent(option.url)) : ''
				} catch (e) {
					try {
						raw = option.url ? decodeURIComponent(option.url) : ''
					} catch (e2) {
						raw = option.url || ''
					}
				}
			}
			if (typeof raw !== 'string') raw = raw != null ? String(raw) : ''

			// 支付场景：信任本 App 写入的 H5 支付地址，避免 sanitize / URL API 误杀
			if (this.isPayWebview && isTrustedPayUrl(raw)) {
				this.url = raw.trim()
			} else {
				this.url = sanitizeWebviewUrl(raw)
			}

			if (!this.url) {
				uni.showToast({ icon: 'none', title: this.t('链接无效或不被允许') })
				setTimeout(() => {
					uni.navigateBack({ fail: () => uni.reLaunch({ url: '/pages/mall/orderList' }) })
				}, 800)
			}
		},
		methods: {
			onMessage(e) {
				const list = (e && e.detail && e.detail.data) || []
				const last = list.length ? list[list.length - 1] : null
				if (!last || last.type !== 'stripePayDone') return
				this.finishPay(last)
			},
			finishPay(payload) {
				if (this._payHandled) return
				this._payHandled = true
				const meta = getStripePayMeta()
				const orderId = (payload && payload.orderId) || meta.orderId || ''
				const status = payload && payload.status === 'fail' ? 'fail' : 'success'
				if (orderId) setStripePayMeta(orderId)
				if (handoffAiPayReturn({ orderId, status })) {
					uni.navigateBack({ fail: () => {} })
					return
				}
				openAppPayResult({ orderId, status })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.webview-page {
		min-height: 100vh;
		background: #fff;
	}
</style>

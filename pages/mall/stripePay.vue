<template>
	<!-- #ifdef H5 -->
	<view class="stripe-pay">
		<GlassNavbar ref="navbar" :title="t('确认支付')" />
		<view class="stripe-pay__body">
			<form id="payment-form">
				<div id="payment-element"></div>
			</form>
			<view class="stripe-pay__btn" :class="{ disabled: paying }" @click="confirmPay">{{ t('确认支付') }}</view>
			<text class="stripe-pay__tip">{{ t('支付由 Stripe 提供安全保障') }}</text>
		</view>
	</view>
	<!-- #endif -->
	<!-- #ifndef H5 -->
	<view class="stripe-pay">
		<GlassNavbar ref="navbar" :title="t('确认支付')" />
		<view class="stripe-pay__body stripe-pay__body--center">
			<text class="stripe-pay__tip">{{ t('请在浏览器中完成支付，或稍后在订单列表继续支付') }}</text>
			<view class="stripe-pay__btn" @click="goOrders">{{ t('查看订单') }}</view>
		</view>
	</view>
	<!-- #endif -->
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import config from '@/services/utils/config.js'
	import {
		takeStripeClientSecret,
		getStripePayMeta,
		setStripePayMeta,
		clearStripePayMeta,
		isAiPayMeta,
		notifyAiPayReturn
	} from '@/utils/pay.js'
	import { setAiFeeCheckoutPhase, clearAiFeePendingIfAbandoned, clearAiFeePending } from '@/utils/aiFeePay.js'
	import i18n from '@/locale/mixin.js'

	function loadStripeJs() {
		// #ifdef H5
		return new Promise((resolve, reject) => {
			if (typeof window !== 'undefined' && window.Stripe) {
				resolve(window.Stripe)
				return
			}
			const existed = document.querySelector('script[data-stripe]')
			if (existed) {
				existed.addEventListener('load', () => resolve(window.Stripe))
				existed.addEventListener('error', reject)
				return
			}
			const script = document.createElement('script')
			script.src = 'https://js.stripe.com/v3/'
			script.setAttribute('data-stripe', '1')
			script.onload = () => resolve(window.Stripe)
			script.onerror = reject
			document.head.appendChild(script)
		})
		// #endif
		// #ifndef H5
		return Promise.reject(new Error('Stripe Elements 仅支持 H5'))
		// #endif
	}

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				clientSecret: '',
				publishKey: '',
				orderId: '',
				fromApp: false,
				paying: false,
				ready: false,
				_stripe: null,
				_elements: null
			}
		},
		onLoad(option) {
			const meta = getStripePayMeta() || {}
			this.orderId =
				(option && (option.oid || option.orderId)) ||
				meta.orderId ||
				''
			this.fromApp = !!(option && (option.from === 'app' || option.embed === '1'))
			if (option && (option.biz || option.aiType)) {
				setStripePayMeta(this.orderId, {
					biz: option.biz || meta.biz || '',
					aiType: option.aiType || meta.aiType || ''
				})
			}

			// AI：3DS 回跳落本页，通知业务页后返回，不进 payResult
			const aiBounce = !!(option && (option.aiBounce === '1' || option.aiBounce === 1))
			const redirectFailed = option && option.redirect_status === 'failed'
			const redirectOk = option && option.redirect_status === 'succeeded'
			const hintFail = option && (option.hint === 'fail' || option.status === 'fail')
			if (aiBounce || redirectOk || redirectFailed) {
				const latest = getStripePayMeta() || {}
				if (isAiPayMeta(latest) || aiBounce) {
					const fail = !!(hintFail || redirectFailed)
					if (fail) clearAiFeePending()
					notifyAiPayReturn({
						orderId: this.orderId || latest.orderId || '',
						status: fail ? 'fail' : 'success',
						biz: option.biz || latest.biz || '',
						aiType: option.aiType || latest.aiType || ''
					})
					this._aiBounced = true
					setTimeout(() => {
						uni.navigateBack({
							fail: () => uni.reLaunch({ url: '/pages/index/index' })
						})
					}, 80)
					return
				}
			}

			const fromQuery = (option && (option.cs || option.clientSecret)) || ''
			this.clientSecret = fromQuery || takeStripeClientSecret()
			this.publishKey =
				(option && (option.pk || option.publishKey || option.publishableKey)) ||
				meta.publishKey ||
				config.stripePublishableKey ||
				''
			if (this.orderId || this.publishKey) {
				setStripePayMeta(this.orderId, this.publishKey ? { publishKey: this.publishKey } : {})
			}
		},
		onUnload() {
			this._stripe = null
			this._elements = null
			// 未点确认就离开：清掉未支付暂存。已提交（含 3DS 跳转）保留到验单
			if (!this._aiBounced) clearAiFeePendingIfAbandoned()
		},
		onReady() {
			// #ifdef H5
			if (this._aiBounced) return
			if (!this.clientSecret) {
				uni.showToast({ icon: 'none', title: this.t('缺少支付参数') })
				return
			}
			this.initStripe()
			// #endif
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			isAiBiz() {
				return isAiPayMeta(getStripePayMeta() || {})
			},
			resultPath(extra = {}) {
				const meta = getStripePayMeta() || {}
				// AI 3DS：回到本页再 bounce，避免进 payResult
				if (isAiPayMeta(meta)) {
					const q = ['aiBounce=1']
					if (this.orderId) q.push(`orderId=${encodeURIComponent(this.orderId)}`)
					if (meta.biz) q.push(`biz=${encodeURIComponent(meta.biz)}`)
					if (meta.aiType) q.push(`aiType=${encodeURIComponent(meta.aiType)}`)
					Object.keys(extra).forEach((k) => {
						if (extra[k] != null && extra[k] !== '') {
							q.push(`${k}=${encodeURIComponent(extra[k])}`)
						}
					})
					return '/pages/mall/stripePay?' + q.join('&')
				}
				const base = this.fromApp ? '/pages/mall/payBridge' : '/pages/mall/payResult'
				const q = []
				if (this.orderId) q.push(`orderId=${encodeURIComponent(this.orderId)}`)
				const biz = meta.biz || ''
				const aiType = meta.aiType || ''
				if (biz) q.push(`biz=${encodeURIComponent(biz)}`)
				if (aiType) q.push(`aiType=${encodeURIComponent(aiType)}`)
				if (this.fromApp) q.push('from=app')
				Object.keys(extra).forEach((k) => {
					if (extra[k] != null && extra[k] !== '') {
						q.push(`${k}=${encodeURIComponent(extra[k])}`)
					}
				})
				return base + (q.length ? `?${q.join('&')}` : '')
			},
			leavePay(extra = {}) {
				const meta = getStripePayMeta() || {}
				if (isAiPayMeta(meta)) {
					const fail = extra.hint === 'fail' || extra.status === 'fail'
					if (fail) clearAiFeePending()
					notifyAiPayReturn({
						orderId: this.orderId || meta.orderId || '',
						status: fail ? 'fail' : 'success',
						biz: meta.biz,
						aiType: meta.aiType
					})
					uni.navigateBack({
						fail: () => {
							uni.redirectTo({ url: this.resultPath({ ...extra, aiBounce: '1' }) })
						}
					})
					return
				}
				const url = this.resultPath(extra)
				if (meta.biz === 'sitter') {
					uni.reLaunch({ url })
					return
				}
				uni.redirectTo({ url })
			},
			goOrders() {
				const meta = getStripePayMeta() || {}
				clearStripePayMeta()
				if (isAiPayMeta(meta)) {
					clearAiFeePending()
					notifyAiPayReturn({
						orderId: this.orderId || meta.orderId || '',
						status: 'fail',
						biz: meta.biz,
						aiType: meta.aiType
					})
					uni.navigateBack({
						fail: () => uni.reLaunch({ url: '/pages/index/index' })
					})
					return
				}
				if (meta.biz === 'sitter') {
					uni.showToast({ icon: 'none', title: this.t('已取消支付') })
					setTimeout(() => {
						uni.navigateBack({
							fail: () => uni.reLaunch({ url: '/pages/index/index' })
						})
					}, 400)
					return
				}
				uni.redirectTo({ url: '/pages/mall/orderList' })
			},
			async initStripe() {
				uni.showLoading({ title: this.t('加载支付组件'), mask: true })
				try {
					const StripeCtor = await loadStripeJs()
					// 优先用 startPay 返回的公钥（与创建 PaymentIntent 的 sk 同账户）
					const pk = this.publishKey || config.stripePublishableKey
					if (!pk) {
						uni.showToast({ icon: 'none', title: this.t('支付配置缺失') })
						return
					}
					this._stripe = StripeCtor(pk)
					this._elements = this._stripe.elements({
						appearance: { theme: 'stripe' },
						clientSecret: this.clientSecret
					})
					const paymentElement = this._elements.create('payment', { layout: 'tabs' })
					paymentElement.mount('#payment-element')
					this.ready = true
				} catch (e) {
					uni.showToast({ icon: 'none', title: this.t('支付组件加载失败') })
				} finally {
					uni.hideLoading()
				}
			},
			async confirmPay() {
				// #ifdef H5
				if (!this.ready || !this._stripe || !this._elements || this.paying) return
				this.paying = true
				setAiFeeCheckoutPhase('confirming')
				uni.showLoading({ title: this.t('支付处理中'), mask: true })
				const returnUrl = `${window.location.origin}${window.location.pathname}#${this.resultPath()}`
				try {
					const { error } = await this._stripe.confirmPayment({
						elements: this._elements,
						confirmParams: {
							return_url: returnUrl
						},
						redirect: 'if_required'
					})
					uni.hideLoading()
					this.paying = false
					if (error) {
						setAiFeeCheckoutPhase('checkout')
						uni.showToast({
							icon: 'none',
							title: error.message || this.t('支付失败')
						})
						if (error.type !== 'card_error' && error.type !== 'validation_error') {
							this.leavePay({ hint: 'fail', status: 'fail' })
						}
						return
					}
					// 卡支付等无需跳转：AI 回业务页验单，其它进结果页
					this.leavePay({ status: 'success' })
				} catch (e) {
					uni.hideLoading()
					this.paying = false
					setAiFeeCheckoutPhase('checkout')
					uni.showToast({ icon: 'none', title: this.t('支付异常') })
				}
				// #endif
			}
		}
	}
</script>

<style lang="scss" scoped>
	.stripe-pay {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;

		&__body {
			padding: 40rpx $page-padding-x 80rpx;

			&--center {
				display: flex;
				flex-direction: column;
				align-items: center;
				padding-top: 120rpx;
			}
		}

		&__btn {
			margin-top: 60rpx;
			@include paw-btn-primary;
			width: 100%;
			border-radius: $paw-radius-pill;

			&.disabled {
				opacity: 0.6;
			}
		}

		&__tip {
			display: block;
			margin-top: 28rpx;
			text-align: center;
			font-size: 24rpx;
			color: $paw-text-muted;
			line-height: 1.5;
			padding: 0 40rpx;
		}
	}

	#payment-form,
	#payment-element {
		width: 100%;
		min-height: 120rpx;
	}
</style>

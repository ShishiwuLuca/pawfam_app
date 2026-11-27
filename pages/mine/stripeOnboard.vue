<template>
	<view class="embed">
		<GlassNavbar ref="navbar" :title="t('完善收款账户')" :fallback-url="'/pages/mine/wallet'" />

		<!-- 步骤 1：邮箱（仅新建账户时需要） -->
		<view v-if="!webviewSrc" class="form" :style="formSafeStyle">
			<text class="form__desc">{{ t('填写邮箱后进入安全开户流程') }}</text>
			<AppInput :label="t('邮箱')" v-model="email" :placeholder="t('请输入邮箱')" />
			<view class="form__btn" :class="{ disabled: submitting }" @click="startEmbed">{{ t('开始开户') }}</view>
		</view>

		<!-- 步骤 2：托管开户页；完成回跳由 overrideUrlLoading 拦截，不加载 H5 -->
		<web-view
			v-else
			class="embed__web"
			:src="webviewSrc"
			@message="onWebMessage"
			@onPostMessage="onWebMessage"
		/>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppInput from '@/components/AppInput/AppInput.vue'
	import i18n from '@/locale/mixin.js'
	import { stripeEmbedStart } from '@/services/utils/request.js'

	const RETURN_HOST_MARKERS = [
		'petplusunova.com',
		'petplusu.com',
		'petplusu.co.uk',
		'pawfam.com',
		'pawfam.app'
	]

	export default {
		components: { GlassNavbar, AppInput },
		mixins: [i18n],
		data() {
			return {
				email: '',
				submitting: false,
				webviewSrc: '',
				_exited: false,
				_urlWatchTimer: null,
				_urlWatchBound: false,
				statusBarHeight: 20,
				navBarHeight: 44,
				safeBottom: 0
			}
		},
		computed: {
			navTotalHeight() {
				return this.statusBarHeight + this.navBarHeight
			},
			formSafeStyle() {
				return {
					paddingBottom: `calc(48rpx + ${this.safeBottom}px)`
				}
			}
		},
		created() {
			this.readSafeInsets()
		},
		onLoad(option) {
			if (option && option.email) {
				try {
					this.email = decodeURIComponent(option.email)
				} catch (e) {
					this.email = option.email
				}
			}
			if (option && (option.resume === '1' || option.resume === 1)) {
				this.startEmbed({ allowEmptyEmail: true })
			}
		},
		onReady() {
			this.readSafeInsets()
			this.syncNavMetrics()
			this.bindHostedUrlWatch()
		},
		onUnload() {
			this.clearUrlWatch()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			readSafeInsets() {
				try {
					const sys = uni.getSystemInfoSync() || {}
					// #ifdef H5
					this.statusBarHeight = 0
					this.safeBottom = 0
					// #endif
					// #ifndef H5
					this.statusBarHeight = sys.statusBarHeight || 20
					const insets = sys.safeAreaInsets || {}
					if (typeof insets.bottom === 'number' && insets.bottom > 0) {
						this.safeBottom = insets.bottom
					} else if (sys.safeArea && typeof sys.screenHeight === 'number') {
						this.safeBottom = Math.max(0, sys.screenHeight - sys.safeArea.bottom)
					} else {
						this.safeBottom = 0
					}
					// #endif
					this.navBarHeight = 44
				} catch (e) {}
			},
			syncNavMetrics() {
				try {
					const nav = this.$refs.navbar
					if (!nav) return
					if (typeof nav.statusBarHeight === 'number') this.statusBarHeight = nav.statusBarHeight
					if (typeof nav.barHeight === 'number') this.navBarHeight = nav.barHeight
				} catch (e) {}
			},
			applyWebviewSafeArea(wv) {
				// #ifdef APP-PLUS
				try {
					const target = wv || this.getChildWebview()
					if (!target || typeof target.setStyle !== 'function') return false
					const sys = uni.getSystemInfoSync() || {}
					const winH = sys.windowHeight || sys.screenHeight || 0
					const top = this.navTotalHeight || (this.statusBarHeight + this.navBarHeight)
					const bottom = this.safeBottom || 0
					const height = Math.max(120, winH - top - bottom)
					target.setStyle({
						top: top + 'px',
						bottom: bottom + 'px',
						height: height + 'px'
					})
					return true
				} catch (e) {
					return false
				}
				// #endif
				// #ifndef APP-PLUS
				return false
				// #endif
			},
			getChildWebview() {
				try {
					const pages = getCurrentPages()
					const page = pages[pages.length - 1]
					if (!page || typeof page.$getAppWebview !== 'function') return null
					const current = page.$getAppWebview()
					const kids = current && current.children ? current.children() : []
					return (kids && kids[0]) || null
				} catch (e) {
					return null
				}
			},
			/** 离开 Stripe 域名回到自家站点 = 开户结束/刷新回调，应关掉 WebView */
			isReturnUrl(url) {
				const u = String(url || '').toLowerCase()
				if (!u || u === 'about:blank') return false
				if (u.indexOf('stripe.com') !== -1 || u.indexOf('stripecdn.com') !== -1) return false
				if (u.indexOf('stripe_connect=') !== -1) return true
				if (u.indexOf('pages/mine/wallet') !== -1) return true
				return RETURN_HOST_MARKERS.some((host) => u.indexOf(host) !== -1)
			},
			readWebviewUrl(wv) {
				try {
					if (typeof wv.getURL === 'function') {
						const u = wv.getURL()
						if (typeof u === 'string') return u
					}
				} catch (e) {}
				return ''
			},
			clearUrlWatch() {
				if (this._urlWatchTimer) {
					clearInterval(this._urlWatchTimer)
					this._urlWatchTimer = null
				}
				this._urlWatchBound = false
			},
			bindHostedUrlWatch() {
				// #ifdef APP-PLUS
				const tryBind = () => {
					try {
						const wv = this.getChildWebview()
						if (!wv) return false
						this.applyWebviewSafeArea(wv)
						if (this._urlWatchBound) return true
						this._urlWatchBound = true

						const onNav = (e) => {
							const url = (e && (e.url || e.newURL || e.href)) || ''
							if (this.isReturnUrl(url)) this.finishAndBack(wv)
						}

						// 关键：在加载自家回跳 URL 之前拦截，避免 WebView 再打开一遍 H5
						if (typeof wv.overrideUrlLoading === 'function') {
							wv.overrideUrlLoading(
								{
									mode: 'reject',
									match: '.*(petplusunova\\.com|petplusu\\.com|petplusu\\.co\\.uk|pawfam\\.com|pawfam\\.app).*'
								},
								(e) => {
									const url = (e && e.url) || ''
									if (this.isReturnUrl(url) || url) this.finishAndBack(wv)
								}
							)
						}

						wv.addEventListener('redirect', onNav)
						wv.addEventListener('loading', onNav)
						if (this._urlWatchTimer) clearInterval(this._urlWatchTimer)
						this._urlWatchTimer = setInterval(() => {
							const url = this.readWebviewUrl(wv)
							if (this.isReturnUrl(url)) this.finishAndBack(wv)
						}, 500)
						return true
					} catch (e) {
						this._urlWatchBound = false
						return false
					}
				}
				if (!tryBind()) {
					setTimeout(() => tryBind(), 400)
					setTimeout(() => tryBind(), 1200)
				}
				// #endif
			},
			startEmbed(opts) {
				if (this.submitting) return
				const allowEmpty = !!(opts && opts.allowEmptyEmail)
				const email = (this.email || '').trim()
				if (!allowEmpty) {
					if (!email) {
						return uni.showToast({ icon: 'none', title: this.t('请输入邮箱') })
					}
					if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
						return uni.showToast({ icon: 'none', title: this.t('邮箱格式不正确') })
					}
				}
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				this.clearUrlWatch()
				stripeEmbedStart(email ? { email } : {})
					.then((res) => {
						uni.hideLoading()
						this.submitting = false
						if (res.code !== 200 || !res.data) {
							return uni.showToast({ icon: 'none', title: res.msg || this.t('注册失败') })
						}
						const url = res.data.onboardingUrl || ''
						if (!url) {
							return uni.showToast({ icon: 'none', title: this.t('开户失败') })
						}
						this._exited = false
						this.webviewSrc = url
						this.$nextTick(() => {
							this.syncNavMetrics()
							this.bindHostedUrlWatch()
							setTimeout(() => this.applyWebviewSafeArea(), 300)
							setTimeout(() => this.applyWebviewSafeArea(), 800)
						})
					})
					.catch(() => {
						uni.hideLoading()
						this.submitting = false
					})
			},
			onWebMessage(e) {
				const list = (e && e.detail && e.detail.data) || []
				const last = list.length ? list[list.length - 1] : null
				if (!last) return
				if (last.type === 'stripeOnboardError') {
					uni.showToast({ icon: 'none', title: last.message || this.t('开户失败') })
					return
				}
				if (last.type === 'stripeOnboardExit') {
					this.finishAndBack()
				}
			},
			finishAndBack(wv) {
				if (this._exited) return
				this._exited = true
				this.clearUrlWatch()
				try {
					const target = wv || this.getChildWebview()
					if (target) {
						if (typeof target.stop === 'function') target.stop()
						if (typeof target.hide === 'function') target.hide()
					}
				} catch (e) {}
				this.webviewSrc = ''
				uni.showToast({ icon: 'success', title: this.t('已返回钱包') })
				setTimeout(() => {
					uni.redirectTo({
						url: '/pages/mine/wallet',
						fail: () => {
							uni.reLaunch({ url: '/pages/mine/wallet' })
						}
					})
				}, 300)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.embed {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;
	}

	.form {
		padding: 32rpx $page-padding-x 48rpx;
		box-sizing: border-box;

		&__desc {
			display: block;
			margin-bottom: 24rpx;
			font-size: 26rpx;
			line-height: 1.5;
			color: $paw-text-muted;
		}

		&__btn {
			margin-top: 40rpx;
			height: 88rpx;
			border-radius: 999rpx;
			background: $paw-gradient-brand;
			color: #fff;
			font-size: 30rpx;
			font-weight: 600;
			display: flex;
			align-items: center;
			justify-content: center;

			&.disabled {
				opacity: 0.6;
			}
		}
	}

	.embed__web {
		width: 100%;
		height: calc(100vh - 88px - env(safe-area-inset-bottom));
		height: calc(100vh - 88px - constant(safe-area-inset-bottom));
	}
</style>

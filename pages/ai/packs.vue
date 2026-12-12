<template>
	<view class="page">
		<GlassNavbar ref="navbar" :title="t('次数包')" />
		<view class="hero">
			<text class="hero__kicker">{{ t('剩余次数') }}</text>
			<view class="hero__row">
				<view class="hero__stat">
					<text class="hero__num">{{ balanceConsultation }}</text>
					<text class="hero__label">{{ t('问诊次数') }}</text>
				</view>
				<view class="hero__line"></view>
				<view class="hero__stat">
					<text class="hero__num">{{ balanceRecognition }}</text>
					<text class="hero__label">{{ t('识别次数') }}</text>
				</view>
			</view>
			<text class="hero__note">{{ t('问诊次数仅用于 AI 问诊') }} · {{ t('识别次数用于品种、情绪和健康识别') }}</text>
		</view>

		<view v-if="payChecking" class="checking">{{ t('正在确认支付结果') }}…</view>

		<view v-if="guestMode" class="guest" @click="goLogin">
			<text>{{ t('请先登录账号后再购买次数') }}</text>
			<text class="guest__go">{{ t('去登录') }}</text>
		</view>

		<view class="list-title">{{ t('选择套餐') }}</view>
		<view v-if="!loading && packs.length === 0" class="empty">{{ t('暂无在售套餐') }}</view>
		<view v-for="item in packs" :key="item.id" class="pack">
			<view class="pack__top">
				<text class="pack__name">{{ localizedName(item) }}</text>
				<view class="pack__prices">
					<text class="pack__price">£{{ money(item.price) }}</text>
					<text v-if="showOriginal(item)" class="pack__origin">£{{ money(item.originalPrice != null ? item.originalPrice : item.original_price) }}</text>
				</view>
			</view>
			<view class="pack__chips">
				<text v-if="countOf(item, 'consultation') > 0" class="pack__chip">{{ t('问诊次数') }} {{ countOf(item, 'consultation') }}</text>
				<text v-if="countOf(item, 'recognition') > 0" class="pack__chip">{{ t('识别次数') }} {{ countOf(item, 'recognition') }}</text>
			</view>
			<view class="pack__btn" :class="{ disabled: buyingId === item.id || payChecking }" @click="buy(item)">
				{{ Number(item.price) > 0 ? t('立即购买') : t('免费领取') }}
			</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { aiPacks, startAiPackPay } from '@/services/api/mall.js'
	import { launchStripePay, getPayPlatform, setStripePayMeta, AI_PAY_RETURN_EVENT } from '@/utils/pay.js'
	import { invalidateUser } from '@/stores/session.js'
	import { handleAiPayReturn } from '@/utils/aiPayConfirm.js'
	import { isGuestSession } from '@/utils/guest.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				packs: [],
				loading: true,
				buyingId: 0,
				guestMode: false,
				balanceRecognition: 0,
				balanceConsultation: 0,
				pageType: '',
				payChecking: false
			}
		},
		onLoad(options) {
			const type = options && options.type ? String(options.type) : ''
			this.pageType = type === 'consultation' ? 'consultation' : type === 'recognition' ? 'recognition' : ''
			if (options && (options.paid === '1' || options.paid === 1)) {
				this._paidToast = true
			}
			this._onAiPayReturn = () => this.onAiPayFinished()
			uni.$on(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
		},
		onShow() {
			this.guestMode = isGuestSession()
			this.buyingId = 0
			this.onAiPayFinished()
			this.load()
		},
		onUnload() {
			if (this._onAiPayReturn) uni.$off(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			money(v) {
				const n = Number(v)
				return Number.isFinite(n) ? n.toFixed(2) : '0.00'
			},
			countOf(item, kind) {
				if (!item) return 0
				if (kind === 'consultation') {
					const n = item.consultationTimes != null ? item.consultationTimes : item.consultation_times
					return Number(n) || 0
				}
				const n = item.recognitionTimes != null ? item.recognitionTimes : item.recognition_times
				return Number(n) || 0
			},
			showOriginal(item) {
				const origin = Number(item.originalPrice != null ? item.originalPrice : item.original_price)
				const price = Number(item.price) || 0
				return origin > price
			},
			applyBalances(data) {
				const rec = data && (data.balanceRecognition != null ? data.balanceRecognition : data.balance_recognition)
				const con = data && (data.balanceConsultation != null ? data.balanceConsultation : data.balance_consultation)
				if (rec != null) this.balanceRecognition = Number(rec) || 0
				if (con != null) this.balanceConsultation = Number(con) || 0
			},
			load() {
				this.loading = true
				uni.showLoading({ title: this.t('加载中'), mask: true })
				aiPacks({}).then((res) => {
					this.loading = false
					uni.hideLoading()
					if (!res || res.code !== 200) {
						uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('加载失败') })
						return
					}
					const data = res.data || {}
					this.packs = Array.isArray(data.list) ? data.list : []
					this.applyBalances(data)
					if (this._paidToast) {
						this._paidToast = false
						uni.showToast({ icon: 'none', title: this.t('次数已到账') })
					}
				}).catch(() => {
					this.loading = false
					uni.hideLoading()
				})
			},
			goLogin() {
				uni.navigateTo({ url: '/pages/login/login' })
			},
			onAiPayFinished() {
				handleAiPayReturn({
					owner: this,
					biz: 'ai_pack',
					onStart: () => {
						this.payChecking = true
						this.buyingId = 0
					},
					onVerified: (result) => {
						this.payChecking = false
						invalidateUser()
						if (result && result.data) this.applyBalances(result.data)
						uni.showToast({ icon: 'none', title: this.t('次数已到账') })
						this.load()
						const pages = getCurrentPages()
						if (pages.length > 1) {
							setTimeout(() => {
								uni.navigateBack({ fail: () => {} })
							}, 500)
						}
					},
					onFailed: (hint) => {
						this.payChecking = false
						this.buyingId = 0
						uni.showToast({ icon: 'none', title: hint })
					}
				})
			},
			buy(item) {
				if (this.guestMode || !uni.getStorageSync('PawFamToken')) {
					this.goLogin()
					return
				}
				if (!item || this.buyingId || this.payChecking) return
				this.buyingId = item.id
				uni.showLoading({ title: this.t('拉起支付'), mask: true })
				startAiPackPay({
					pack_id: item.id,
					platform: getPayPlatform()
				}).then((res) => {
					uni.hideLoading()
					if (!res || res.code !== 200) {
						this.buyingId = 0
						uni.showToast({
							icon: 'none',
							title: (res && res.msg) || this.t('支付发起失败')
						})
						return
					}
					const data = res.data || {}
					if (data.needPay === false) {
						this.buyingId = 0
						invalidateUser()
						this.applyBalances(data)
						uni.showToast({ icon: 'none', title: this.t('次数已到账') })
						this.load()
						const pages = getCurrentPages()
						if (pages.length > 1) {
							setTimeout(() => uni.navigateBack({ fail: () => {} }), 400)
						}
						return
					}
					const orderId = data.orderId || data.order_id
					if (!orderId || (!data.clientSecret && !data.paymentIntent && !data.client_secret)) {
						this.buyingId = 0
						uni.showToast({ icon: 'none', title: this.t('缺少支付参数') })
						return
					}
					const aiType = this.pageType || 'recognition'
					setStripePayMeta(orderId, {
						biz: 'ai_pack',
						aiType,
						amount: data.amount
					})
					launchStripePay(data, { orderId, biz: 'ai_pack', aiType })
					this.buyingId = 0
				}).catch(() => {
					uni.hideLoading()
					this.buyingId = 0
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		min-height: 100vh;
		background: #f4faff;
		padding: 16rpx 32rpx 80rpx;
		box-sizing: border-box;
	}

	.hero {
		padding: 36rpx 32rpx 32rpx;
		border-radius: 28rpx;
		background: linear-gradient(160deg, #1eb3ff 0%, #0a9ae6 100%);
		box-shadow: 0 16rpx 36rpx rgba(30, 179, 255, 0.22);

		&__kicker {
			display: block;
			color: rgba(255, 255, 255, 0.86);
			font-size: 24rpx;
		}

		&__row {
			display: flex;
			align-items: center;
			margin-top: 20rpx;
		}

		&__stat {
			flex: 1;
		}

		&__num {
			display: block;
			color: #fff;
			font-size: 56rpx;
			font-weight: 700;
			line-height: 1;
		}

		&__label {
			display: block;
			margin-top: 10rpx;
			color: rgba(255, 255, 255, 0.9);
			font-size: 24rpx;
		}

		&__line {
			width: 2rpx;
			height: 64rpx;
			background: rgba(255, 255, 255, 0.28);
			margin: 0 12rpx;
		}

		&__note {
			display: block;
			margin-top: 20rpx;
			color: rgba(255, 255, 255, 0.82);
			font-size: 22rpx;
			line-height: 1.4;
		}
	}

	.checking {
		margin-top: 24rpx;
		padding: 24rpx;
		text-align: center;
		color: #5b6b7c;
		font-size: 26rpx;
	}

	.guest {
		margin-top: 24rpx;
		padding: 28rpx;
		border-radius: 20rpx;
		background: #fff;
		display: flex;
		justify-content: space-between;
		align-items: center;
		color: #1a2b3a;
		font-size: 26rpx;

		&__go {
			color: #1eb3ff;
			font-weight: 600;
		}
	}

	.list-title {
		margin: 36rpx 0 16rpx;
		font-size: 30rpx;
		font-weight: 700;
		color: #1a2b3a;
	}

	.empty {
		padding: 48rpx 0;
		text-align: center;
		color: #8a97a5;
		font-size: 26rpx;
	}

	.pack {
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 8rpx 24rpx rgba(26, 43, 58, 0.04);

		&__top {
			display: flex;
			justify-content: space-between;
			align-items: flex-start;
			gap: 16rpx;
		}

		&__name {
			flex: 1;
			font-size: 30rpx;
			font-weight: 700;
			color: #1a2b3a;
		}

		&__prices {
			text-align: right;
		}

		&__price {
			display: block;
			font-size: 34rpx;
			font-weight: 700;
			color: #1eb3ff;
		}

		&__origin {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: #9aa6b2;
			text-decoration: line-through;
		}

		&__chips {
			display: flex;
			flex-wrap: wrap;
			gap: 12rpx;
			margin-top: 18rpx;
		}

		&__chip {
			padding: 8rpx 16rpx;
			border-radius: 999rpx;
			background: #eaf7ff;
			color: #0a9ae6;
			font-size: 22rpx;
		}

		&__btn {
			margin-top: 24rpx;
			height: 80rpx;
			border-radius: 999rpx;
			background: #1eb3ff;
			color: #fff;
			font-size: 28rpx;
			font-weight: 600;
			display: flex;
			align-items: center;
			justify-content: center;

			&.disabled {
				opacity: 0.55;
			}
		}
	}
</style>

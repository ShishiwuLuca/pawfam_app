<template>
	<view class="paysuccess">
		<GlassNavbar ref="navbar" :title="t('支付结果')" />
		<view v-if="checking" class="paysuccess__checking">
			<text class="paysuccess__desc">{{ t('正在确认支付结果') }}…</text>
		</view>
		<template v-else>
			<image
				class="paysuccess__img"
				:src="type === 'success' ? '/static/kong/payok.png' : '/static/kong/payfail.png'"
				mode="widthFix"
			></image>
			<text class="paysuccess__tit">{{ type === 'success' ? t('支付成功') : t('支付失败') }}</text>
			<text class="paysuccess__desc">{{ resultDesc }}</text>
		</template>
		<view class="paysuccess__btns" v-if="!checking">
			<view class="paysuccess__btn" @click="primaryAction">{{ primaryBtnText }}</view>
			<view class="paysuccess__btn paysuccess__btn--ghost" @click="goIndex">{{ t('返回首页') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { verifyMallOrderPaid, checkWalletPay } from '@/services/api/mall.js'
	import { userSitterOrderList } from '@/services/utils/request.js'
	import { getStripePayMeta, clearStripePayMeta, setStripePayMeta } from '@/utils/pay.js'
	import { invalidateUser } from '@/stores/session.js'
	import { clearAiFeePending, markAiFeePendingPaid } from '@/utils/aiFeePay.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				type: 'fail',
				checking: true,
				verifyStatus: '',
				orderIdFromQuery: '',
				biz: '',
				aiType: ''
			}
		},
		computed: {
			isAiFee() {
				return this.biz === 'ai_fee'
			},
			isSitterOrder() {
				return this.biz === 'sitter'
			},
			resultDesc() {
				if (this.type === 'success') {
					if (this.isAiFee) {
						return this.t('支付成功，可继续使用 AI 服务')
					}
					if (this.isSitterOrder) {
						return this.t('订单已提交，可在任务委托中查看')
					}
					return this.t('订单已提交，可在商城订单中查看')
				}
				if (this.verifyStatus === 'pending') {
					return this.isAiFee
						? this.t('支付尚未确认，请稍后重试')
						: this.t('支付尚未确认，请稍后在订单列表查看或重新支付')
				}
				return this.isAiFee
					? this.t('支付失败，请重试')
					: this.t('请返回订单列表重新支付')
			},
			primaryBtnText() {
				if (this.isAiFee) {
					return this.type === 'success' ? this.t('继续使用') : this.t('返回')
				}
				return this.t('查看订单')
			}
		},
		onLoad(option) {
			this.orderIdFromQuery = (option && (option.orderId || option.oid)) || ''
			const meta = getStripePayMeta()
			this.biz = (option && option.biz) || meta.biz || ''
			this.aiType = (option && option.aiType) || meta.aiType || ''
			if (this.orderIdFromQuery) {
				setStripePayMeta(this.orderIdFromQuery, {
					biz: this.biz,
					aiType: this.aiType
				})
			}

			// App WebView 误入结果页：不调需登录接口，直接桥接回 App
			const fromApp = option && (option.from === 'app' || option.embed === '1')
			if (fromApp) {
				uni.redirectTo({
					url:
						'/pages/mall/payBridge?from=app' +
						(this.orderIdFromQuery
							? `&orderId=${encodeURIComponent(this.orderIdFromQuery)}`
							: '') +
						(option.hint === 'fail' || option.redirect_status === 'failed'
							? '&hint=fail&status=fail'
							: '')
				})
				return
			}

			const hintFail = option.hint === 'fail' || option.type === 'fail'
			const redirectFailed = option.redirect_status === 'failed'
			if (hintFail || redirectFailed) {
				this.type = 'fail'
				this.checking = false
				clearStripePayMeta()
				if (this.isAiFee) clearAiFeePending()
				return
			}

			// WebView 内无 Token 时禁止验单，避免 401 跳登录
			const token = uni.getStorageSync('PawFamToken')
			if (!token) {
				this.type = 'fail'
				this.verifyStatus = 'pending'
				this.checking = false
				return
			}

			this.confirmWithServer()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			async verifySitterOrderPaid(orderId) {
				const match = (res) => {
					const list = (res && res.data && res.data.list) || []
					return list.some((item) => item && String(item.id) === String(orderId))
				}
				try {
					const paidRes = await userSitterOrderList({ page: 1, size: 20, status: 2 })
					if (paidRes && paidRes.code === 200 && match(paidRes)) {
						return { verified: true, status: 'paid' }
					}
					const pendingRes = await userSitterOrderList({ page: 1, size: 20, status: 1 })
					if (pendingRes && pendingRes.code === 200 && match(pendingRes)) {
						return { verified: false, status: 'pending' }
					}
					return { verified: false, status: 'unknown' }
				} catch (e) {
					return { verified: false, status: 'error' }
				}
			},
			async verifyAiFeePay(orderId) {
				try {
					const res = await checkWalletPay({ order_id: orderId })
					if (res && res.code === 200 && res.data && res.data.paid) {
						return { verified: true, status: 'paid' }
					}
					return { verified: false, status: 'pending' }
				} catch (e) {
					return { verified: false, status: 'error' }
				}
			},
			async confirmWithServer() {
				this.checking = true
				const meta = getStripePayMeta()
				const orderId = meta.orderId || this.orderIdFromQuery || ''
				this.biz = this.biz || meta.biz || ''
				this.aiType = this.aiType || meta.aiType || ''
				if (!orderId) {
					this.type = 'fail'
					this.verifyStatus = 'missing_order'
					this.checking = false
					clearStripePayMeta()
					if (this.isAiFee) clearAiFeePending()
					return
				}
				try {
					let result = { verified: false, status: 'unknown' }
					for (let i = 0; i < 8; i++) {
						result = this.isAiFee
							? await this.verifyAiFeePay(orderId)
							: this.isSitterOrder
								? await this.verifySitterOrderPaid(orderId)
								: await verifyMallOrderPaid(orderId)
						if (result.verified) break
						if (i < 7) {
							await new Promise((r) => setTimeout(r, 1500))
							continue
						}
						break
					}
					this.verifyStatus = result.status
					this.type = result.verified ? 'success' : 'fail'
					if (result.verified && this.isAiFee) {
						invalidateUser()
						markAiFeePendingPaid()
						// AI 费用：验单成功后自动回跳并继续识别/问诊，避免停在结果页导致用户重传再付一次
						this.$nextTick(() => {
							setTimeout(() => this.continueAi(), 400)
						})
					} else if (!result.verified && this.isAiFee && result.status !== 'pending') {
						clearAiFeePending()
					}
				} catch (e) {
					this.type = 'fail'
					this.verifyStatus = 'error'
					if (this.isAiFee) clearAiFeePending()
				} finally {
					this.checking = false
					clearStripePayMeta()
				}
			},
			goIndex() {
				uni.reLaunch({ url: '/pages/index/index' })
			},
			primaryAction() {
				if (this.isAiFee) {
					this.continueAi()
					return
				}
				this.goOrder()
			},
			continueAi() {
				if (this._aiContinuing) return
				if (this.type !== 'success') {
					uni.navigateBack({ fail: () => this.goIndex() })
					return
				}
				this._aiContinuing = true
				let pending = null
				try {
					pending = uni.getStorageSync('PawFam_ai_fee_pending')
				} catch (e) {}
				const aiType =
					this.aiType ||
					(pending && pending.kind === 'consultation' ? 'consultation' : 'recognition')
				let url = aiType === 'consultation' ? '/pages/ai/qa' : '/pages/ai/result'
				if (aiType !== 'consultation') {
					const qs = ['paid=1']
					const type = (pending && pending.type) || ''
					if (type) qs.push('type=' + encodeURIComponent(type))
					url += '?' + qs.join('&')
				} else {
					url += '?paid=1'
				}
				// 清掉支付页和旧的识别/问诊页，避免返回后再次弹出支付
				uni.reLaunch({ url })
			},
			goOrder() {
				const url = this.isSitterOrder ? '/pages/mine/taskOrder' : '/pages/mall/orderList'
				uni.redirectTo({
					url,
					fail: () => {
						uni.reLaunch({ url })
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.paysuccess {
		min-height: 100vh;
		background: $paw-bg;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx $page-padding-x 80rpx;
		box-sizing: border-box;

		&__checking {
			margin-top: 120rpx;
			padding: 40rpx;
		}

		&__img {
			width: 420rpx;
			margin-top: 40rpx;
		}

		&__tit {
			margin-top: 24rpx;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__desc {
			margin-top: 12rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
			text-align: center;
			padding: 0 24rpx;
			line-height: 1.5;
		}

		&__btns {
			width: 100%;
			margin-top: 80rpx;
			display: flex;
			flex-direction: column;
			gap: 24rpx;
		}

		&__btn {
			@include paw-btn-primary;
			width: 100%;
			border-radius: $paw-radius-pill;

			&--ghost {
				background: transparent;
				box-shadow: none;
				border: 2rpx solid $paw-border-brand-strong;
				color: $paw-text;
			}
		}
	}
</style>

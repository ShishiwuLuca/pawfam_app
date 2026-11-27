<template>
	<view class="pay-bridge">
		<text class="pay-bridge__tit">{{ t('正在返回应用') }}…</text>
		<text class="pay-bridge__desc">{{ tip }}</text>
		<view v-if="showFallback" class="pay-bridge__btn" @click="retry">{{ t('点此返回应用') }}</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import { notifyAppPayDone } from '@/utils/payBridge.js'

	export default {
		mixins: [i18n],
		data() {
			return {
				orderId: '',
				status: 'success',
				showFallback: false,
				_notified: false
			}
		},
		computed: {
			tip() {
				return this.status === 'fail'
					? this.t('支付未完成，正在返回')
					: this.t('支付完成，正在返回')
			}
		},
		onLoad(option) {
			this.orderId = (option && (option.orderId || option.oid)) || ''
			const redirectFailed = option && option.redirect_status === 'failed'
			const hintFail = option && (option.hint === 'fail' || option.type === 'fail')
			const redirectOk = option && option.redirect_status === 'succeeded'
			if (hintFail || redirectFailed) this.status = 'fail'
			else if (redirectOk) this.status = 'success'
			else if (option && option.status === 'fail') this.status = 'fail'

			this.notify()
			setTimeout(() => {
				this.showFallback = true
			}, 1600)
		},
		methods: {
			notify() {
				if (this._notified) return
				this._notified = true
				notifyAppPayDone({
					orderId: this.orderId,
					status: this.status
				})
			},
			retry() {
				this._notified = false
				this.notify()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.pay-bridge {
		min-height: 100vh;
		background: $paw-bg;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 48rpx $page-padding-x;
		box-sizing: border-box;

		&__tit {
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__desc {
			margin-top: 16rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
			text-align: center;
			line-height: 1.5;
		}

		&__btn {
			margin-top: 48rpx;
			@include paw-btn-primary;
			min-width: 360rpx;
			border-radius: $paw-radius-pill;
		}
	}
</style>

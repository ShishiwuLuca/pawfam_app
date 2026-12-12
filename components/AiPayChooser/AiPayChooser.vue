<template>
	<view class="aiPayChooser" :class="variantClass">
		<text v-if="title" class="aiPayChooser__title">{{ title }}</text>
		<view v-if="showMeta" class="aiPayChooser__meta">
			<text v-if="fee > 0">{{ t('本次费用') }}：£{{ fee.toFixed(2) }}</text>
			<text v-if="!guestMode">{{ t('当前余额') }}：£{{ balance.toFixed(2) }}</text>
			<text v-if="!guestMode && credit > 0">{{ t('剩余次数') }} {{ credit }}</text>
		</view>
		<text v-if="question" class="aiPayChooser__q">{{ question }}</text>
		<text v-if="minHint" class="aiPayChooser__min">{{ minHint }}</text>
		<view class="aiPayChooser__actions">
			<view
				v-if="!guestMode"
				class="aiPayChooser__btn aiPayChooser__btn--balance"
				:class="{ disabled: balance + 1e-9 < fee }"
				@click="$emit('balance')"
			>
				<text>{{ t('余额支付') }}</text>
			</view>
			<view
				class="aiPayChooser__btn aiPayChooser__btn--stripe"
				:class="{ disabled: stripePaying }"
				@click="$emit('stripe')"
			>
				<text>{{ t('Stripe支付') }}</text>
			</view>
		</view>
		<text v-if="hint" class="aiPayChooser__hint">{{ hint }}</text>
		<view v-if="!guestMode && showBuyPack" class="aiPayChooser__buy" @click="$emit('buyPack')">
			{{ t('购买次数包') }}
		</view>
		<view v-if="showCancel" class="aiPayChooser__cancel" @click="$emit('cancel')">
			<text>{{ t('取消') }}</text>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import { stripeMinHint } from '@/utils/aiPayConfirm.js'

	export default {
		name: 'AiPayChooser',
		mixins: [i18n],
		props: {
			variant: { type: String, default: 'inline' }, // inline | block
			title: { type: String, default: '' },
			fee: { type: Number, default: 0 },
			balance: { type: Number, default: 0 },
			credit: { type: Number, default: 0 },
			guestMode: { type: Boolean, default: false },
			hint: { type: String, default: '' },
			question: { type: String, default: '' },
			stripePaying: { type: Boolean, default: false },
			showBuyPack: { type: Boolean, default: true },
			showCancel: { type: Boolean, default: false },
			showFeeMeta: { type: Boolean, default: true }
		},
		computed: {
			variantClass() {
				return this.variant === 'block' ? 'is-block' : 'is-inline'
			},
			showMeta() {
				return this.showFeeMeta && (this.fee > 0 || !this.guestMode)
			},
			minHint() {
				return stripeMinHint(this.fee)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.aiPayChooser {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}
	.aiPayChooser__title {
		font-size: 28rpx;
		font-weight: 600;
		color: #1a1a1a;
	}
	.aiPayChooser__meta {
		display: flex;
		flex-direction: column;
		gap: 8rpx;
		font-size: 24rpx;
		color: #666;
	}
	.aiPayChooser__q {
		font-size: 24rpx;
		color: #333;
		line-height: 1.4;
	}
	.aiPayChooser__min {
		font-size: 22rpx;
		color: #b8860b;
		line-height: 1.4;
	}
	.aiPayChooser__actions {
		display: flex;
		gap: 20rpx;
		margin-top: 8rpx;
	}
	.aiPayChooser__btn {
		flex: 1;
		height: 72rpx;
		border-radius: 36rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		font-weight: 600;
		&.disabled {
			opacity: 0.45;
			pointer-events: none;
		}
	}
	.aiPayChooser__btn--balance {
		background: #e8f7ff;
		color: #1eb3ff;
	}
	.aiPayChooser__btn--stripe {
		background: #1eb3ff;
		color: #fff;
	}
	.aiPayChooser__hint {
		font-size: 22rpx;
		color: #e54d42;
	}
	.aiPayChooser__buy {
		font-size: 24rpx;
		color: #1eb3ff;
		text-align: center;
		padding: 8rpx 0;
	}
	.aiPayChooser__cancel {
		text-align: center;
		padding: 12rpx 0;
		font-size: 24rpx;
		color: #999;
	}
	.is-block {
		padding: 24rpx;
		background: rgba(255, 255, 255, 0.92);
		border-radius: 20rpx;
	}
</style>

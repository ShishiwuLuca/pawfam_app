<template>
	<view
		v-if="state.visible"
		class="app-loading"
		@touchmove.stop.prevent
		@click.stop
	>
		<view class="app-loading__mask"></view>
		<view class="app-loading__panel">
			<view class="app-loading__orb">
				<view class="app-loading__ring app-loading__ring--outer"></view>
				<view class="app-loading__ring app-loading__ring--inner"></view>
				<view class="app-loading__dot"></view>
			</view>
			<text class="app-loading__title">{{ state.title || t('加载中') }}</text>
		</view>
	</view>
</template>

<script>
	import { loadingState } from '@/utils/loading.js'
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'AppLoading',
		mixins: [i18n],
		data() {
			return {
				state: loadingState
			}
		}
	}
</script>

<style lang="scss" scoped>
	.app-loading {
		position: fixed;
		inset: 0;
		z-index: $paw-z-loading;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: auto;
	}

	.app-loading__mask {
		position: absolute;
		inset: 0;
		background: rgba(15, 35, 52, 0.28);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
	}

	.app-loading__panel {
		position: relative;
		z-index: 1;
		min-width: 220rpx;
		padding: 44rpx 48rpx 40rpx;
		border-radius: 28rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		@include paw-glass(rgba(255, 255, 255, 0.88), 20px);
		border: 1rpx solid rgba(255, 255, 255, 0.7);
		box-shadow: 0 20rpx 60rpx rgba(26, 43, 58, 0.16);
	}

	.app-loading__orb {
		position: relative;
		width: 88rpx;
		height: 88rpx;
	}

	.app-loading__ring {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		box-sizing: border-box;

		&--outer {
			border: 6rpx solid rgba(30, 179, 255, 0.18);
			border-top-color: $paw-brand;
			border-right-color: $paw-brand-soft;
			animation: paw-spin 0.85s linear infinite;
		}

		&--inner {
			inset: 16rpx;
			border: 5rpx solid rgba(10, 154, 230, 0.12);
			border-bottom-color: $paw-brand-dark;
			border-left-color: transparent;
			animation: paw-spin-rev 1.15s linear infinite;
		}
	}

	.app-loading__dot {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 16rpx;
		height: 16rpx;
		margin: -8rpx 0 0 -8rpx;
		border-radius: 50%;
		background: $paw-gradient-brand;
		box-shadow: 0 0 16rpx rgba(30, 179, 255, 0.55);
		animation: paw-pulse 1s ease-in-out infinite;
	}

	.app-loading__title {
		margin-top: 28rpx;
		font-size: 26rpx;
		font-weight: 500;
		color: $paw-text;
		line-height: 1.3;
		max-width: 280rpx;
		text-align: center;
	}

	@keyframes paw-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes paw-spin-rev {
		to {
			transform: rotate(-360deg);
		}
	}

	@keyframes paw-pulse {
		0%,
		100% {
			transform: scale(0.85);
			opacity: 0.75;
		}
		50% {
			transform: scale(1.15);
			opacity: 1;
		}
	}
</style>

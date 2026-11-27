<template>
	<view class="glass-nav-wrap">
		<view class="glass-nav" :class="{ 'glass-nav--scrolled': innerScrolled }">
			<view class="glass-nav__status" :style="{ height: statusBarHeight + 'px' }"></view>
			<view class="glass-nav__bar" :style="{ height: barHeight + 'px' }">
				<view class="glass-nav__side glass-nav__side--left" @click="handleBack">
					<slot name="left">
						<view v-if="showBack" class="glass-nav__back">
							<uni-icons type="back" size="20" :color="iconColor"></uni-icons>
						</view>
					</slot>
				</view>
				<text class="glass-nav__title">{{ title }}</text>
				<view class="glass-nav__side glass-nav__side--right">
					<slot name="right"></slot>
				</view>
			</view>
		</view>
		<view class="glass-nav__placeholder" :style="{ height: navTotalHeight + 'px' }"></view>
	</view>
	<AppLoading />
</template>

<script>
	import AppLoading from '@/components/AppLoading/AppLoading.vue'

	export default {
		name: 'GlassNavbar',
		components: { AppLoading },
		props: {
			title: {
				type: String,
				default: ''
			},
			showBack: {
				type: Boolean,
				default: true
			},
			/** 外部控制滚动态；不传则用 updateScroll */
			scrolled: {
				type: Boolean,
				default: undefined
			},
			threshold: {
				type: Number,
				default: 8
			},
			iconColor: {
				type: String,
				default: '#1A2B3A'
			},
			autoBack: {
				type: Boolean,
				default: true
			},
			fallbackUrl: {
				type: String,
				default: '/pages/index/index'
			}
		},
		emits: ['back'],
		data() {
			return {
				statusBarHeight: 20,
				barHeight: 44,
				localScrolled: false
			}
		},
		computed: {
			innerScrolled() {
				if (typeof this.scrolled === 'boolean') return this.scrolled
				return this.localScrolled
			},
			navTotalHeight() {
				return this.statusBarHeight + this.barHeight
			}
		},
		created() {
			try {
				const sys = uni.getSystemInfoSync()
				// #ifdef H5
				this.statusBarHeight = 0
				// #endif
				// #ifndef H5
				this.statusBarHeight = sys.statusBarHeight || 20
				// #ifdef MP-WEIXIN
				const menu = typeof uni.getMenuButtonBoundingClientRect === 'function'
					? uni.getMenuButtonBoundingClientRect()
					: null
				if (menu && menu.height && menu.top) {
					this.barHeight = menu.height + (menu.top - this.statusBarHeight) * 2
				}
				// #endif
				// #endif
			} catch (e) {}
		},
		methods: {
			/** 在页面 onPageScroll 中调用 */
			updateScroll(scrollTop = 0) {
				const next = scrollTop > this.threshold
				if (next !== this.localScrolled) {
					this.localScrolled = next
				}
			},
			handleBack() {
				this.$emit('back')
				if (!this.autoBack) return
				const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
				// App 上栈深为 1 时 navigateBack 会直接退出应用，不走 fail
				if (!pages || pages.length <= 1) {
					uni.reLaunch({ url: this.fallbackUrl })
					return
				}
				uni.navigateBack({
					fail: () => {
						uni.reLaunch({ url: this.fallbackUrl })
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.glass-nav-wrap {
		width: 100%;
	}

	.glass-nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		background: transparent;
		border-bottom: 1rpx solid transparent;
		transition: background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;

		&--scrolled {
			background: rgba(255, 255, 255, 0.72);
			backdrop-filter: saturate(180%) blur(24px);
			-webkit-backdrop-filter: saturate(180%) blur(24px);
			border-bottom-color: rgba(30, 179, 255, 0.12);
			box-shadow: 0 10rpx 28rpx rgba(26, 43, 58, 0.06);
		}

		&__bar {
			padding: 0 24rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			box-sizing: border-box;
		}

		&__side {
			width: 88rpx;
			min-height: 64rpx;
			display: flex;
			align-items: center;

			&--left {
				justify-content: flex-start;
			}

			&--right {
				justify-content: flex-end;
			}
		}

		&__back {
			width: 64rpx;
			height: 64rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 50%;
			background: rgba(255, 255, 255, 0.55);
			border: 1rpx solid rgba(255, 255, 255, 0.5);
			box-shadow: 0 6rpx 16rpx rgba(30, 179, 255, 0.08);
		}

		&--scrolled &__back {
			background: rgba(255, 255, 255, 0.78);
			border-color: rgba(30, 179, 255, 0.16);
		}

		&__title {
			flex: 1;
			text-align: center;
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			padding: 0 12rpx;
		}
	}
</style>

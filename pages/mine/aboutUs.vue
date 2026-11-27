<template>
	<view class="aboutus">
		<GlassNavbar ref="navbar" :title="t('关于我们')" />
		<image class="logo" src="/static/logo.png" mode="aspectFit"></image>
		<text class="name">PawFam</text>
		<text class="ver">{{ t('版本') }} {{ version }}</text>
		<view class="bottom">
			<view><text>{{ t('公司：') }}</text>PAWFAM LTD</view>
			<view class="copyable" @click="copyText('info@petplusunova.com')">
				<text>{{ t('邮箱：') }}</text>info@petplusunova.com
			</view>
			<!-- <view class="copyable" @click="copyText('https://petplusunova.com')">
				<text>{{ t('官网：') }}</text>https://petplusunova.com
			</view> -->
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				version: '1.0.0'
			}
		},
		onLoad() {
			try {
				const sys = uni.getSystemInfoSync()
				this.version = sys.appVersion || sys.version || '1.0.0'
			} catch (e) {}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			copyText(text) {
				if (!text) return
				uni.setClipboardData({
					data: text,
					success: () => uni.showToast({ icon: 'none', title: this.t('已复制') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.aboutus {
		min-height: 100vh;
		background: $paw-bg;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-sizing: border-box;
	}

	.logo {
		width: 180rpx;
		height: 180rpx;
		margin-top: 120rpx;
	}

	.name {
		margin-top: 24rpx;
		font-size: $paw-font-4xl;
		font-weight: $paw-weight-bold;
		color: $paw-text;
	}

	.ver {
		margin-top: 12rpx;
		font-size: $paw-font-base;
		color: $paw-muted;
	}

	.bottom {
		width: 100%;
		position: absolute;
		bottom: calc(80rpx + env(safe-area-inset-bottom));
		text-align: center;

		view {
			color: $paw-muted;
			font-size: $paw-font-md;
			line-height: 44rpx;

			text {
				font-weight: $paw-weight-semibold;
				color: $paw-text-secondary;
			}

			&.copyable {
				&:active {
					opacity: 0.7;
				}
			}
		}
	}
</style>

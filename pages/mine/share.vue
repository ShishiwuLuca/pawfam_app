<template>
	<view class="share">
		<GlassNavbar ref="navbar" :title="t('分享')" />

		<view class="poster-wrap">
			<l-painter :board="poster" ref="painter" />
		</view>

		<view class="tips">
			<text>{{ t('邀请码') }}：{{ refCode || '-' }}</text>
			<text class="tips__link" @click="copyLink">{{ t('复制邀请链接') }}</text>
		</view>

		<view class="btn">
			<view class="btn__item" @click="shareText">{{ t('分享链接') }}</view>
			<view class="btn__item" @click="shareImage">{{ t('分享海报') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'

	const H5_BASE = 'https://h5.petplusunova.com'
	const POSTER_IMG = 'https://petplusu.oss-cn-hangzhou.aliyuncs.com/pps.jpg'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				refCode: '',
				shareUrl: '',
				poster: {
					views: [
						{
							type: 'image',
							src: POSTER_IMG,
							css: {
								width: '750rpx',
								height: '1300rpx'
							}
						},
						{
							type: 'qrcode',
							text: '',
							css: {
								width: '160rpx',
								height: '160rpx',
								position: 'fixed',
								right: '30rpx',
								bottom: '40rpx'
							}
						}
					]
				}
			}
		},
		onLoad(option) {
			this.refCode = option.refCode || ''
			this.shareUrl = `${H5_BASE}/#/pages/login/login?type=setpwd&refCode=${this.refCode}`
			this.poster.views[1].text = this.shareUrl
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			copyLink() {
				if (!this.shareUrl) return
				uni.setClipboardData({
					data: this.shareUrl,
					success: () => uni.showToast({ icon: 'none', title: this.t('链接已复制') })
				})
			},
			shareText() {
				if (!this.shareUrl) return
				uni.shareWithSystem({
					href: this.shareUrl,
					success: () => {},
					fail: () => {
						this.copyLink()
					}
				})
			},
			shareImage() {
				if (!this.$refs.painter) {
					return uni.showToast({ icon: 'none', title: this.t('海报未就绪') })
				}
				this.$refs.painter.canvasToTempFilePathSync({
					fileType: 'jpg',
					pathType: 'url',
					quality: 1,
					success: (res) => {
						uni.shareWithSystem({
							summary: 'image',
							href: H5_BASE + '/',
							imageUrl: res.tempFilePath,
							success: () => {},
							fail: () => {
								uni.saveImageToPhotosAlbum({
									filePath: res.tempFilePath,
									success: () => uni.showToast({ icon: 'none', title: this.t('已保存到相册') }),
									fail: () => uni.showToast({ icon: 'none', title: this.t('分享失败') })
								})
							}
						})
					},
					fail: () => {
						uni.showToast({ icon: 'none', title: this.t('生成海报失败') })
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.share {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x calc(48rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.poster-wrap {
		display: flex;
		justify-content: center;
		overflow: hidden;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		background: $paw-white;
	}

	.tips {
		margin-top: 28rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 26rpx;
		color: $paw-text-secondary;

		&__link {
			color: $paw-brand;
			font-weight: 500;
		}
	}

	.btn {
		display: flex;
		gap: 24rpx;
		margin-top: 32rpx;

		&__item {
			flex: 1;
			height: 96rpx;
			line-height: 96rpx;
			text-align: center;
			border-radius: $paw-radius-lg;
			color: #fff;
			font-size: 30rpx;
			font-weight: 600;
			background: $paw-gradient-brand;
			box-shadow: $paw-shadow-btn;
		}
	}
</style>

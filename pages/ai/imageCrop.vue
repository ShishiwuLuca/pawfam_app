<template>
	<view class="crop-page">
		<view class="crop-page__nav" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="crop-page__back" @click="goBack">
				<uni-icons type="back" size="20" color="#FFFFFF"></uni-icons>
			</view>
			<text class="crop-page__title">{{ t('裁剪图片') }}</text>
			<view class="crop-page__back"></view>
		</view>

		<qf-image-cropper
			v-if="img"
			:width="700"
			:height="700"
			:navigation="false"
			:gpu="true"
			:radius="0"
			fileType="jpg"
			:checkRange="true"
			:bounce="true"
			:rotatable="false"
			:choosable="false"
			:confirmText="t('确定')"
			:src="img"
			@crop="handleCrop"
		></qf-image-cropper>
		<AppLoading />
	</view>
</template>

<script>
	import { uploadImage } from '@/services/utils/cameraUtil.js'
	import AppLoading from '@/components/AppLoading/AppLoading.vue'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { AppLoading },
		mixins: [i18n],
		data() {
			return {
				img: '',
				type: 1,
				isUploading: false,
				cropCompleted: false,
				statusBarHeight: 20
			}
		},
		onLoad(options) {
			try {
				const sys = uni.getSystemInfoSync()
				// #ifdef H5
				this.statusBarHeight = 0
				// #endif
				// #ifndef H5
				this.statusBarHeight = sys.statusBarHeight || 20
				// #endif
			} catch (e) {}
			this.img = options.img ? decodeURIComponent(options.img) : ''
			this.type = options.type || 1
			if (!this.img) {
				uni.showToast({ icon: 'none', title: this.t('未获取到图片') })
				setTimeout(() => this.goBack(), 500)
			}
		},
		methods: {
			goBack() {
				uni.navigateBack({
					fail: () => {
						uni.reLaunch({ url: '/pages/index/index' })
					}
				})
			},
			handleCrop(e) {
				if (this.isUploading || this.cropCompleted) return
				if (!e || !e.tempFilePath) {
					return uni.showToast({ icon: 'none', title: this.t('裁剪失败') })
				}
				this.isUploading = true
				this.cropCompleted = true
				uploadImage(e.tempFilePath).then((imageUrl) => {
					this.isUploading = false
					uni.setStorageSync('diagnosis_imageUrl', imageUrl)
					setTimeout(() => {
						uni.redirectTo({
							url: '/pages/ai/result?type=' + this.type
						})
					}, 400)
				}).catch(() => {
					this.isUploading = false
					this.cropCompleted = false
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.crop-page {
		min-height: 100vh;
		background: #000;
		position: relative;
	}

	.crop-page__nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-left: 24rpx;
		padding-right: 24rpx;
		padding-bottom: 12rpx;
		box-sizing: border-box;
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0) 100%);
	}

	.crop-page__back {
		width: 64rpx;
		height: 64rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.crop-page__title {
		flex: 1;
		text-align: center;
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
	}
</style>

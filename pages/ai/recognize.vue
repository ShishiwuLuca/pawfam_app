<template>
	<view class="variety">
		<GlassNavbar ref="navbar" :title="t(pageTitle)" />

		<view class="content">
			<view class="title">
				{{ t('拍一拍识别') }}
				<br />【{{ t(switchTxt) }}】{{ type == 2 ? t('情绪') : t('品种') }}
			</view>
			<view class="pic_con">
				<image
					class="camera"
					src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/camera_01.png"
					mode="widthFix"
				></image>
				<view class="box" v-if="type == 1 || type == 21">
					<image
						v-show="petImg01"
						src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/pet_01.png"
						mode="widthFix"
					></image>
					<image
						class="img2"
						v-show="petImg02"
						src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/pet_02.png"
						mode="widthFix"
					></image>
				</view>
				<view class="box" v-if="type == 2">
					<image
						style="margin-top: 30rpx;"
						src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/pet_03.png"
						mode="widthFix"
					></image>
				</view>
			</view>
		</view>

		<view class="min_nav" v-if="type == 1 || type == 21">
			<view class="btn" :class="{ active: activeTab === 'cat' }" @click="switchTab('cat')">{{ t('猫狗') }}</view>
			<view class="btn" :class="{ active: activeTab === 'exotic' }" @click="switchTab('exotic')">{{ t('异宠') }}</view>
		</view>

		<view class="footer_btn">
			<view class="odd" @click="goToRecord">
				<image src="/static/Ai/icon_record.png" mode="widthFix"></image>
				<view>{{ t('识别记录') }}</view>
			</view>
			<view class="camera" @click="goToCamera"></view>
			<view class="odd" @click="chooseAlbum">
				<image src="/static/Ai/icon_album.png" mode="widthFix"></image>
				<view>{{ t('从相册选') }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { takePhoto, chooseFromAlbum } from '@/services/utils/cameraUtil.js'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				activeTab: 'cat',
				petImg01: true,
				petImg02: false,
				switchTxt: '猫狗',
				type: 1,
				baseType: 1,
				pageTitle: '品种识别'
			}
		},
		onLoad(options) {
			if (options.type) {
				this.type = Number(options.type) || 1
				this.baseType = this.type
				if (this.type == 2) {
					this.pageTitle = '情绪识别'
					this.switchTxt = '情绪'
				} else {
					this.pageTitle = '品种识别'
					this.switchTxt = '猫狗'
				}
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			goToCamera() {
				takePhoto(this.type)
			},
			goToRecord() {
				uni.navigateTo({ url: '/pages/ai/record' })
			},
			chooseAlbum() {
				chooseFromAlbum(this.type)
			},
			switchTab(tab) {
				this.activeTab = tab
				if (tab === 'cat') {
					this.type = this.baseType == 2 ? 2 : 1
					this.switchTxt = '猫狗'
					this.petImg02 = false
					this.petImg01 = true
					uni.showToast({ title: this.t('猫狗模式'), icon: 'none' })
				} else {
					this.type = 21
					this.switchTxt = '异宠'
					this.petImg01 = false
					this.petImg02 = true
					uni.showToast({ title: this.t('异宠模式'), icon: 'none' })
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.variety {
		min-height: 100vh;
		padding: 0 $page-padding-x;
		padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		background: $paw-bg;
	}

	.content {
		width: 100%;
		min-height: 58vh;
		box-sizing: border-box;
		border: 2rpx solid rgba(255, 255, 255, 0.9);
		border-radius: $paw-radius-2xl;
		box-shadow: $paw-shadow-float;
		background: rgba(255, 255, 255, 0.72);
		margin: 0 auto;
		padding-top: 48rpx;

		.title {
			color: $paw-brand-dark;
			font-size: 44rpx;
			font-weight: 800;
			line-height: 64rpx;
			text-align: center;
		}
	}

	.pic_con {
		position: relative;

		.camera {
			width: 300rpx;
			position: absolute;
			right: 0;
			margin-top: -180rpx;
		}

		.box {
			width: 520rpx;
			height: 400rpx;
			margin: 120rpx auto 40rpx;
			transform: rotate(2deg);
			border: 8rpx solid rgba(30, 179, 255, 0.35);
			border-radius: 48rpx;
			background: linear-gradient(180deg, #E8F7FF 0%, #FFFFFF 100%);
			display: flex;
			align-items: center;
			justify-content: center;
			overflow: hidden;

			image {
				width: 480rpx;
			}

			image.img2 {
				margin-top: 20rpx;
				width: 500rpx;
			}
		}
	}

	.min_nav {
		display: flex;
		justify-content: space-around;
		padding: 40rpx 60rpx 0;

		.btn {
			color: $paw-text;
			font-size: $paw-font-lg;
			font-weight: 600;
			position: relative;
			display: flex;
			justify-content: center;
			padding-bottom: 12rpx;

			&::before {
				position: absolute;
				bottom: 0;
				content: '';
				width: 76rpx;
				height: 6rpx;
				border-radius: $paw-radius-pill;
				background-color: transparent;
			}

			&.active {
				color: $paw-brand;

				&::before {
					background-color: $paw-brand;
				}
			}
		}
	}

	.footer_btn {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 90rpx;
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		height: calc(140rpx + env(safe-area-inset-bottom));
		padding-bottom: env(safe-area-inset-bottom);
		box-sizing: border-box;
		background: rgba(247, 251, 255, 0.92);
		backdrop-filter: blur(12px);

		.odd {
			text-align: center;
			font-size: $paw-font-md;
			color: $paw-muted;

			image {
				width: 74rpx;
			}
		}

		.camera {
			border: 4rpx solid $paw-brand;
			position: relative;
			width: 106rpx;
			height: 106rpx;
			border-radius: $paw-radius-circle;
			display: flex;
			align-items: center;
			justify-content: center;

			&::before {
				content: '';
				width: 86rpx;
				height: 86rpx;
				background: $paw-gradient-brand;
				border-radius: $paw-radius-circle;
				display: inline-block;
			}

			&:active {
				opacity: 0.88;
				transform: scale(0.96);
			}
		}
	}
</style>

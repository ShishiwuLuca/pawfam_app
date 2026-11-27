<template>
	<view class="signsDetail">
		<GlassNavbar ref="navbar" :title="t(contentFormat('navTitle'))" />

		<view class="mainContainer">
			<view class="titleView">
				<text class="title">{{ t(contentFormat('title')) }}</text>
				<text class="subTitle">{{ t(contentFormat('subTitle')) }}</text>
			</view>

			<view class="signsData">
				<view class="dataItem">
					<text class="value">{{ contentFormat('disease') }}+</text>
					<text class="label">{{ t('覆盖疾病') }}</text>
				</view>
				<view class="dataItem">
					<text class="value">{{ contentFormat('accuracy') }}%+</text>
					<text class="label">{{ t('精准度') }}</text>
				</view>
				<view class="dataItem">
					<image class="icon" :src="contentFormat('icon')" mode="heightFix"></image>
					<text class="label">{{ t(contentFormat('text')) }}</text>
				</view>
			</view>

			<view class="signsInfo">
				<view v-if="id == 3" class="infoView">
					<image class="signsImage" src="/static/signs/3.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 182rpx;top: 60rpx;right: calc(50% + 100rpx);">{{ t('口腔肿瘤') }}</view>
					<view class="infoText top" style="width: 242rpx;top: 260rpx;right: calc(50% + 70rpx);">{{ t('牙周疾病') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 224rpx;top: 50rpx;left: calc(50% + 110rpx);">{{ t('软组织疾病') }}</view>
					<view class="infoText top" style="text-align:right;width: 250rpx;top: 310rpx;left: calc(50% + 80rpx);">{{ t('上颚疾病') }}</view>
				</view>
				<view v-if="id == 4" class="infoView">
					<image class="signsImage" src="/static/signs/6.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 242rpx;top: 30rpx;right: calc(50% + 110rpx);">{{ t('急性肠胃炎') }}</view>
					<view class="infoText top" style="width: 264rpx;top: 260rpx;right: calc(50% + 80rpx);">{{ t('寄生虫感染') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 280rpx;top: 10rpx;left: calc(50% + 70rpx);">{{ t('消化道出血') }}</view>
					<view class="infoText top" style="text-align:right;width: 260rpx;top: 300rpx;left: calc(50% + 80rpx);">{{ t('绦虫感染') }}</view>
				</view>
				<view v-if="id == 5" class="infoView">
					<image class="signsImage" src="/static/signs/5.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 292rpx;top: 60rpx;right: calc(50% + 20rpx);">{{ t('消化道出血') }}</view>
					<view class="infoText top" style="width: 216rpx;top: 280rpx;right: calc(50% + 120rpx);">{{ t('胆汁性呕吐物') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 262rpx;top: 40rpx;left: calc(50% + 80rpx);">{{ t('蛔虫感染') }}</view>
					<view class="infoText top" style="text-align:right;width: 230rpx;top: 300rpx;left: calc(50% + 80rpx);">{{ t('胃溃疡') }}</view>
				</view>
				<view v-if="id == 6" class="infoView">
					<image class="signsImage" src="/static/signs/2.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 276rpx;top: 40rpx;right: calc(50% + 50rpx);">{{ t('细菌性皮炎') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 208rpx;top: 70rpx;left: calc(50% + 70rpx);">{{ t('藓菌病') }}</view>
					<view class="infoText top" style="width: 220rpx;top: 340rpx;right: calc(50% + 100rpx);">{{ t('皮肤炎症') }}</view>
					<view class="infoText top" style="text-align:right;width: 218rpx;top: 310rpx;left: calc(50% + 80rpx);">{{ t('毛囊炎') }}</view>
				</view>
				<view v-if="id == 7" class="infoView">
					<image class="signsImage" src="/static/signs/4.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 282rpx;top: 90rpx;right: calc(50% + 10rpx);">{{ t('耳螨感染') }}</view>
					<view class="infoText top" style="width: 280rpx;top: 310rpx;right: calc(50% + 30rpx);">{{ t('中耳炎') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 200rpx;top: 70rpx;left: calc(50% + 140rpx);">{{ t('耳道肿瘤') }}</view>
					<view class="infoText top" style="text-align:right;width: 284rpx;top: 320rpx;left: calc(50% + 50rpx);">{{ t('耵聍肿瘤') }}</view>
				</view>
				<view v-if="id == 8" class="infoView">
					<image class="signsImage" src="/static/signs/1.png" mode="widthFix"></image>
					<view class="infoText bottom" style="width: 168rpx;top: 60rpx;right: calc(50% + 80rpx);">{{ t('角膜炎') }}</view>
					<view class="infoText top" style="width: 216rpx;top: 300rpx;right: calc(50% + 100rpx);">{{ t('眼睑外翻') }}</view>
					<view class="infoText bottom" style="text-align:right;width: 208rpx;top: 50rpx;left: calc(50% + 110rpx);">{{ t('角膜溃疡') }}</view>
					<view class="infoText top" style="text-align:right;width: 208rpx;top: 320rpx;left: calc(50% + 80rpx);">{{ t('白内障') }}</view>
				</view>
			</view>

			<view class="actionStepView">
				<view class="stepView">
					<view class="stepItem">
						<view class="stepNum">01</view>
						<text class="stepText">{{ t('上传图片') }}</text>
					</view>
					<view class="stepItem">
						<view class="stepNum">02</view>
						<text class="stepText">{{ t('识别分析') }}</text>
					</view>
					<view class="stepItem">
						<view class="stepNum">03</view>
						<text class="stepText">{{ t('报告生成') }}</text>
					</view>
					<view class="line"></view>
				</view>
				<view class="tipsView">
					<image class="tipsIcon" src="/static/signs/tipsIcon.png"></image>
					<text class="tips">{{ t(contentFormat('tips')) }}</text>
				</view>
				<view class="takePhotoBtn" @click="goToCamera">
					<text class="text">{{ t('立即识别') }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { takePhoto } from '@/services/utils/cameraUtil.js'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'

	const SIGNS_OPTIONS = [
		{
			type: 3,
			navTitle: '口腔识别',
			title: 'AI宠物口腔疾病识别',
			subTitle: '轻松获取护理建议，呵护宠物健康',
			disease: 12,
			accuracy: 94,
			icon: '/static/signs/quickIcon.png',
			text: '秒级生成报告',
			tips: '上传清晰的宠物口腔照片，确保病症内容完整呈现。'
		},
		{
			type: 4,
			navTitle: '排泄物识别',
			title: 'AI宠物排泄物识别',
			subTitle: '科学检测，守护宠物健康动向',
			disease: 12,
			accuracy: 91,
			icon: '/static/signs/quickIcon.png',
			text: '秒级生成报告',
			tips: '上传清晰的宠物排泄物照片，确保病症内容完整呈现。'
		},
		{
			type: 5,
			navTitle: '呕吐物识别',
			title: 'AI宠物呕吐物识别',
			subTitle: '快速辨别病因，提供健康建议',
			disease: 13,
			accuracy: 92,
			icon: '/static/signs/quickIcon.png',
			text: '秒级生成报告',
			tips: '上传清晰的宠物呕吐物照片，确保病症内容完整呈现。'
		},
		{
			type: 6,
			navTitle: '皮肤识别',
			title: 'AI宠物皮肤疾病识别',
			subTitle: '让健康渗透到每一寸“毛绒皮肤”',
			disease: 18,
			accuracy: 95,
			icon: '/static/signs/nursingIcon.png',
			text: '专业护理方案',
			tips: '上传清晰的宠物皮肤照片，确保病症内容完整呈现。'
		},
		{
			type: 7,
			navTitle: '耳道识别',
			title: 'AI宠物耳道疾病识别',
			subTitle: '精准分析潜在风险，无声守护更加贴心',
			disease: 15,
			accuracy: 96,
			icon: '/static/signs/nursingIcon.png',
			text: '专业护理方案',
			tips: '上传清晰的宠物耳道照片，确保病症内容完整呈现。'
		},
		{
			type: 8,
			navTitle: '眼睛识别',
			title: 'AI宠物眼部疾病识别',
			subTitle: '提供个性化建议，帮助预防疾病',
			disease: 12,
			accuracy: 94,
			icon: '/static/signs/quickIcon.png',
			text: '秒级生成报告',
			tips: '上传清晰的宠物眼部照片，确保病症内容完整呈现。'
		}
	]

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				id: 8,
				signsOptions: SIGNS_OPTIONS
			}
		},
		onLoad(options) {
			this.id = Number(options.id) || 8
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			goToCamera() {
				takePhoto(this.id)
			},
			contentFormat(key) {
				const signs = this.signsOptions.find(item => item.type == this.id)
				return signs ? signs[key] : ''
			}
		}
	}
</script>

<style lang="scss" scoped>
	.signsDetail {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: 48rpx;
		box-sizing: border-box;
	}

	.mainContainer {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 30rpx 30rpx;
		width: 100%;
		box-sizing: border-box;
	}

	.titleView {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-bottom: 32rpx;

		.title {
			font-weight: 800;
			font-size: 36rpx;
			color: $paw-brand-dark;
			margin-top: 16rpx;
			margin-bottom: 20rpx;
			text-align: center;
		}

		.subTitle {
			width: 504rpx;
			font-size: 28rpx;
			line-height: 42rpx;
			color: rgba(26, 43, 58, 0.65);
			text-align: center;
		}
	}

	.signsData {
		width: 100%;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;

		.dataItem {
			width: 220rpx;
			height: 128rpx;
			padding: 14rpx 8rpx 22rpx;
			border-radius: $paw-radius-sm;
			background-color: $paw-white;
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: space-between;
			box-shadow: $paw-shadow-card;

			.value {
				font-weight: 600;
				font-size: 36rpx;
				color: $paw-brand;
				line-height: 52rpx;
			}

			.label {
				font-weight: 500;
				font-size: 22rpx;
				color: $paw-brand-dark;
				line-height: 32rpx;
				text-align: center;
			}

			.icon {
				height: 52rpx;
			}
		}
	}

	.signsInfo {
		width: 100%;
		height: 530rpx;
		display: flex;
		align-items: center;
		justify-content: center;

		.infoView {
			position: relative;

			.signsImage {
				width: 420rpx;
				flex-shrink: 0;
			}

			.infoText {
				position: absolute;
				font-weight: 500;
				font-size: 22rpx;
				line-height: 32rpx;
				color: $paw-text;
				padding: 12rpx 0;
				border-style: solid;
				border-color: rgba(30, 179, 255, 0.25);
				border-width: 0;
			}

			.top {
				border-top-width: 2rpx;
			}

			.bottom {
				border-bottom-width: 2rpx;
			}
		}
	}

	.actionStepView {
		width: 100%;
		border-radius: $paw-radius-md;
		border: 2rpx solid rgba(30, 179, 255, 0.35);
		box-shadow: 0 8rpx 24rpx rgba(30, 179, 255, 0.16);
		padding: 40rpx 30rpx;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		flex-direction: column;
		background: $paw-white;

		.stepView {
			margin: 0 auto;
			width: 490rpx;
			display: flex;
			flex-direction: row;
			justify-content: space-between;
			position: relative;

			.line {
				position: absolute;
				top: 32rpx;
				left: 0;
				width: 490rpx;
				height: 2rpx;
				background-color: #D8EAF5;
				z-index: 10;
			}

			.stepItem {
				width: 60rpx;
				display: flex;
				flex-direction: column;
				align-items: center;
				flex-shrink: 0;
				z-index: 20;

				.stepNum {
					width: 60rpx;
					height: 60rpx;
					border-radius: 50%;
					text-align: center;
					line-height: 60rpx;
					font-weight: 600;
					font-size: 26rpx;
					color: #FFFFFF;
					background: $paw-gradient-brand;
					margin-bottom: 16rpx;
				}

				.stepText {
					font-weight: 500;
					font-size: 22rpx;
					line-height: 32rpx;
					color: $paw-muted;
					white-space: nowrap;
				}
			}
		}

		.tipsView {
			margin-top: 48rpx;
			display: flex;
			flex-direction: row;

			.tipsIcon {
				width: 30rpx;
				height: 30rpx;
				margin-right: 10rpx;
				flex-shrink: 0;
			}

			.tips {
				width: 540rpx;
				font-size: 22rpx;
				line-height: 32rpx;
				color: $paw-muted;
			}
		}

		.takePhotoBtn {
			@include paw-btn-primary;
			width: 550rpx;
			height: 88rpx;
			line-height: 88rpx;
			margin-top: 48rpx;
			border-radius: $paw-radius-lg;

			.text {
				font-weight: 600;
				font-size: 28rpx;
				color: #FFFFFF;
			}

			&:active {
				opacity: 0.9;
				transform: scale(0.98);
			}
		}
	}
</style>

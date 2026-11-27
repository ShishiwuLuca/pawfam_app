<template>
	<view class="setup">
		<GlassNavbar ref="navbar" :title="t('设置')" />

		<view class="box">
			<view class="item" @click="goUserinfo">
				<image class="item__icon" src="/static/icon/setup1.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('基本信息') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item" @click="goAccount">
				<image class="item__icon" src="/static/icon/setup10.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('账号管理') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item item--last" @click="goAddress">
				<image class="item__icon" src="/static/icon/setup2.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('地址管理') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="box">
			<view class="item" @click="goRanking">
				<image class="item__icon" src="/static/icon/setup_11.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('邀请排行') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item" @click="goMerchant">
				<image class="item__icon" src="/static/icon/setup8.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('商家入驻') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<!-- <view class="item" @click="goAddDoctor">
				<image class="item__icon" src="/static/icon/setup9.png" mode="aspectFit"></image>
				<text class="item__label">医生入驻</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view> -->
			<view class="item" @click="gorichtext(1)">
				<image class="item__icon" src="/static/icon/setup3.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('用户协议') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item" @click="gorichtext(2)">
				<image class="item__icon" src="/static/icon/setup5.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('隐私政策') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<!-- <view class="item" @click="openLan">
				<image class="item__icon" src="/static/icon/setup4.png" mode="aspectFit"></image>
				<text class="item__label">语言切换</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item" @click="goAbout">
				<image class="item__icon" src="/static/icon/setup6.png" mode="aspectFit"></image>
				<text class="item__label">关于我们</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view> -->
			<view class="item item--last" @click="opentips">
				<image class="item__icon" src="/static/icon/setup7.png" mode="aspectFit"></image>
				<text class="item__label">{{ t('注销账号') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="logout-btn" @click="outLogin" v-if="loginToken">{{ t('退出登录') }}</view>
		<view class="logout-btn logout-btn--brand" @click="goLogin" v-else>{{ t('去登录') }}</view>

		<LanPop ref="lanpop" />
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import LanPop from '@/components/LanPop/LanPop.vue'
	import { clearAuthStorage } from '@/services/utils/http.js'
	import i18n from '@/locale/mixin.js'
	import { getLanguage } from '@/locale/index.js'

	export default {
		components: { GlassNavbar, LanPop },
		mixins: [i18n],
		data() {
			return {
				loginToken: false
			}
		},
		onShow() {
			this.loginToken = !!uni.getStorageSync('PawFamToken')
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			ensureLogin() {
				if (this.loginToken) return true
				uni.navigateTo({ url: '/pages/login/login' })
				return false
			},
			goUserinfo() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/userInfo' })
			},
			goAccount() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/accountSwitch' })
			},
			goAddress() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/address' })
			},
			goRanking() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/ranking' })
			},
			goMerchant() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/merchant' })
			},
			goAddDoctor() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/addDoctor' })
			},
			gorichtext(num) {
				const path = getLanguage() === 'zhCN' ? '/pages/mine/agreement' : '/pages/mine/agreementEn'
				uni.navigateTo({ url: path + '?type=' + num })
			},
			openLan() {
				this.$refs.lanpop && this.$refs.lanpop.open()
			},
			goAbout() {
				uni.navigateTo({ url: '/pages/mine/aboutUs' })
			},
			goLogin() {
				uni.navigateTo({ url: '/pages/login/login' })
			},
			opentips() {
				if (!this.ensureLogin()) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('注销账号申请提交后将进入审核，确定继续吗？'),
					success: (res) => {
						if (!res.confirm) return
						uni.showToast({ icon: 'none', title: this.t('注销申请已提交，请等待审核') })
					}
				})
			},
			outLogin() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定退出登录吗？'),
					success: (res) => {
						if (!res.confirm) return
						clearAuthStorage({ purgeCurrentFromAccountList: true })
						this.loginToken = false
						uni.showToast({ icon: 'none', title: this.t('已退出登录') })
						setTimeout(() => {
							uni.reLaunch({ url: '/pages/mine/mine' })
						}, 500)
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.setup {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.box {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		margin-bottom: 24rpx;
		padding: 0 32rpx;
		overflow: hidden;
	}

	.item {
		display: flex;
		align-items: center;
		height: 100rpx;
		border-bottom: 2rpx solid #ebebeb;

		&--last {
			border-bottom: none;
		}

		&__icon {
			width: 40rpx;
			height: 40rpx;
			flex-shrink: 0;
		}

		&__label {
			flex: 1;
			padding-left: 28rpx;
			font-size: $paw-font-xl;
			color: $paw-text;
			font-weight: $paw-weight-medium;

			&--danger {
				color: $paw-danger;
			}

			&--brand {
				color: $paw-brand-dark;
			}
		}
	}

	.logout-btn {
		margin-top: 8rpx;
		height: 96rpx;
		line-height: 96rpx;
		text-align: center;
		font-size: $paw-font-xl;
		font-weight: $paw-weight-semibold;
		color: $paw-danger;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&--brand {
			color: $paw-brand-dark;
		}
	}
</style>

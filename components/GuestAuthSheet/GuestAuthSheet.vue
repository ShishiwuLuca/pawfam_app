<template>
	<uni-popup ref="popup" type="center" :is-mask-click="true" @change="onChange">
		<view class="sheet">
			<view class="sheet__close" @click="cancel">
				<uni-icons type="closeempty" size="18" color="#8A94A0"></uni-icons>
			</view>
			<text class="sheet__title">{{ t('请选择身份') }}</text>
			<view class="sheet__agree" @click="agreed = !agreed">
				<uni-icons
					:type="agreed ? 'checkbox-filled' : 'circle'"
					:color="agreed ? '#1EB3FF' : '#C0C4CC'"
					size="20"
				></uni-icons>
				<view class="sheet__agree-text">
					{{ t('已阅读并同意') }}
					<text @click.stop="openAgreement(1)">{{ t('用户协议') }}</text>
					&
					<text @click.stop="openAgreement(2)">{{ t('隐私政策') }}</text>
				</view>
			</view>
			<view class="sheet__btn" @click="goLogin">{{ t('去登录') }}</view>
			<view class="sheet__btn sheet__btn--ghost" @click="continueGuest">{{ t('游客继续') }}</view>
		</view>
	</uni-popup>
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import { getLanguage } from '@/locale/index.js'
	import { guestLogin } from '@/services/utils/request.js'
	import { clearSessionCache } from '@/stores/session.js'
	import { buildLoginUrl, getDeviceId, markGuest } from '@/utils/guest.js'

	export default {
		name: 'GuestAuthSheet',
		mixins: [i18n],
		data() {
			return {
				agreed: false,
				busy: false,
				visible: false,
				redirect: '',
				loginRedirect: '',
				leaving: false
			}
		},
		methods: {
			isOpen() {
				return this.visible
			},
			open(opt = {}) {
				this.redirect = opt.redirect || ''
				this.loginRedirect = opt.loginRedirect != null ? opt.loginRedirect : this.redirect
				this._onGuest = typeof opt.onGuest === 'function' ? opt.onGuest : null
				this._onCancel = typeof opt.onCancel === 'function' ? opt.onCancel : null
				this.agreed = false
				this.busy = false
				this.leaving = false
				this.$refs.popup.open()
			},
			onChange(e) {
				this.visible = !!(e && e.show)
				if (e.show || this.leaving) return
				const cancel = this._onCancel
				this._onCancel = null
				this._onGuest = null
				if (cancel) cancel()
			},
			cancel() {
				this.$refs.popup.close()
			},
			openAgreement(num) {
				const path = getLanguage() === 'zhCN' ? '/pages/mine/agreement' : '/pages/mine/agreementEn'
				uni.navigateTo({ url: path + '?type=' + num })
			},
			goLogin() {
				this.leaving = true
				this._onCancel = null
				this.$refs.popup.close()
				uni.navigateTo({
					url: buildLoginUrl({ redirect: this.loginRedirect || this.redirect })
				})
			},
			continueGuest() {
				if (this.busy) return
				if (!this.agreed) {
					uni.showToast({ icon: 'none', title: this.t('请勾选用户协议和隐私政策') })
					return
				}
				this.busy = true
				uni.showLoading({ title: this.t('登录中'), mask: true })
				guestLogin({ device_id: getDeviceId() }).then((res) => {
					uni.hideLoading()
					this.busy = false
					if (!res || res.code !== 200 || !res.data || !res.data.token) {
						uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('登录失败') })
						return
					}
					this.saveGuest(res.data)
					const redirect = this.redirect
					const onGuest = this._onGuest
					this.leaving = true
					this._onCancel = null
					this._onGuest = null
					this.$refs.popup.close()
					if (onGuest) onGuest()
					if (redirect) {
						uni.navigateTo({
							url: redirect,
							fail: () => uni.redirectTo({ url: redirect })
						})
					}
				}).catch(() => {
					uni.hideLoading()
					this.busy = false
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			saveGuest(data) {
				clearSessionCache()
				uni.setStorageSync('PawFamUID', data.uid)
				uni.setStorageSync('PawFamToken', data.token)
				const stillGuest = data.isGuest !== false && data.isGuest !== 0 && data.isGuest !== '0'
				markGuest(stillGuest)
				uni.setStorageSync('isNewLogin', false)
				uni.removeStorageSync('myUserpass')
				uni.removeStorageSync('myUsername')
			}
		}
	}
</script>

<style lang="scss" scoped>
	.sheet {
		width: 620rpx;
		box-sizing: border-box;
		padding: 48rpx 40rpx 36rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		position: relative;
	}

	.sheet__close {
		position: absolute;
		top: 20rpx;
		right: 20rpx;
		width: 56rpx;
		height: 56rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.sheet__title {
		display: block;
		font-size: $paw-font-xl;
		font-weight: $paw-weight-bold;
		color: $paw-text;
		text-align: center;
	}

	.sheet__agree {
		display: flex;
		align-items: flex-start;
		margin-top: 32rpx;
		color: $paw-muted;
		font-size: $paw-font-sm;
	}

	.sheet__agree-text {
		margin-left: 8rpx;
		line-height: 1.5;

		text {
			color: $paw-brand-dark;
			margin: 0 6rpx;
		}
	}

	.sheet__btn {
		@include paw-btn-primary;
		margin-top: 28rpx;
	}

	.sheet__btn--ghost {
		@include paw-btn-ghost;
		background: $paw-white;
		margin-top: 16rpx;
	}
</style>

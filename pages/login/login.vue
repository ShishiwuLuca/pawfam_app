<template>
	<view class="login">
		<view class="back" @click="goback">
			<uni-icons type="back" size="20" color="#1A2B3A"></uni-icons>
		</view>
		<view class="lang" @click="openLan">
			<image
				class="lang__icon"
				:src="langIconSrc"
				mode="aspectFit"
			></image>
		</view>
		<view class="top">
			<view class="hero-text">
				<text class="hero-text__title">{{ heroTitle }}</text>
				<text class="hero-text__sub">{{ heroSub }}</text>
			</view>
			<image
				class="img"
				:key="mascotKey"
				:src="mascotSrc"
				mode="aspectFit"
			></image>
			<view class="detail">
				<view class="resType">
					<view
						class="resType__item"
						:class="{ 'resType__item--active': resType === 2 }"
						@click="resType = 2"
					>{{ t('邮箱') }}</view>
					<view
						class="resType__item"
						:class="{ 'resType__item--active': resType === 1 }"
						@click="resType = 1"
					>{{ t('手机') }}</view>
				</view>

				<view class="inputbox" v-if="type=='login'">
					<AppInput
						v-if="resType==1"
						v-model="phone"
						type="tel"
						:placeholder="t('请输入手机号')"
						@focus="onFieldFocus('account')"
						@blur="onFieldBlur(false)"
					>
						<template #prefix>
							<CountryCodePicker v-model="zone" />
						</template>
					</AppInput>
					<AppInput
						v-else
						v-model="email"
						type="text"
						:placeholder="t('请输入邮箱')"
						@focus="onFieldFocus('account')"
						@blur="onFieldBlur(false)"
					/>
					<AppInput
						v-model="cipher"
						:placeholder="t('请输入密码')"
						:password="password"
						@focus="onFieldFocus('cipher', true)"
						@blur="onFieldBlur(true)"
					>
						<template #suffix>
							<uni-icons :type="password?'eye-slash':'eye'" size="20" @click="togglePassword('password')"></uni-icons>
						</template>
					</AppInput>
					<view class="Forget" @click="type='resetpwd'">{{ t('忘记密码？') }}</view>
				</view>

				<view class="inputbox" v-if="type=='setpwd' || type=='resetpwd' || type=='bind'">
					<AppInput
						v-if="resType==1"
						v-model="phone"
						type="tel"
						:placeholder="t('请输入手机号')"
						@focus="onFieldFocus('account')"
						@blur="onFieldBlur(false)"
					>
						<template #prefix>
							<CountryCodePicker v-model="zone" />
						</template>
					</AppInput>
					<AppInput
						v-else
						v-model="email"
						type="text"
						:placeholder="t('请输入邮箱')"
						@focus="onFieldFocus('account')"
						@blur="onFieldBlur(false)"
					/>
					<AppInput
						v-model="phonecode"
						type="number"
						:placeholder="t('请输入验证码')"
						:action-text="timeshow ? t('发送') : (count + ' s')"
						:action-disabled="!timeshow"
						@focus="onFieldFocus('code')"
						@blur="onFieldBlur(false)"
						@action="getphoneCode"
					/>
					<AppInput
						v-model="cipher"
						:placeholder="t('请输入密码')"
						:password="password"
						@focus="onFieldFocus('cipher', true)"
						@blur="onFieldBlur(true)"
					>
						<template #suffix>
							<uni-icons :type="password?'eye-slash':'eye'" size="20" @click="togglePassword('password')"></uni-icons>
						</template>
					</AppInput>
					<AppInput
						v-model="ciphers"
						:placeholder="t('请再次输入密码')"
						:password="passwords"
						@focus="onFieldFocus('ciphers', true)"
						@blur="onFieldBlur(true)"
					>
						<template #suffix>
							<uni-icons :type="passwords?'eye-slash':'eye'" size="20"
								@click="togglePassword('passwords')"></uni-icons>
						</template>
					</AppInput>
					<AppInput
						v-if="type=='setpwd'"
						v-model="ref_code"
						:placeholder="t('邀请码（选填）')"
						@focus="onFieldFocus('ref')"
						@blur="onFieldBlur(false)"
					/>
				</view>

				<view class="tips">
					<uni-icons :type="check?'checkbox-filled':'circle'" :color="check?'#1EB3FF':''" size="20"
						@click="check=!check"></uni-icons>
					<view class="code">
						{{ t('已阅读并同意') }}
						<text @click="gorichtext(1)">{{ t('用户协议') }}</text>
						&
						<text @click="gorichtext(2)">{{ t('隐私政策') }}</text>
					</view>
				</view>

				<template v-if="type=='login'">
					<view class="btn" @click="tologin()">{{ t('登录') }}</view>
					<view class="btn btn2" @click="type='setpwd'">{{ t('立即注册') }}</view>
				</template>
				<template v-if="type=='bind'">
					<view class="btn" @click="toBind()">{{ t('绑定账号') }}</view>
					<text class="guest-note">{{ t('绑定后订单和问诊记录会保留在这个账号') }}</text>
				</template>
				<template v-if="type=='setpwd'">
					<view class="btn" @click="tosetpwd()">{{ t('立即注册') }}</view>
					<view class="btn btn2" @click="type='login'">{{ t('登录') }}</view>
				</template>
				<template v-if="type=='resetpwd'">
					<view class="btn" @click="tochange()">{{ t('修改密码') }}</view>
					<view class="btn btn2" @click="type='login'">{{ t('登录') }}</view>
				</template>
			</view>
		</view>
	</view>
	<LanPop ref="lanpop" />
	<AppLoading />
</template>

<script>
	import {
		register,
		login,
		bindGuest,
		updateLoginPwd,
		sendMessage,
		sendEmall
	} from "@/services/utils/request.js"
	import { markGuest, safeRedirect } from '@/utils/guest.js'
	import CountryCodePicker from '@/components/CountryCodePicker/CountryCodePicker.vue'
	import AppLoading from '@/components/AppLoading/AppLoading.vue'
	import LanPop from '@/components/LanPop/LanPop.vue'
	import { clearSessionCache, invalidateUser } from '@/stores/session.js'
	import { getLanguage } from '@/locale/index.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: {
			CountryCodePicker,
			AppLoading,
			LanPop
		},
		mixins: [i18n],
		data() {
			return {
				pwdFocus: false,
				password: true,
				passwords: true,
				check: false,
				type: 'login',
				resType: 2,
				phone: '',
				phonecode: '',
				email: '',
				ref_code: '',
				timeshow: true,
				count: '',
				timer: null,
				cipher: '',
				ciphers: '',
				zone: '86',
				fromAccountSwitch: false,
				redirect: '',
			}
		},
		computed: {
			heroTitle() {
				if (this.type === 'setpwd') return this.t('欢迎加入')
				if (this.type === 'resetpwd') return this.t('找回密码')
				if (this.type === 'bind') return this.t('绑定账号')
				return this.t('欢迎回来')
			},
			heroSub() {
				if (this.type === 'setpwd') return this.t('注册 PawFam 账号')
				if (this.type === 'resetpwd') return this.t('验证后设置新密码')
				if (this.type === 'bind') return this.t('绑定手机或邮箱后继续使用')
				return this.t('登录你的 PawFam')
			},
			// 输入密码时捂眼；失焦后睁眼
			coverEyes() {
				return this.pwdFocus
			},
			mascotSrc() {
				return this.coverEyes ? '/static/login/img-act.png' : '/static/login/img.png'
			},
			mascotKey() {
				return this.coverEyes ? 'act' : 'idle'
			},
			langIconSrc() {
				const lang = this.localeState.lang
				if (lang === 'zhCN') return '/static/icon/lang_c.png'
				if (lang === 'fr') return '/static/icon/lang_f.png'
				return '/static/icon/lang_e.png'
			}
		},
		watch: {
			phone(val) {
				if (val && val.charAt(0) == '0') {
					this.phone = val.slice(1);
				}
			}
		},
		onLoad(option) {
			uni.hideLoading()
			this.ref_code = option.refCode || ''
			this.type = option.type || 'login'
			this.fromAccountSwitch = option.fromAccountSwitch == 1 || option.fromAccountSwitch === '1'
			this.redirect = safeRedirect(option.redirect)
			if (option.mode === 'bind') {
				this.type = uni.getStorageSync('PawFamToken') ? 'bind' : 'login'
			}
		},
		onUnload() {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
		},
		methods: {
			onFieldFocus(field, isPwd = false) {
				if (isPwd) this.pwdFocus = true
			},
			onFieldBlur(isPwd = false) {
				setTimeout(() => {
					if (isPwd) this.pwdFocus = false
				}, 120)
			},
			togglePassword(field) {
				this[field] = !this[field]
				this.pwdFocus = !!this[field]
			},
			goback() {
				uni.reLaunch({
					url: '/pages/index/index'
				})
			},
			ensureAccount() {
				if (this.resType == 1) {
					if (!this.phone) {
						uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
						return false
					}
				} else if (!this.email) {
					uni.showToast({ icon: 'none', title: this.t('请输入邮箱') })
					return false
				}
				return true
			},
			tosetpwd() {
				if (!this.ensureAccount()) return
				if (!this.phonecode) return uni.showToast({ icon: 'none', title: this.t('请输入验证码') })
				if (!this.cipher) return uni.showToast({ icon: 'none', title: this.t('请输入密码') })
				if (this.cipher != this.ciphers) return uni.showToast({ icon: 'none', title: this.t('两次密码不一致') })
				if (!this.check) return uni.showToast({ icon: 'none', title: this.t('请勾选用户协议和隐私政策') })

				uni.showLoading({ title: this.t('注册中'), mask: true })
				register({
					type: this.resType,
					phone: this.resType == 1 ? this.phone : this.email,
					code: this.phonecode,
					ref_code: this.ref_code || '',
					password: this.cipher,
					prefix: this.zone
				}).then(res => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('注册失败') })
					}
					uni.showToast({ icon: 'none', title: this.t('注册成功') })
					this.type = 'login'
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			tochange() {
				if (!this.ensureAccount()) return
				if (!this.phonecode) return uni.showToast({ icon: 'none', title: this.t('请输入验证码') })
				if (!this.cipher) return uni.showToast({ icon: 'none', title: this.t('请输入密码') })
				if (this.cipher != this.ciphers) return uni.showToast({ icon: 'none', title: this.t('两次密码不一致') })
				if (!this.check) return uni.showToast({ icon: 'none', title: this.t('请勾选用户协议和隐私政策') })

				uni.showLoading({ title: this.t('提交中'), mask: true })
				updateLoginPwd({
					phone: this.resType == 1 ? this.phone : this.email,
					code: this.phonecode,
					new_pwd: this.cipher,
					type: this.resType,
				}).then(res => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('修改失败') })
					}
					uni.showToast({ icon: 'none', title: this.t('修改成功') })
					this.type = 'login'
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			tologin() {
				if (!this.ensureAccount()) return
				if (!this.cipher) return uni.showToast({ icon: 'none', title: this.t('请输入密码') })
				if (!this.check) return uni.showToast({ icon: 'none', title: this.t('请勾选用户协议和隐私政策') })

				uni.showLoading({ title: this.t('登录中'), mask: true })
				login({
					phone: this.resType == 1 ? this.phone : this.email,
					password: this.cipher,
					type: this.resType,
				}).then(res => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('登录失败') })
					}
					this.afterAuth(res.data, false)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			afterAuth(data, guest) {
				clearSessionCache()
				uni.setStorageSync('PawFamUID', data.uid)
				uni.setStorageSync('PawFamToken', data.token)
				const stillGuest = guest && data.isGuest !== false && data.isGuest !== 0 && data.isGuest !== '0'
				markGuest(stillGuest)
				uni.setStorageSync('isNewLogin', stillGuest ? false : data.isNewLogin)
				uni.removeStorageSync('myUserpass')
				if (!stillGuest && !guest) {
					uni.setStorageSync('myUsername', data.huanxinAccount || (this.resType == 1 ? this.phone : this.email))
					this.savePetUserList(data)
				} else {
					uni.removeStorageSync('myUsername')
				}
				const redirect = this.redirect
				if (redirect) {
					const pages = getCurrentPages()
					const prev = pages.length > 1 ? pages[pages.length - 2] : null
					const prevRoute = prev && prev.route ? '/' + prev.route : ''
					if (prevRoute && redirect.split('?')[0] === prevRoute) {
						uni.navigateBack()
						return
					}
					uni.redirectTo({
						url: redirect,
						fail: () => uni.reLaunch({ url: redirect })
					})
					return
				}
				uni.reLaunch({ url: '/pages/index/index' })
			},
			toBind() {
				if (!uni.getStorageSync('PawFamToken')) {
					this.type = 'login'
					return
				}
				if (!this.ensureAccount()) return
				if (!this.phonecode) return uni.showToast({ icon: 'none', title: this.t('请输入验证码') })
				if (!this.cipher || this.cipher.length < 6) return uni.showToast({ icon: 'none', title: this.t('密码至少 6 位') })
				if (this.cipher != this.ciphers) return uni.showToast({ icon: 'none', title: this.t('两次密码不一致') })
				if (!this.check) return uni.showToast({ icon: 'none', title: this.t('请勾选用户协议和隐私政策') })
				uni.showLoading({ title: this.t('提交中'), mask: true })
				bindGuest({
					type: this.resType,
					phone: this.resType == 1 ? this.phone : this.email,
					code: this.phonecode,
					password: this.cipher,
					prefix: this.zone
				}).then((res) => {
					uni.hideLoading()
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('绑定失败') })
					}
					markGuest(false)
					invalidateUser()
					uni.showToast({ icon: 'none', title: this.t('绑定成功') })
					setTimeout(() => {
						uni.navigateBack({ fail: () => uni.reLaunch({ url: '/pages/mine/mine' }) })
					}, 600)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			savePetUserList(data) {
				let petUserList = uni.getStorageSync('petUserList')
				if (!Array.isArray(petUserList)) petUserList = []
				const currentAccount = this.resType == 1 ? this.phone : this.email
				const foundIndex = petUserList.findIndex((item) => {
					return item.phone === currentAccount || (data.huanxinAccount && item.huanxinAccount === data.huanxinAccount)
				})
				const account = {
					token: data.token,
					phone: currentAccount,
					PawFamToken: data.token,
					huanxinAccount: data.huanxinAccount || '',
					avater: '',
					name: ''
				}
				if (foundIndex >= 0) {
					const prev = petUserList[foundIndex]
					petUserList[foundIndex] = {
						token: account.token,
						phone: account.phone,
						PawFamToken: account.PawFamToken,
						huanxinAccount: account.huanxinAccount,
						avater: prev.avater || '',
						name: prev.name || ''
					}
				} else {
					petUserList.push(account)
				}
				// 清理历史明文密码字段
				petUserList = petUserList.map((item) => {
					const { password, ...rest } = item || {}
					return rest
				})
				uni.setStorageSync('petUserList', petUserList)
			},
			startCountdown() {
				const TIME_COUNT = 60
				if (this.timer) return
				this.count = TIME_COUNT
				this.timeshow = false
				this.timer = setInterval(() => {
					if (this.count > 0 && this.count <= TIME_COUNT) {
						this.count--
					} else {
						this.timeshow = true
						clearInterval(this.timer)
						this.timer = null
					}
				}, 1000)
			},
			getphoneCode() {
				if (this.resType == 1) {
					if (!this.phone) return uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
					uni.showLoading({ title: this.t('发送中'), mask: true })
					sendMessage({
						phone: this.phone,
						prefix: this.zone
					}).then(res => {
						uni.hideLoading()
						if (res.code !== 200) {
							return uni.showToast({ icon: 'none', title: res.msg || this.t('发送失败') })
						}
						uni.showToast({ icon: 'none', title: this.t('验证码已发送') })
						this.startCountdown()
					}).catch(() => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('网络异常') })
					})
				} else {
					if (!this.email) return uni.showToast({ icon: 'none', title: this.t('请输入邮箱') })
					uni.showLoading({ title: this.t('发送中'), mask: true })
					sendEmall({
						email: this.email
					}).then(res => {
						uni.hideLoading()
						if (res.code !== 200) {
							return uni.showToast({ icon: 'none', title: res.msg || this.t('发送失败') })
						}
						uni.showToast({ icon: 'none', title: this.t('验证码已发送') })
						this.startCountdown()
					}).catch(() => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('网络异常') })
					})
				}
			},
			gorichtext(num) {
				const path = getLanguage() === 'zhCN' ? '/pages/mine/agreement' : '/pages/mine/agreementEn'
				uni.navigateTo({ url: path + '?type=' + num })
			},
			openLan() {
				this.$refs.lanpop && this.$refs.lanpop.open()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.login {
		min-height: 100vh;
		background: $paw-bg;

		.back {
			position: fixed;
			top: calc(var(--status-bar-height) + 20rpx);
			left: $page-padding-x;
			width: $paw-icon-btn;
			height: $paw-icon-btn;
			@include paw-glass(rgba(255, 255, 255, 0.72), 12px);
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: $paw-radius-circle;
			z-index: 99;
			border: 1rpx solid rgba(255, 255, 255, 0.6);
			box-shadow: 0 8rpx 20rpx rgba(30, 179, 255, 0.12);
		}

		.lang {
			position: fixed;
			top: calc(var(--status-bar-height) + 20rpx);
			right: $page-padding-x;
			width: $paw-icon-btn;
			height: $paw-icon-btn;
			@include paw-glass(rgba(255, 255, 255, 0.72), 12px);
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: $paw-radius-circle;
			z-index: 99;
			border: 1rpx solid rgba(255, 255, 255, 0.6);
			box-shadow: 0 8rpx 20rpx rgba(30, 179, 255, 0.12);

			&:active {
				opacity: 0.85;
				transform: scale(0.96);
			}

			&__icon {
				width: 40rpx;
				height: 40rpx;
			}
		}

		.top {
			width: 100%;
			height: 520rpx;
			background: $paw-gradient-brand-v;
			position: relative;

			.hero-text {
				position: absolute;
				top: 160rpx;
				left: 56rpx;
				z-index: 2;
				display: flex;
				flex-direction: column;

				&__title {
					font-size: $paw-font-hero;
					font-weight: $paw-weight-bold;
					color: $paw-text;
					line-height: 1.25;
				}

				&__sub {
					margin-top: $paw-space-2;
					font-size: $paw-font-base;
					color: rgba(26, 43, 58, 0.65);
					line-height: 1.4;
				}
			}

			.img {
				position: absolute;
				top: 135rpx;
				right: 24rpx;
				width: 360rpx;
				height: 300rpx;
				z-index: 6;
				pointer-events: none;
			}
		}

		.detail {
			width: 100%;
			box-sizing: border-box;
			min-height: 80vh;
			border-radius: $paw-radius-sheet $paw-radius-sheet 0 0;
			position: absolute;
			top: 400rpx;
			z-index: 4;
			background-color: $paw-white;
			padding: $page-padding-x $page-padding-x 80rpx;
			box-shadow: 0 -12rpx 40rpx rgba(30, 179, 255, 0.08);

			.resType {
				display: flex;
				align-items: center;
				width: 100%;
				padding: $paw-space-1;
				margin: 0 auto 28rpx;
				box-sizing: border-box;
				border-radius: $paw-radius-pill;
				background: $paw-brand-tint-2;
				border: 1rpx solid rgba(30, 179, 255, 0.14);

				&__item {
					flex: 1;
					height: 72rpx;
					line-height: 72rpx;
					text-align: center;
					border-radius: $paw-radius-pill;
					font-size: $paw-font-lg;
					font-weight: $paw-weight-medium;
					color: $paw-muted;
					transition: all 0.2s ease;

					&--active {
						color: $paw-white;
						font-weight: $paw-weight-semibold;
						background: $paw-gradient-brand;
						box-shadow: 0 8rpx 18rpx rgba(30, 179, 255, 0.28);
					}

					&:active {
						opacity: 0.9;
					}
				}
			}

			.inputbox {
				min-height: 420rpx;
				display: flex;
				flex-direction: column;
				justify-content: center;

				.Forget {
					line-height: 50rpx;
					text-align: right;
					font-size: $paw-font-md;
					font-weight: $paw-weight-medium;
					color: $paw-brand-dark;
				}
			}

			.tips {
				display: flex;
				align-items: center;
				color: $paw-muted;
				font-size: $paw-font-sm;
				font-weight: $paw-weight-medium;
				margin: $paw-space-4 0;

				.code {
					margin-left: $paw-space-1;
				}

				text {
					color: $paw-brand-dark;
					margin: 0 6rpx;
				}
			}

			.btn {
				@include paw-btn-primary;
				margin: $paw-space-5 0;
			}

			.btn2 {
				@include paw-btn-ghost;
				background: $paw-white;
			}

			.guest-note {
				display: block;
				margin-top: -12rpx;
				text-align: center;
				font-size: $paw-font-sm;
				color: $paw-text-secondary;
				line-height: 1.5;
			}
		}
	}
</style>

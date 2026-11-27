<template>
	<view class="userinfo">
		<GlassNavbar ref="navbar" :title="t('个人信息')" />

		<view class="avatar" @click="uploadImg">
			<image class="avatar__img" :src="avatarSrc" mode="aspectFill"></image>
			<view class="avatar__mask">
				<image class="avatar__cam" src="/static/icon/camera.png" mode="aspectFit"></image>
			</view>
		</view>

		<!-- <view class="stats">
			<view class="stats__item">
				<text class="stats__num">{{ userdate.money || '0.00' }}</text>
				<text class="stats__label">余额</text>
			</view>
			<view class="stats__item">
				<text class="stats__num">{{ userdate.integral || '0.00' }}</text>
				<text class="stats__label">积分</text>
			</view>
			<view class="stats__item">
				<text class="stats__num">{{ userdate.couponCount || 0 }}</text>
				<text class="stats__label">优惠券</text>
			</view>
			<view class="stats__item">
				<text class="stats__num">VIP{{ userdate.vipLevel || 0 }}</text>
				<text class="stats__label">会员</text>
			</view>
		</view> -->

		<view class="box">
			<view class="item border">
				<text class="item__label">{{ t('昵称') }}</text>
				<input
					class="item__input"
					:placeholder="t('请输入昵称')"
					v-model="userdate.name"
					@blur="upName"
				/>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item border">
				<text class="item__label">{{ t('手机号') }}</text>
				<text class="item__value" v-if="userdate.phone">{{ maskedPhone }}</text>
				<text class="item__value item__value--link" v-else @click="openBind">{{ t('绑定手机号') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="item border">
				<text class="item__label">{{ t('邮箱') }}</text>
				<text class="item__value">{{ userdate.email || t('未绑定') }}</text>
			</view>
			<view class="item" @click="copyRefCode">
				<text class="item__label">{{ t('邀请码') }}</text>
				<text class="item__value item__value--link">{{ userdate.refCode || '-' }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="box">
			<view class="item border">
				<text class="item__label">{{ t('获赞') }}</text>
				<text class="item__value">{{ userdate.likeArticleCount || 0 }}</text>
			</view>
			<view class="item border">
				<text class="item__label">{{ t('关注') }}</text>
				<text class="item__value">{{ userdate.attentionCount || 0 }}</text>
			</view>
			<view class="item border">
				<text class="item__label">{{ t('粉丝') }}</text>
				<text class="item__value">{{ userdate.fansCount || 0 }}</text>
			</view>
			<view class="item">
				<text class="item__label">UID</text>
				<text class="item__value">{{ userdate.uid || '-' }}</text>
			</view>
		</view>

		<uni-popup ref="bindPop" type="center" :is-mask-click="true">
			<view class="bind-pop">
				<text class="bind-pop__title">{{ t('绑定手机号') }}</text>
				<AppInput v-model="phone" type="tel" :placeholder="t('请输入手机号')">
					<template #prefix>
						<CountryCodePicker v-model="zone" />
					</template>
				</AppInput>
				<AppInput
					v-model="phonecode"
					type="number"
					:placeholder="t('请输入验证码')"
					:action-text="codeActionText"
					:action-disabled="!timeshow"
					@action="getphoneCode"
				/>
				<view class="bind-pop__btns">
					<view class="bind-pop__btn bind-pop__btn--ghost" @click="closeBind">{{ t('取消') }}</view>
					<view class="bind-pop__btn" @click="onsubmit">{{ t('确定') }}</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppInput from '@/components/AppInput/AppInput.vue'
	import CountryCodePicker from '@/components/CountryCodePicker/CountryCodePicker.vue'
	import {
		userInfo,
		setPhoto,
		setUserName,
		sendMessage,
		bindPhone
	} from '@/services/utils/request.js'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import { setCachedUser } from '@/stores/session.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, AppInput, CountryCodePicker },
		mixins: [i18n],
		data() {
			return {
				userdate: {
					uid: '',
					name: '',
					prefix: '',
					phone: '',
					email: '',
					img: '',
					refCode: '',
					money: '0.00',
					integral: '0.00',
					vipLevel: 0,
					couponCount: 0,
					likeArticleCount: 0,
					attentionCount: 0,
					fansCount: 0
				},
				phone: '',
				phonecode: '',
				timeshow: true,
				count: 0,
				timer: null,
				zone: '86'
			}
		},
		computed: {
			avatarSrc() {
				return this.userdate.img || '/static/logo.png'
			},
			codeActionText() {
				return this.timeshow ? this.t('发送') : `${this.count} s`
			},
			maskedPhone() {
				const val = this.userdate.phone
				if (!val) return ''
				if (this.isEmail(val)) return '**********'
				const prefix = this.userdate.prefix ? `+${this.userdate.prefix} ` : ''
				if (val.length > 10) {
					return prefix + val.replace(/(.{3}).*(.{3})/, '$1***$2')
				}
				return prefix + val
			}
		},
		onLoad() {
			this.getuserInfo()
		},
		onUnload() {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			isEmail(str) {
				return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(str || '')
			},
			openBind() {
				this.$refs.bindPop && this.$refs.bindPop.open()
			},
			closeBind() {
				this.$refs.bindPop && this.$refs.bindPop.close()
			},
			copyRefCode() {
				const code = this.userdate.refCode
				if (!code) return
				uni.setClipboardData({
					data: String(code),
					success: () => uni.showToast({ icon: 'none', title: this.t('邀请码已复制') })
				})
			},
			getuserInfo() {
				uni.showLoading({ title: this.t('加载中') })
				userInfo().then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('获取失败') })
						return
					}
					const d = res.data || {}
					this.userdate = {
						uid: d.uid || '',
						name: d.name || '',
						prefix: d.prefix || '',
						phone: d.phone || '',
						email: d.email || '',
						img: d.img || '',
						refCode: d.refCode || '',
						money: d.money ?? '0.00',
						integral: d.integral ?? '0.00',
						vipLevel: d.vipLevel || 0,
						couponCount: d.couponCount || 0,
						likeArticleCount: d.likeArticleCount || 0,
						attentionCount: d.attentionCount || 0,
						fansCount: d.fansCount || 0
					}
					setCachedUser(d)
					if (d.prefix) this.zone = String(d.prefix)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			uploadImg() {
				uni.chooseImage({
					count: 1,
					success: (chooseImageRes) => {
						const tempFilePaths = chooseImageRes.tempFilePaths
						uni.showLoading({ title: this.t('上传中') })
						uni.uploadFile({
							url: config.baseurl + '/api/upload',
							filePath: tempFilePaths[0],
							name: 'file',
							header: getRequestHeaders(),
							success: (uploadFileRes) => {
								let ret
								try {
									ret = JSON.parse(uploadFileRes.data)
								} catch (e) {
									uni.hideLoading()
									uni.showToast({ icon: 'none', title: this.t('上传失败') })
									return
								}
								if (ret.code !== 200) {
									uni.hideLoading()
									uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
									return
								}
								setPhoto({ photo: ret.data.imgUrl }).then((res) => {
									uni.hideLoading()
									if (res.code !== 200) {
										uni.showToast({ icon: 'none', title: res.msg || this.t('保存失败') })
										return
									}
									this.getuserInfo()
								}).catch(() => {
									uni.hideLoading()
									uni.showToast({ icon: 'none', title: this.t('网络异常') })
								})
							},
							fail: () => {
								uni.hideLoading()
								uni.showToast({ icon: 'none', title: this.t('上传失败') })
							}
						})
					}
				})
			},
			upName() {
				const name = (this.userdate.name || '').trim()
				if (!name) {
					uni.showToast({ icon: 'none', title: this.t('请输入昵称') })
					return
				}
				uni.showLoading({ title: this.t('保存中') })
				setUserName({ name }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('保存失败') })
						return
					}
					uni.showToast({ icon: 'none', title: this.t('已保存') })
					this.getuserInfo()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			getphoneCode() {
				if (!this.timeshow) return
				if (!this.phone) {
					uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
					return
				}
				uni.showLoading({ title: this.t('发送中') })
				sendMessage({
					phone: this.phone,
					prefix: this.zone
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('发送失败') })
						return
					}
					const TIME_COUNT = 60
					this.count = TIME_COUNT
					this.timeshow = false
					if (this.timer) clearInterval(this.timer)
					this.timer = setInterval(() => {
						if (this.count > 0) {
							this.count--
						} else {
							this.timeshow = true
							clearInterval(this.timer)
							this.timer = null
						}
					}, 1000)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			onsubmit() {
				if (!this.phone) {
					uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
					return
				}
				if (!this.phonecode) {
					uni.showToast({ icon: 'none', title: this.t('请输入验证码') })
					return
				}
				uni.showLoading({ title: this.t('绑定中') })
				bindPhone({
					code: this.phonecode,
					prefix: this.zone,
					phone: this.phone
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('绑定失败') })
						return
					}
					this.closeBind()
					this.phone = ''
					this.phonecode = ''
					uni.showToast({ icon: 'none', title: this.t('绑定成功') })
					this.getuserInfo()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.userinfo {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.avatar {
		width: 200rpx;
		height: 200rpx;
		margin: 24rpx auto 0;
		position: relative;
	}

	.avatar__img {
		width: 100%;
		height: 100%;
		border-radius: 50%;
		background: #e8eef3;
	}

	.avatar__mask {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: rgba(0, 0, 0, 0.28);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.avatar__cam {
		width: 64rpx;
		height: 64rpx;
	}

	.stats {
		margin-top: 32rpx;
		padding: 28rpx 12rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		display: flex;

		&__item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;
			min-width: 0;
		}

		&__num {
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.2;
		}

		&__label {
			margin-top: 8rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}
	}

	.box {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		margin-top: 24rpx;
		padding: 0 28rpx;
		overflow: hidden;
	}

	.item {
		display: flex;
		align-items: center;
		height: 100rpx;
	}

	.item.border {
		border-bottom: 1px solid #ebebeb;
	}

	.item__label {
		font-size: 28rpx;
		font-weight: 500;
		color: $paw-text;
		margin-right: 24rpx;
		flex-shrink: 0;
	}

	.item__input,
	.item__value {
		flex: 1;
		text-align: right;
		font-size: 28rpx;
		color: $paw-text-secondary;
		padding-right: 12rpx;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.item__input {
		height: 100rpx;
	}

	.item__value--link {
		color: $paw-brand;
	}

	.bind-pop {
		width: 650rpx;
		box-sizing: border-box;
		background: $paw-white;
		border-radius: 30rpx;
		padding: 40rpx 40rpx 32rpx;
	}

	.bind-pop__title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $paw-text;
		text-align: center;
		margin-bottom: 28rpx;
	}

	.bind-pop__btns {
		display: flex;
		justify-content: space-between;
		gap: 24rpx;
		margin-top: 32rpx;
	}

	.bind-pop__btn {
		flex: 1;
		height: 80rpx;
		border-radius: 40rpx;
		background: $paw-brand;
		color: #fff;
		font-size: 28rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.bind-pop__btn--ghost {
		background: #f0f4f8;
		color: $paw-text;
	}
</style>

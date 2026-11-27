<template>
	<view class="add-detail">
		<GlassNavbar ref="navbar" :title="type === 'edit' ? t('编辑地址') : t('添加地址')" />

		<view class="form">
			<AppInput :label="t('收件人')" v-model="formData.uname" :placeholder="t('请输入收件人姓名')" />
			<AppInput :label="t('手机号')" v-model="formData.phone" type="tel" :placeholder="t('请输入手机号')" />
			<AppInput :label="t('邮箱')" v-model="formData.email" :placeholder="t('邮箱（选填）')" />
			<AppInput :label="t('省 / 州')" v-model="formData.province" :placeholder="t('请输入省 / 州')" />
			<AppInput :label="t('城市')" v-model="formData.city" :placeholder="t('请输入城市')" />
			<AppInput :label="t('区 / 县 / 邮编')" v-model="formData.region" :placeholder="t('请输入区 / 县 / 邮编')" />
			<AppInput :label="t('详细地址')" :maxlength="300">
				<textarea
					class="addr-ta"
					v-model="formData.addr_info"
					:placeholder="t('详细地址 / 交货指示')"
					:maxlength="300"
				/>
			</AppInput>
		</view>

		<view class="switch-row">
			<text>{{ t('设为默认地址') }}</text>
			<switch :checked="formData.is_default == 1" color="#1EB3FF" @change="switch2Change" />
		</view>

		<view class="bottombox">
			<view class="btn" @click="changeadd">{{ t('保存') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppInput from '@/components/AppInput/AppInput.vue'
	import { addUserAddr, editUserAddr } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, AppInput },
		mixins: [i18n],
		data() {
			return {
				formData: {
					uname: '',
					phone: '',
					addr_info: '',
					province: '',
					city: '',
					region: '',
					is_default: 1,
					area: 1,
					email: ''
				},
				id: '',
				type: ''
			}
		},
		onLoad(option) {
			if (option.type === 'edit') {
				this.type = 'edit'
				const addressEdit = uni.getStorageSync('addressEdit') || {}
				this.formData.uname = addressEdit.uname || ''
				this.formData.phone = addressEdit.phone || ''
				this.formData.addr_info = addressEdit.addr_info || ''
				this.formData.province = addressEdit.province || ''
				this.formData.city = addressEdit.city || ''
				this.formData.region = addressEdit.region || ''
				this.formData.is_default = addressEdit.is_default
				this.formData.area = addressEdit.area || 1
				this.formData.email = addressEdit.email || ''
				this.id = addressEdit.id
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			switch2Change(e) {
				this.formData.is_default = e.detail.value ? 1 : 0
			},
			changeadd() {
				if (!this.formData.uname) return uni.showToast({ icon: 'none', title: this.t('请输入收件人') })
				if (!this.formData.phone) return uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
				if (!this.formData.province) return uni.showToast({ icon: 'none', title: this.t('请输入省/州') })
				if (!this.formData.city) return uni.showToast({ icon: 'none', title: this.t('请输入城市') })
				if (!this.formData.region) return uni.showToast({ icon: 'none', title: this.t('请输入区/县/邮编') })
				if (!this.formData.addr_info) return uni.showToast({ icon: 'none', title: this.t('请输入详细地址') })

				uni.showLoading({ title: this.t('保存中') })
				const done = (res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('保存失败') })
						return
					}
					uni.showToast({ icon: 'none', title: this.t('已保存') })
					setTimeout(() => uni.navigateBack(), 400)
				}
				const fail = () => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				}

				if (this.type === 'edit') {
					editUserAddr({ ...this.formData, id: this.id }).then(done).catch(fail)
				} else {
					addUserAddr(this.formData).then(done).catch(fail)
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.add-detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 240rpx;
		box-sizing: border-box;
	}

	.form {
		display: flex;
		flex-direction: column;
	}

	.addr-ta {
		width: 100%;
		min-height: 160rpx;
		padding: 20rpx 0;
		font-size: $paw-font-xl;
		color: $paw-text;
		line-height: 1.5;
		box-sizing: border-box;
	}

	.switch-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 8rpx;
		padding: 28rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		font-size: 28rpx;
		color: $paw-text;
	}

	.bottombox {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 40rpx calc(24rpx + env(safe-area-inset-bottom));
		background: linear-gradient(180deg, rgba(247, 251, 255, 0) 0%, $paw-bg 30%);
		box-sizing: border-box;
	}

	.btn {
		height: 92rpx;
		line-height: 92rpx;
		text-align: center;
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: $paw-radius-lg;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-btn;
	}
</style>

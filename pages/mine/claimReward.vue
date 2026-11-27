<template>
	<view class="clock-from">
		<GlassNavbar ref="navbar" :title="t('领取奖励')" />

		<AppInput :label="t('姓名')" v-model="FormData.name" :placeholder="t('请输入收件人姓名')" />
		<AppInput :label="t('手机号')" v-model="FormData.phone" type="tel" :placeholder="t('请输入手机号')" />
		<AppInput :label="t('收货地址')" :maxlength="300">
			<textarea
				class="addr-ta"
				v-model="FormData.address"
				:placeholder="t('请输入收货地址')"
				:maxlength="300"
			/>
		</AppInput>

		<view class="btn" @click="addbtn">{{ t('提交') }}</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppInput from '@/components/AppInput/AppInput.vue'
	import { useSignAward } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, AppInput },
		mixins: [i18n],
		data() {
			return {
				FormData: {
					address: '',
					phone: '',
					name: ''
				},
				day: ''
			}
		},
		onLoad(option) {
			this.day = option.day || ''
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			addbtn() {
				if (!this.FormData.name) return uni.showToast({ icon: 'none', title: this.t('请输入收件人姓名') })
				if (!this.FormData.phone) return uni.showToast({ icon: 'none', title: this.t('请输入手机号') })
				if (!this.FormData.address) return uni.showToast({ icon: 'none', title: this.t('请输入收货地址') })
				uni.showLoading({ title: this.t('提交中') })
				useSignAward({
					day: this.day,
					uname: this.FormData.name,
					phone: this.FormData.phone,
					addr: this.FormData.address
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('提交失败') })
					}
					uni.showToast({ icon: 'none', title: this.t('提交成功') })
					setTimeout(() => uni.navigateBack(), 500)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.clock-from {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 80rpx;
		box-sizing: border-box;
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

	.btn {
		margin-top: 40rpx;
		height: 96rpx;
		line-height: 96rpx;
		text-align: center;
		color: #fff;
		font-size: 34rpx;
		font-weight: 600;
		border-radius: $paw-radius-lg;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-btn;
	}
</style>

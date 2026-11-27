<template>
	<view class="merchant">
		<GlassNavbar ref="navbar" :title="t('商家入驻')" />

		<view class="desc" v-if="status === 1 || status === 2 || desc">
			<text class="desc__tit success" v-if="status == 1">{{ t('审核通过') }}</text>
			<text class="desc__tit" v-else-if="status == 2">{{ t('拒绝原因') }}</text>
			<text class="desc__txt" v-if="desc">{{ desc }}</text>
		</view>

		<AppInput
			:label="t('商家名称')"
			v-model="shop_name"
			:placeholder="t('请输入商家名称')"
			:disabled="status == 1"
		/>

		<AppInput
			v-if="status != 1"
			:label="t('商家后台密码')"
			v-model="pwd"
			:placeholder="t('请输入商家后台密码')"
			:password="password"
		>
			<template #suffix>
				<uni-icons :type="password ? 'eye-slash' : 'eye'" size="20" @click="password = !password"></uni-icons>
			</template>
		</AppInput>

		<AppInput
			:label="t('邮箱')"
			v-model="email"
			:placeholder="t('请输入联系邮箱')"
			:disabled="status == 1"
		/>

		<text class="label">{{ t('营业执照') }}</text>
		<view class="grid">
			<image
				v-if="formData.shop_cert"
				class="grid__img"
				:src="formData.shop_cert"
				mode="aspectFill"
				@click="status == 1 ? null : uploadImg('shop_cert')"
			></image>
			<view v-else class="add" @click="uploadImg('shop_cert')">
				<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>
			</view>
		</view>

		<text class="label">{{ t('资质证明照片') }}</text>
		<view class="grid">
			<view v-if="status != 1" class="add" @click="addImg">
				<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>
			</view>
			<view class="grid__box" v-for="(item, index) in fullurl" :key="index">
				<image class="grid__img" :src="item" mode="aspectFill"></image>
				<image
					v-if="status != 1"
					class="grid__del"
					src="/static/image/del2.png"
					@click="deleteimg(index)"
				></image>
			</view>
		</view>

		<view class="btn" @click="addbtn" v-if="status != 1">{{ t('提交') }}</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppInput from '@/components/AppInput/AppInput.vue'
	import i18n from '@/locale/mixin.js'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import { applyMerchant, getUserShop } from '@/services/utils/request.js'

	export default {
		components: { GlassNavbar, AppInput },
		mixins: [i18n],
		data() {
			return {
				password: true,
				shop_name: '',
				email: '',
				pwd: '',
				formData: { shop_cert: '' },
				fullurl: [],
				desc: '',
				status: ''
			}
		},
		onLoad() {
			this.fetchShop()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			fetchShop() {
				uni.showLoading({ title: this.t('加载中') })
				getUserShop().then((res) => {
					uni.hideLoading()
					if (res.code !== 200 || !res.data) return
					this.status = res.data.status
					this.desc = res.data.desc || ''
					this.shop_name = res.data.shop_name || ''
					this.email = res.data.email || ''
					this.formData.shop_cert = res.data.shop_cert || ''
					const voucher = res.data.voucher || ''
					this.fullurl = voucher ? voucher.split(',').filter(Boolean) : []
				}).catch(() => {
					uni.hideLoading()
				})
			},
			addbtn() {
				if (!this.shop_name) return uni.showToast({ icon: 'none', title: this.t('请输入商家名称') })
				if (!this.pwd) return uni.showToast({ icon: 'none', title: this.t('请输入商家后台密码') })
				if (!this.email) return uni.showToast({ icon: 'none', title: this.t('请输入联系邮箱') })
				if (!this.formData.shop_cert) return uni.showToast({ icon: 'none', title: this.t('请上传营业执照') })
				uni.showLoading({ title: this.t('提交中') })
				applyMerchant({
					shop_name: this.shop_name,
					shop_cert: this.formData.shop_cert,
					voucher: this.fullurl.join(','),
					pwd: this.pwd,
					email: this.email
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) return uni.showToast({ icon: 'none', title: res.msg || this.t('提交失败') })
					uni.showToast({ icon: 'none', title: this.t('提交成功') })
					setTimeout(() => uni.navigateBack(), 600)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			uploadImg(key) {
				uni.chooseImage({
					count: 1,
					success: (chooseImageRes) => {
						uni.showLoading({ title: this.t('上传中') })
						uni.uploadFile({
							url: config.baseurl + '/api/upload',
							filePath: chooseImageRes.tempFilePaths[0],
							name: 'file',
							header: getRequestHeaders(),
							success: (uploadFileRes) => {
								uni.hideLoading()
								let ret
								try { ret = JSON.parse(uploadFileRes.data) } catch (e) {
									return uni.showToast({ icon: 'none', title: this.t('上传失败') })
								}
								if (ret.code !== 200) return uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
								this.formData[key] = ret.data.imgUrl
							},
							fail: () => {
								uni.hideLoading()
								uni.showToast({ icon: 'none', title: this.t('上传失败') })
							}
						})
					}
				})
			},
			addImg() {
				uni.chooseImage({
					count: 9,
					success: (chooseImageRes) => {
						chooseImageRes.tempFilePaths.forEach((item) => this.uploadFile(item))
					}
				})
			},
			uploadFile(item) {
				uni.showLoading({ title: this.t('上传中') })
				uni.uploadFile({
					url: config.baseurl + '/api/upload',
					filePath: item,
					name: 'file',
					header: getRequestHeaders(),
					success: (uploadFileRes) => {
						uni.hideLoading()
						let ret
						try { ret = JSON.parse(uploadFileRes.data) } catch (e) {
							return uni.showToast({ icon: 'none', title: this.t('上传失败') })
						}
						if (ret.code !== 200) return uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
						this.fullurl.push(ret.data.imgUrl)
					},
					fail: () => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('上传失败') })
					}
				})
			},
			deleteimg(index) {
				this.fullurl.splice(index, 1)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.merchant {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 80rpx;
		box-sizing: border-box;
	}

	.desc {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 24rpx 28rpx;
		margin-bottom: 24rpx;

		&__tit {
			display: block;
			text-align: center;
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-danger;
			margin-bottom: 12rpx;

			&.success {
				color: #00aa00;
			}
		}

		&__txt {
			display: block;
			font-size: 28rpx;
			color: $paw-text-secondary;
			line-height: 1.5;
		}
	}

	.label {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: $paw-text;
		margin: 8rpx 0 16rpx;
	}

	.grid {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 20rpx;
		margin-bottom: 24rpx;

		&__img {
			width: 210rpx;
			height: 210rpx;
			border-radius: 20rpx;
			background: $paw-white;
		}

		&__box {
			position: relative;
		}

		&__del {
			position: absolute;
			width: 40rpx;
			height: 40rpx;
			top: -8rpx;
			right: -8rpx;
		}
	}

	.add {
		width: 210rpx;
		height: 210rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 20rpx;
		background: rgba(30, 179, 255, 0.16);
		border: 1rpx solid rgba(30, 179, 255, 0.22);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		box-shadow: 0 6rpx 16rpx rgba(30, 179, 255, 0.12);
		box-sizing: border-box;

		&:active {
			opacity: 0.85;
			transform: scale(0.96);
		}

		image {
			width: 64rpx;
			height: 64rpx;
		}
	}

	.btn {
		margin-top: 48rpx;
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

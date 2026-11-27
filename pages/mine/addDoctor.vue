<template>

	<view class="add-doctor">

		<GlassNavbar ref="navbar" :title="t('医生入驻')" />



		<text class="label">{{ t('性别') }}</text>

		<view class="sex">

			<view

				class="sex__item"

				:class="{ 'sex__item--active': sexindex === index }"

				v-for="(item, index) in sexlist"

				:key="index"

				@click="sexindex = index"

			>{{ t(item.name) }}</view>

		</view>



		<view class="field">

			<text class="field__label">{{ t('头衔') }}</text>

			<input :placeholder="t('请输入头衔')" v-model="title" />

		</view>

		<view class="field">

			<text class="field__label">{{ t('科室') }}</text>

			<input :placeholder="t('请输入科室')" v-model="department" />

		</view>

		<view class="field">

			<text class="field__label">{{ t('特长') }}</text>

			<input :placeholder="t('请输入特长')" v-model="specialty" />

		</view>

		<view class="field">

			<text class="field__label">{{ t('所属医院') }}</text>

			<input :placeholder="t('请输入所属医院')" v-model="hospital" />

		</view>

		<view class="field">

			<text class="field__label">{{ t('执业时长') }}</text>

			<input :placeholder="t('请输入执业时长（年）')" v-model="duration" type="digit" />

		</view>



		<text class="label">{{ t('上传医生资质') }}</text>

		<view class="cert">

			<image

				v-if="formData.certification"

				class="cert__img"

				:src="formData.certification"

				mode="aspectFill"

				@click="uploadImg('certification')"

			></image>

			<view v-else class="add" @click="uploadImg('certification')">

				<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>

			</view>

		</view>



		<view class="btn" @click="addbtn">{{ t('提交') }}</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import i18n from '@/locale/mixin.js'

	import config from '@/services/utils/config.js'

	import { getRequestHeaders } from '@/services/utils/http.js'

	import { applyDoctor } from '@/services/utils/request.js'



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				sexlist: [

					{ name: '男', type: 1 },

					{ name: '女', type: 2 }

				],

				sexindex: 0,

				title: '',

				department: '',

				specialty: '',

				duration: '',

				hospital: '',

				formData: {

					image: '',

					certification: ''

				}

			}

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			addbtn() {

				if (!this.title) return uni.showToast({ icon: 'none', title: this.t('请填写头衔') })

				if (!this.department) return uni.showToast({ icon: 'none', title: this.t('请填写科室') })

				if (!this.specialty) return uni.showToast({ icon: 'none', title: this.t('请填写特长') })

				if (!this.hospital) return uni.showToast({ icon: 'none', title: this.t('请填写所属医院') })

				if (!this.duration) return uni.showToast({ icon: 'none', title: this.t('请填写执业时长') })

				if (!this.formData.certification) return uni.showToast({ icon: 'none', title: this.t('请上传医生资质') })

				uni.showLoading({ title: this.t('提交中') })

				applyDoctor({

					name: '',

					title: this.title,

					image: '',

					certification: this.formData.certification,

					department: this.department,

					specialty: this.specialty,

					duration: this.duration,

					hospital: this.hospital,

					sex: this.sexlist[this.sexindex].type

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

			}

		}

	}

</script>



<style lang="scss" scoped>

	.add-doctor {

		min-height: 100vh;

		background: $paw-bg;

		padding: 24rpx $page-padding-x 80rpx;

		box-sizing: border-box;

	}



	.label {

		display: block;

		font-size: 28rpx;

		font-weight: 600;

		color: $paw-text;

		margin: 16rpx 0 16rpx;

	}



	.sex {

		display: flex;

		gap: 20rpx;

		margin-bottom: 16rpx;



		&__item {

			width: 210rpx;

			height: 86rpx;

			line-height: 86rpx;

			text-align: center;

			border-radius: 34rpx;

			font-size: 28rpx;

			color: $paw-text;

			background: $paw-brand-tint;

			box-sizing: border-box;



			&--active {

				border: 4rpx solid $paw-brand;

				background: #fff;

				line-height: 78rpx;

				color: $paw-brand-dark;

				font-weight: 600;

			}

		}

	}



	.field {

		margin-bottom: 16rpx;



		&__label {

			display: block;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;

			margin-bottom: 12rpx;

		}



		input {

			height: 88rpx;

			background: $paw-white;

			border-radius: $paw-radius-pill;

			padding: 0 36rpx;

			font-size: 28rpx;

			color: $paw-text;

			box-shadow: $paw-shadow-card;

		}

	}



	.cert {

		&__img {

			width: 210rpx;

			height: 210rpx;

			border-radius: 20rpx;

			background: $paw-white;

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


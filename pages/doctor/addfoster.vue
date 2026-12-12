<template>
	<view class="addfoster">
		<GlassNavbar ref="navbar" :title="pageTitle" />

		<view class="review" v-if="statusView" :class="statusView.tone">
			<text class="review__title">{{ statusView.title }}</text>
			<text class="review__desc">{{ statusView.desc }}</text>
		</view>

		<view class="card avatar-card" @click="chooseAvatar">
			<image v-if="avatar" class="avatar" :src="avatar" mode="aspectFill"></image>
			<view v-else class="avatar avatar--empty">
				<uni-icons type="camera" size="28" color="#1EB3FF"></uni-icons>
			</view>
			<view class="avatar-card__main">
				<text class="avatar-card__name">{{ t('头像') }}</text>
				<text class="avatar-card__desc">{{ avatar ? t('点击更换头像') : t('上传头像') }}</text>
			</view>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('名称') }}</text>
			<input class="card__input" v-model="form.name" maxlength="40" :placeholder="t('请输入名称')" />
		</view>

		<view class="card">
			<text class="card__tit">{{ t('联系方式') }}</text>
			<input class="card__input" v-model="form.contact" maxlength="50" :placeholder="t('请输入联系方式')" />
		</view>

		<view class="card">
			<text class="card__tit">{{ t('自我介绍') }}</text>
			<textarea class="card__textarea" v-model="form.about" maxlength="2000" :placeholder="t('介绍一下自己')"></textarea>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('服务类型') }}</text>
			<view class="types">
				<view class="types__item" :class="{ active: services.walking }" @click="services.walking = !services.walking">{{ t('遛狗') }}</view>
				<view class="types__item" :class="{ active: services.boarding }" @click="services.boarding = !services.boarding">{{ t('寄宿') }}</view>
				<view class="types__item" :class="{ active: services.grooming }" @click="services.grooming = !services.grooming">{{ t('美容') }}</view>
			</view>
		</view>

		<view class="card" v-if="services.walking || services.grooming || services.boarding">
			<text class="card__tit">{{ t('定价') }}</text>
			<view class="price" v-if="services.walking">
				<text class="price__name">{{ t('遛狗') }}</text>
				<text class="price__unit">£</text>
				<input class="price__input" type="digit" v-model="prices.walking" :placeholder="t('请输入价格')" />
				<text class="price__unit">{{ t('每次') }}</text>
			</view>
			<view class="price" v-if="services.grooming">
				<text class="price__name">{{ t('美容') }}</text>
				<text class="price__unit">£</text>
				<input class="price__input" type="digit" v-model="prices.grooming" :placeholder="t('请输入价格')" />
				<text class="price__unit">{{ t('每次') }}</text>
			</view>
			<view class="price" v-if="services.boarding">
				<text class="price__name">{{ t('寄宿') }}</text>
				<text class="price__unit">£</text>
				<input class="price__input" type="digit" v-model="prices.boarding" :placeholder="t('请输入价格')" />
				<text class="price__unit">{{ t('每小时') }}</text>
			</view>
			<view class="license" v-if="services.boarding" @click="chooseLicense">
				<image v-if="license" class="license__img" :src="license" mode="aspectFill"></image>
				<view v-else class="license__img license__img--empty">
					<uni-icons type="camera" size="24" color="#1EB3FF"></uni-icons>
				</view>
				<view class="license__main">
					<text class="license__name">{{ t('营业执照') }}</text>
					<text class="license__desc">{{ license ? t('点击更换') : t('上传营业执照') }}</text>
				</view>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="card addr" @click="openMap">
			<uni-icons type="location" size="18" color="#1EB3FF"></uni-icons>
			<text class="addr__text" :class="{ placeholder: !form.address }">{{ form.address || t('选择位置') }}</text>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<view class="submit" :class="{ disabled: submitting }" @click="submit">{{ submitText }}</view>

		<PawMapPicker
			ref="mapPicker"
			:googleKey="googleMapsKey"
			lang="en"
			:lat="form.lat"
			:lng="form.lng"
			@confirmAddress="onConfirmAddress"
		/>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import PawMapPicker from '@/components/PawMapPicker/PawMapPicker.vue'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import { addSitter, sitterInfo } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, PawMapPicker },
		mixins: [i18n],
		data() {
			return {
				type: 'add',
				submitting: false,
				hasRecord: false,
				auditStatus: '',
				auditDesc: '',
				avatar: '',
				license: '',
				prices: {
					walking: '',
					boarding: '',
					grooming: ''
				},
				services: {
					walking: false,
					boarding: false,
					grooming: false
				},
				form: {
					name: '',
					contact: '',
					about: '',
					address: '',
					lng: '',
					lat: ''
				},
				googleMapsKey: config.googleMapsKey || ''
			}
		},
		computed: {
			pageTitle() {
				if (this.statusView) return this.statusView.title
				return this.type === 'edit' ? this.t('编辑资料') : this.t('入驻宠托师')
			},
			statusView() {
				if (!this.hasRecord) return null
				const status = Number(this.auditStatus)
				if (status === 0) {
					return {
						tone: 'pending',
						title: this.t('正在审核'),
						desc: this.t('资料审核中，可修改后重新提交')
					}
				}
				if (status === 1) {
					return {
						tone: 'success',
						title: this.t('审核成功'),
						desc: this.t('已通过审核，修改后重新提交将再次进入审核')
					}
				}
				if (status === 2) {
					const reason = String(this.auditDesc || '').trim()
					return {
						tone: 'fail',
						title: this.t('审核失败'),
						desc: reason || this.t('审核未通过，请修改资料后重新提交')
					}
				}
				if (status === 3) {
					const reason = String(this.auditDesc || '').trim()
					return {
						tone: 'fail',
						title: this.t('已下架'),
						desc: reason || this.t('已下架，请修改资料后重新提交')
					}
				}
				return null
			},
			submitText() {
				return this.hasRecord ? this.t('重新提交') : this.t('确定')
			}
		},
		onLoad(option) {
			this.type = (option && option.type) || 'add'
			this.getDetail()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			applyCachedLocation() {
				const cached = uni.getStorageSync('location')
				if (cached && cached.latitude && cached.longitude) {
					this.form.lat = cached.latitude
					this.form.lng = cached.longitude
					if (cached.site) this.form.address = cached.site
				}
			},
			getDetail() {
				sitterInfo().then((res) => {
					const data = res && res.data
					if (res.code !== 200 || !data || !data.uid) {
						this.hasRecord = false
						this.auditStatus = ''
						this.auditDesc = ''
						this.applyCachedLocation()
						return
					}
					this.hasRecord = true
					this.auditStatus = this.pick(data, 'auditStatus', 'audit_status')
					this.auditDesc = this.pick(data, 'auditDesc', 'audit_desc')
					const imgs = data.imgs ? String(data.imgs).split(',').filter(Boolean) : []
					this.avatar = imgs[0] || data.img || ''
					this.form.name = data.title || data.name || ''
					this.form.contact = data.tag || ''
					this.form.about = data.about || ''
					this.form.address = data.address || ''
					this.form.lng = data.lng || ''
					this.form.lat = data.lat || ''
					this.services.walking = String(this.pick(data, 'walkStatus', 'walk_status')) === '1'
					this.services.boarding = String(this.pick(data, 'boardStatus', 'board_status')) === '1'
					this.services.grooming = String(this.pick(data, 'washStatus', 'wash_status')) === '1'
					this.prices.walking = this.priceText(this.pick(data, 'walkPrice', 'walk_price'))
					this.prices.grooming = this.priceText(this.pick(data, 'washPrice', 'wash_price'))
					this.prices.boarding = this.priceText(this.pick(data, 'boardPrice', 'board_price'))
					if (this.services.boarding) this.license = imgs[1] || ''
				}).catch(() => {
					this.applyCachedLocation()
				})
			},
			pick(data, camel, snake) {
				if (!data) return ''
				if (data[camel] != null && data[camel] !== '') return data[camel]
				return data[snake] != null ? data[snake] : ''
			},
			priceText(value) {
				if (value == null || value === '' || Number(value) <= 0) return ''
				return String(value)
			},
			validPrice(value) {
				const amount = String(value || '').trim()
				return /^\d+(\.\d{1,2})?$/.test(amount) && Number(amount) > 0
			},
			chooseAvatar() {
				this.pickImage((url) => {
					this.avatar = url
				})
			},
			chooseLicense() {
				this.pickImage((url) => {
					this.license = url
				})
			},
			pickImage(onUrl) {
				uni.chooseImage({
					count: 1,
					success: (res) => {
						const path = (res.tempFilePaths || [])[0]
						if (path) this.uploadFile(path, onUrl)
					}
				})
			},
			uploadFile(filePath, onUrl) {
				uni.showLoading({ title: this.t('上传中') })
				uni.uploadFile({
					url: config.baseurl + '/api/upload',
					filePath,
					name: 'file',
					header: getRequestHeaders(),
					success: (uploadFileRes) => {
						uni.hideLoading()
						let ret
						try {
							ret = JSON.parse(uploadFileRes.data)
						} catch (e) {
							return uni.showToast({ icon: 'none', title: this.t('上传失败') })
						}
						if (ret.code !== 200) {
							return uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
						}
						const url = ret.data && (ret.data.imgUrl || ret.data.url)
						if (url && onUrl) onUrl(url)
					},
					fail: () => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('上传失败') })
					}
				})
			},
			openMap() {
				this.$refs.mapPicker && this.$refs.mapPicker.open()
			},
			onConfirmAddress(res) {
				this.form.lat = res && res.latlng ? res.latlng.lat : ''
				this.form.lng = res && res.latlng ? res.latlng.lng : ''
				this.form.address = (res && (res.name || res.formatted_address)) || ''
				uni.setStorageSync('location', {
					latitude: this.form.lat,
					longitude: this.form.lng,
					site: this.form.address
				})
			},
			submit() {
				if (this.submitting) return
				if (!this.avatar) {
					return uni.showToast({ icon: 'none', title: this.t('请上传头像') })
				}
				if (!String(this.form.name || '').trim()) {
					return uni.showToast({ icon: 'none', title: this.t('请输入名称') })
				}
				if (!String(this.form.contact || '').trim()) {
					return uni.showToast({ icon: 'none', title: this.t('请填写联系方式') })
				}
				if (!this.services.walking && !this.services.boarding && !this.services.grooming) {
					return uni.showToast({ icon: 'none', title: this.t('请至少开启一种服务') })
				}
				if (this.services.walking && !this.validPrice(this.prices.walking)) {
					return uni.showToast({ icon: 'none', title: this.t('请填写遛狗价格') })
				}
				if (this.services.grooming && !this.validPrice(this.prices.grooming)) {
					return uni.showToast({ icon: 'none', title: this.t('请填写美容价格') })
				}
				if (this.services.boarding && !this.validPrice(this.prices.boarding)) {
					return uni.showToast({ icon: 'none', title: this.t('请填写寄宿价格') })
				}
				if (this.services.boarding && !this.license) {
					return uni.showToast({ icon: 'none', title: this.t('请上传营业执照') })
				}
				if (!this.form.lat || !this.form.lng) {
					return uni.showToast({ icon: 'none', title: this.t('请选择位置') })
				}
				const payload = {
					imgs: this.services.boarding && this.license ? this.avatar + ',' + this.license : this.avatar,
					title: String(this.form.name).trim(),
					sex: 1,
					about: String(this.form.about || '').trim(),
					address: this.form.address,
					lng: this.form.lng,
					lat: this.form.lat,
					tag: String(this.form.contact).trim(),
					board_status: this.services.boarding ? '1' : '0',
					walk_status: this.services.walking ? '1' : '0',
					wash_status: this.services.grooming ? '1' : '0',
					board_price: this.services.boarding ? String(this.prices.boarding).trim() : '',
					walk_price: this.services.walking ? String(this.prices.walking).trim() : '',
					wash_price: this.services.grooming ? String(this.prices.grooming).trim() : '',
					cat_min: '',
					cat_max: '',
					dog_min: '',
					dog_max: '',
					walk_dog_min: '',
					walk_dog_max: '',
					wash_cat_min: '',
					wash_cat_max: '',
					wash_dog_min: '',
					wash_dog_max: '',
					boarding_service: '',
					boarding_date: '',
					walking_service: '',
					walking_date: '',
					wash_service: '',
					wash_date: ''
				}
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				addSitter(payload).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('提交失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已提交，等待审核') })
					setTimeout(() => uni.navigateBack(), 800)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.addfoster {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 160rpx;
		box-sizing: border-box;
	}
	.review {
		margin: 16rpx 0 20rpx;
		padding: 24rpx 28rpx;
		border-radius: 24rpx;
		background: #E8F7FF;
		&.success {
			background: #E9F8EF;
			.review__title { color: #1FA971; }
		}
		&.fail {
			background: #FFF1F0;
			.review__title { color: #E85D4C; }
		}
		&__title {
			display: block;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand;
		}
		&__desc {
			display: block;
			margin-top: 8rpx;
			font-size: 24rpx;
			line-height: 1.5;
			color: $paw-text-muted;
		}
	}
	.card {
		background: #fff;
		border-radius: 24rpx;
		padding: 28rpx;
		margin-bottom: 20rpx;
		&__tit {
			display: block;
			margin-bottom: 16rpx;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
		&__input {
			height: 72rpx;
			font-size: 28rpx;
			color: $paw-text;
		}
		&__textarea {
			width: 100%;
			height: 200rpx;
			font-size: 28rpx;
			line-height: 1.5;
			color: $paw-text;
		}
	}
	.avatar-card {
		display: flex;
		align-items: center;
		gap: 20rpx;
		&__main {
			flex: 1;
			min-width: 0;
		}
		&__name {
			display: block;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
		}
		&__desc {
			display: block;
			margin-top: 6rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}
	.avatar {
		width: 112rpx;
		height: 112rpx;
		border-radius: 50%;
		background: #F0F9FF;
		flex: none;
		&--empty {
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}
	.price {
		display: flex;
		align-items: center;
		gap: 8rpx;
		height: 80rpx;
		& + & {
			border-top: 1rpx solid $paw-border;
		}
		&__name {
			width: 72rpx;
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
		}
		&__unit {
			font-size: 24rpx;
			color: $paw-text-muted;
			flex: none;
		}
		&__input {
			flex: 1;
			min-width: 0;
			height: 72rpx;
			font-size: 28rpx;
			color: $paw-text;
		}
	}
	.license {
		display: flex;
		align-items: center;
		gap: 16rpx;
		margin-top: 12rpx;
		padding-top: 20rpx;
		border-top: 1rpx solid $paw-border;
		&__img {
			width: 96rpx;
			height: 96rpx;
			border-radius: 16rpx;
			background: #F0F9FF;
			flex: none;
			&--empty {
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}
		&__main {
			flex: 1;
			min-width: 0;
		}
		&__name {
			display: block;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
		&__desc {
			display: block;
			margin-top: 6rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}
	.types {
		display: flex;
		gap: 16rpx;
		&__item {
			flex: 1;
			height: 72rpx;
			border-radius: 16rpx;
			background: #F0F9FF;
			border: 1rpx solid rgba(30, 179, 255, 0.18);
			text-align: center;
			line-height: 72rpx;
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
			&.active {
				background: $paw-brand;
				border-color: $paw-brand;
				color: #fff;
			}
		}
	}
	.addr {
		display: flex;
		align-items: center;
		gap: 12rpx;
		&__text {
			flex: 1;
			min-width: 0;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			&.placeholder {
				font-weight: 400;
				color: $paw-text-muted;
			}
		}
	}
	.submit {
		position: fixed;
		left: 32rpx;
		right: 32rpx;
		bottom: calc(24rpx + env(safe-area-inset-bottom));
		height: 88rpx;
		border-radius: 999rpx;
		background: $paw-brand;
		color: #fff;
		text-align: center;
		line-height: 88rpx;
		font-size: 30rpx;
		font-weight: 700;
		&.disabled {
			opacity: 0.6;
		}
	}
</style>

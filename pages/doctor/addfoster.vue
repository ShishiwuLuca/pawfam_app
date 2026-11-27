<template>

	<view class="addfoster">

		<GlassNavbar ref="navbar" :title="pageTitle" />



		<view class="card">

			<text class="card__tit">{{ t('轮播图') }}</text>

			<view class="imgs">

				<view class="imgs__item" v-for="(item, index) in banner" :key="index">

					<image :src="item" mode="aspectFill" @click="preview(index)"></image>

					<view class="imgs__del" @click="deleteBanner(index)">×</view>

				</view>

				<view class="imgs__add" v-if="banner.length < 9" @click="addImg">

					<uni-icons type="plusempty" size="28" color="#A8A8A8"></uni-icons>

				</view>

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('标题') }}</text>

			<input class="card__input" v-model="form.title" :placeholder="t('请输入标题')" />

		</view>



		<view class="card">

			<text class="card__tit">{{ t('性别') }}</text>

			<view class="sex">

				<view class="sex__item" :class="{ active: form.sex === 1 }" @click="form.sex = 1">{{ t('男') }}</view>

				<view class="sex__item" :class="{ active: form.sex === 2 }" @click="form.sex = 2">{{ t('女') }}</view>

				<view class="sex__item" :class="{ active: form.sex === 3 }" @click="form.sex = 3">{{ t('不确定') }}</view>

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('自我介绍') }}</text>

			<textarea class="card__textarea" v-model="form.about" :placeholder="t('介绍一下自己')" maxlength="2000"></textarea>

		</view>



		<view class="card">

			<view class="card__head">

				<text class="card__tit">{{ t('技能') }}</text>

				<uni-icons type="plus" size="22" color="#1EB3FF" @click="addSkill"></uni-icons>

			</view>

			<view class="skill" v-for="(item, index) in skillList" :key="index">

				<input class="skill__input" v-model="skillList[index]" :placeholder="t('请输入技能')" />

				<view class="skill__del" @click="removeSkill(index)">×</view>

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('服务类型') }}</text>



			<view class="service">

				<switch

					color="#1EB3FF"

					:checked="form.board_status == '1'"

					style="transform: scale(0.8)"

					@change="onServiceSwitch('board_status', 'Boarding', $event)"

				/>

				<view class="service__main" :class="{ active: form.board_status == '1' }" @click="openPricePop('Boarding')">

					<text class="service__name">{{ t('寄宿') }}</text>

					<text class="service__price" v-if="form.board_price">£{{ form.board_price }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</view>



			<view class="service">

				<switch

					color="#1EB3FF"

					:checked="form.walk_status == '1'"

					style="transform: scale(0.8)"

					@change="onServiceSwitch('walk_status', 'Walking', $event)"

				/>

				<view class="service__main" :class="{ active: form.walk_status == '1' }" @click="openPricePop('Walking')">

					<text class="service__name">{{ t('遛狗') }}</text>

					<text class="service__price" v-if="form.walk_price">£{{ form.walk_price }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</view>



			<view class="service" v-if="isMerchant">

				<switch

					color="#1EB3FF"

					:checked="form.wash_status == '1'"

					style="transform: scale(0.8)"

					@change="onServiceSwitch('wash_status', 'Wash', $event)"

				/>

				<view class="service__main" :class="{ active: form.wash_status == '1' }" @click="openPricePop('Wash')">

					<text class="service__name">{{ t('美容') }}</text>

					<text class="service__price" v-if="form.wash_price">£{{ form.wash_price }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</view>

		</view>



		<view class="card addr" @click="openMap">

			<uni-icons type="location" size="18" color="#1EB3FF"></uni-icons>

			<text class="addr__text" :class="{ placeholder: !form.address }">{{ form.address || t('选择服务地址') }}</text>

			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

		</view>



		<view class="submit" :class="{ disabled: submitting }" @click="submit">{{ t('确定') }}</view>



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

	import {

		addSitter,

		getMerchantIdentity,

		sitterInfo

	} from '@/services/utils/request.js'

	import i18n from '@/locale/mixin.js'



	function emptyForm() {

		return {

			sex: 1,

			title: '',

			about: '',

			imgs: '',

			address: '',

			lng: '',

			lat: '',

			cat_min: '',

			cat_max: '',

			dog_min: '',

			dog_max: '',

			walk_dog_min: '',

			walk_dog_max: '',

			tag: '',

			boarding_service: [],

			boarding_date: [],

			walking_service: [],

			walking_date: [],

			board_price: '',

			walk_price: '',

			wash_price: '',

			wash_cat_min: '',

			wash_cat_max: '',

			wash_dog_min: '',

			wash_dog_max: '',

			wash_service: [],

			wash_date: [],

			board_status: '0',

			wash_status: '0',

			walk_status: '0'

		}

	}



	export default {

		components: { GlassNavbar, PawMapPicker },

		mixins: [i18n],

		data() {

			return {

				type: 'add',

				isMerchant: false,

				submitting: false,

				form: emptyForm(),

				banner: [],

				skillList: ['口服用药经验', '老龄犬护理经验'],

				boarding_date: [],

				walking_date: [],

				wash_date: [],

				googleMapsKey: config.googleMapsKey || ''

			}

		},

		computed: {

			pageTitle() {

				return this.type === 'edit' ? this.t('编辑服务') : this.t('发布服务')

			}

		},

		onLoad(option) {

			this.type = (option && option.type) || 'add'

			if (this.type === 'edit') {

				this.getDetail()

			} else {

				this.applyCachedLocation()

			}

		},

		onShow() {

			this.loadMerchant()

			this.syncPriceFromStorage()

		},

		onUnload() {

			uni.removeStorageSync('BoardingFuPriceDetail')

			uni.removeStorageSync('WalkingFuPriceDetail')

			uni.removeStorageSync('WashFuPriceDetail')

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

			loadMerchant() {

				getMerchantIdentity().then((res) => {

					if (res.code === 200 && res.data) {

						this.isMerchant = !!res.data.isMerchant

					}

				}).catch(() => {})

			},

			mapDateList(list) {

				return (list || []).map((item) => (typeof item === 'string' ? item : item.date)).filter(Boolean)

			},

			mapDateSelected(list) {

				return this.mapDateList(list).map((date) => ({ date }))

			},

			mapServiceList(list) {

				return (list || []).map((item) => ({

					name: item.name || '',

					price: item.price || ''

				}))

			},

			getDetail() {

				uni.showLoading({ title: this.t('加载中') })

				sitterInfo().then((res) => {

					uni.hideLoading()

					if (res.code !== 200 || !res.data) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })

					}

					const data = res.data

					this.form.sex = Number(data.sex) || 1

					this.form.title = data.title || ''

					this.form.about = data.about || ''

					this.form.imgs = data.imgs || ''

					this.form.address = data.address || ''

					this.form.lng = data.lng || ''

					this.form.lat = data.lat || ''

					this.form.tag = data.tag || ''

					this.form.board_status = String(data.board_status || '0')

					this.form.walk_status = String(data.walk_status || '0')

					this.form.wash_status = String(data.wash_status || '0')

					this.banner = data.imgs ? String(data.imgs).split(',').filter(Boolean) : []

					this.skillList = data.tag ? String(data.tag).split(',').filter(Boolean) : ['']



					this.form.board_price = data.board_price || ''

					this.form.cat_min = data.cat_min || ''

					this.form.cat_max = data.cat_max || ''

					this.form.dog_min = data.dog_min || ''

					this.form.dog_max = data.dog_max || ''

					this.form.boarding_date = this.mapDateList(data.boarding_date)

					this.boarding_date = this.mapDateSelected(data.boarding_date)

					this.form.boarding_service = this.mapServiceList(data.boarding_service)



					this.form.walk_price = data.walk_price || ''

					this.form.walk_dog_min = data.walk_dog_min || ''

					this.form.walk_dog_max = data.walk_dog_max || ''

					this.form.walking_date = this.mapDateList(data.walking_date)

					this.walking_date = this.mapDateSelected(data.walking_date)

					this.form.walking_service = this.mapServiceList(data.walking_service)



					this.form.wash_price = data.wash_price || ''

					this.form.wash_cat_min = data.wash_cat_min || ''

					this.form.wash_cat_max = data.wash_cat_max || ''

					this.form.wash_dog_min = data.wash_dog_min || ''

					this.form.wash_dog_max = data.wash_dog_max || ''

					this.form.wash_date = this.mapDateList(data.wash_date)

					this.wash_date = this.mapDateSelected(data.wash_date)

					this.form.wash_service = this.mapServiceList(data.wash_service)

				}).catch(() => {

					uni.hideLoading()

					uni.showToast({ icon: 'none', title: this.t('网络异常') })

				})

			},

			syncPriceFromStorage() {

				const boarding = uni.getStorageSync('BoardingFuPriceDetail')

				if (boarding) {

					this.form.cat_min = boarding.catKgValue?.[0] ?? ''

					this.form.cat_max = boarding.catKgValue?.[1] ?? ''

					this.form.dog_min = boarding.dogKgValue?.[0] ?? ''

					this.form.dog_max = boarding.dogKgValue?.[1] ?? ''

					this.form.boarding_service = boarding.fulist || []

					this.form.boarding_date = this.mapDateList(boarding.dateList)

					this.boarding_date = this.mapDateSelected(boarding.dateList)

					this.form.board_price = boarding.price || ''

				}

				const walking = uni.getStorageSync('WalkingFuPriceDetail')

				if (walking) {

					this.form.walk_dog_min = walking.dogKgValue?.[0] ?? ''

					this.form.walk_dog_max = walking.dogKgValue?.[1] ?? ''

					this.form.walking_service = walking.fulist || []

					this.form.walking_date = this.mapDateList(walking.dateList)

					this.walking_date = this.mapDateSelected(walking.dateList)

					this.form.walk_price = walking.price || ''

				}

				const wash = uni.getStorageSync('WashFuPriceDetail')

				if (wash) {

					this.form.wash_cat_min = wash.catKgValue?.[0] ?? ''

					this.form.wash_cat_max = wash.catKgValue?.[1] ?? ''

					this.form.wash_dog_min = wash.dogKgValue?.[0] ?? ''

					this.form.wash_dog_max = wash.dogKgValue?.[1] ?? ''

					this.form.wash_service = wash.fulist || []

					this.form.wash_date = this.mapDateList(wash.dateList)

					this.wash_date = this.mapDateSelected(wash.dateList)

					this.form.wash_price = wash.price || ''

				}

			},

			onServiceSwitch(field, type, e) {

				const on = !!(e && e.detail && e.detail.value)

				this.form[field] = on ? '1' : '0'

				if (on) this.openPricePop(type)

			},

			openPricePop(type) {

				if (type === 'Boarding') {

					uni.setStorageSync('BoardingFuPriceDetail', {

						type: 'Boarding',

						dogKgValue: [Number(this.form.dog_min) || 0, Number(this.form.dog_max) || 0],

						catKgValue: [Number(this.form.cat_min) || 0, Number(this.form.cat_max) || 0],

						price: this.form.board_price,

						fulist: this.form.boarding_service || [],

						dateList: this.boarding_date || []

					})

				} else if (type === 'Walking') {

					uni.setStorageSync('WalkingFuPriceDetail', {

						type: 'Walking',

						dogKgValue: [Number(this.form.walk_dog_min) || 0, Number(this.form.walk_dog_max) || 0],

						price: this.form.walk_price,

						fulist: this.form.walking_service || [],

						dateList: this.walking_date || []

					})

				} else {

					uni.setStorageSync('WashFuPriceDetail', {

						type: 'Wash',

						dogKgValue: [Number(this.form.wash_dog_min) || 0, Number(this.form.wash_dog_max) || 0],

						catKgValue: [Number(this.form.wash_cat_min) || 0, Number(this.form.wash_cat_max) || 0],

						price: this.form.wash_price,

						fulist: this.form.wash_service || [],

						dateList: this.wash_date || []

					})

				}

				uni.navigateTo({

					url: `/pages/doctor/fuPriceDetail?type=${type}&edit=${this.type}`

				})

			},

			addSkill() {

				this.skillList.push('')

			},

			removeSkill(index) {

				this.skillList.splice(index, 1)

			},

			deleteBanner(index) {

				this.banner.splice(index, 1)

			},

			preview(index) {

				uni.previewImage({ urls: this.banner, current: this.banner[index] })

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

			addImg() {

				uni.chooseImage({

					count: Math.max(1, 9 - this.banner.length),

					success: (chooseImageRes) => {

						const paths = chooseImageRes.tempFilePaths || []

						paths.forEach((item) => this.uploadFile(item))

					}

				})

			},

			uploadFile(filePath) {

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

						if (url) this.banner.push(url)

					},

					fail: () => {

						uni.hideLoading()

						uni.showToast({ icon: 'none', title: this.t('上传失败') })

					}

				})

			},

			submit() {

				if (this.submitting) return

				const skills = this.skillList.map((s) => String(s || '').trim()).filter(Boolean)

				if (!this.banner.length) {

					return uni.showToast({ icon: 'none', title: this.t('请上传图片') })

				}

				if (!String(this.form.title || '').trim()) {

					return uni.showToast({ icon: 'none', title: this.t('请输入标题') })

				}

				if (!this.form.lat || !this.form.lng) {

					return uni.showToast({ icon: 'none', title: this.t('请选择服务地址') })

				}

				if (this.form.board_status != '1' && this.form.walk_status != '1' && this.form.wash_status != '1') {

					return uni.showToast({ icon: 'none', title: this.t('请至少开启一种服务') })

				}



				const payload = { ...this.form }

				payload.imgs = this.banner.join(',')

				payload.tag = skills.join(',')

				payload.title = String(this.form.title).trim()



				if (this.isMerchant) {

					payload.wash_date = Array.isArray(this.form.wash_date) ? this.form.wash_date.join(',') : ''

					payload.wash_service = Array.isArray(this.form.wash_service) && this.form.wash_service.length

						? JSON.stringify(this.form.wash_service)

						: ''

				} else {

					payload.wash_date = ''

					payload.wash_service = ''

					payload.wash_status = '0'

				}



				payload.boarding_date = Array.isArray(this.form.boarding_date) ? this.form.boarding_date.join(',') : ''

				payload.boarding_service = Array.isArray(this.form.boarding_service) && this.form.boarding_service.length

					? JSON.stringify(this.form.boarding_service)

					: ''

				payload.walking_date = Array.isArray(this.form.walking_date) ? this.form.walking_date.join(',') : ''

				payload.walking_service = Array.isArray(this.form.walking_service) && this.form.walking_service.length

					? JSON.stringify(this.form.walking_service)

					: ''



				this.submitting = true

				uni.showLoading({ title: this.t('提交中'), mask: true })

				addSitter(payload).then((res) => {

					uni.hideLoading()

					this.submitting = false

					if (res.code !== 200) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('提交失败') })

					}

					uni.showToast({ icon: 'success', title: this.t('提交成功') })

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

		padding: 8rpx $page-padding-x 80rpx;

		box-sizing: border-box;

	}



	.card {

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;

		padding: 28rpx;

		margin-bottom: 20rpx;



		&__tit {

			display: block;

			font-size: 28rpx;

			font-weight: 700;

			color: $paw-text;

			margin-bottom: 16rpx;

		}



		&__head {

			display: flex;

			align-items: center;

			justify-content: space-between;

			margin-bottom: 8rpx;



			.card__tit {

				margin-bottom: 0;

			}

		}



		&__input {

			height: 72rpx;

			font-size: 28rpx;

		}



		&__textarea {

			width: 100%;

			min-height: 180rpx;

			font-size: 28rpx;

			line-height: 1.5;

		}

	}



	.imgs {

		display: flex;

		flex-wrap: wrap;

		gap: 16rpx;



		&__item,

		&__add {

			width: 160rpx;

			height: 160rpx;

			border-radius: 20rpx;

			overflow: hidden;

			position: relative;

			background: $paw-brand-tint;

		}



		&__item image {

			width: 100%;

			height: 100%;

		}



		&__add {

			display: flex;

			align-items: center;

			justify-content: center;

			border: 1rpx dashed rgba(30, 179, 255, 0.35);

		}



		&__del {

			position: absolute;

			top: 6rpx;

			right: 6rpx;

			width: 40rpx;

			height: 40rpx;

			line-height: 36rpx;

			text-align: center;

			border-radius: 50%;

			background: rgba(0, 0, 0, 0.5);

			color: #fff;

			font-size: 28rpx;

		}

	}



	.sex {

		display: flex;

		gap: 16rpx;



		&__item {

			min-width: 140rpx;

			height: 68rpx;

			line-height: 68rpx;

			text-align: center;

			padding: 0 24rpx;

			border-radius: $paw-radius-lg;

			background: $paw-brand-tint;

			color: $paw-text;

			font-size: 28rpx;

			border: 2rpx solid transparent;



			&.active {

				border-color: $paw-brand;

				background: rgba(30, 179, 255, 0.16);

				color: $paw-brand-dark;

				font-weight: 600;

			}

		}

	}



	.skill {

		display: flex;

		align-items: center;

		gap: 12rpx;

		margin-top: 12rpx;



		&__input {

			flex: 1;

			height: 72rpx;

			padding: 0 20rpx;

			border-radius: 16rpx;

			background: $paw-brand-tint-2;

			font-size: 26rpx;

		}



		&__del {

			width: 48rpx;

			height: 48rpx;

			line-height: 44rpx;

			text-align: center;

			border-radius: 50%;

			background: rgba(0, 0, 0, 0.06);

			color: #888;

			font-size: 30rpx;

		}

	}



	.service {

		display: flex;

		align-items: center;

		gap: 8rpx;

		padding: 12rpx 0;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);



		&:last-child {

			border-bottom: none;

		}



		&__main {

			flex: 1;

			min-width: 0;

			display: flex;

			align-items: center;

			gap: 12rpx;

			padding: 16rpx 20rpx;

			border-radius: 16rpx;

			background: $paw-brand-tint-2;



			&.active {

				background: rgba(30, 179, 255, 0.12);

			}

		}



		&__name {

			flex: 1;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;

		}



		&__price {

			font-size: 28rpx;

			font-weight: 700;

			color: $paw-brand-dark;

		}

	}



	.addr {

		display: flex;

		align-items: center;

		gap: 12rpx;

		min-height: 96rpx;



		&__text {

			flex: 1;

			font-size: 28rpx;

			color: $paw-text;

			overflow: hidden;

			text-overflow: ellipsis;

			white-space: nowrap;



			&.placeholder {

				color: #c0c4cc;

			}

		}

	}



	.submit {

		margin-top: 32rpx;

		@include paw-btn-primary;

		width: 100%;

		border-radius: $paw-radius-pill;



		&.disabled {

			opacity: 0.6;

		}

	}

</style>


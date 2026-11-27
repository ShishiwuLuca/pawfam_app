<template>

	<view class="sitter">

		<GlassNavbar ref="navbar" :title="pageTitle">

			<template #right>

				<text class="nav-skip" @click="skip">{{ t('跳过') }}</text>

			</template>

		</GlassNavbar>



		<view class="hero">

			<text class="hero__tit">{{ pageTitle }}</text>

			<text class="hero__txt">{{ t('你什么时候需要保姆？') }}</text>

		</view>



		<view class="card">

			<template v-if="type === 'boarding'">

				<text class="card__tit">{{ t('宠物类型') }}</text>

				<view class="type-grid">

					<view class="type-grid__item" :class="{ active: petType === 1 }" @click="petType = 1">{{ t('狗') }}</view>

					<view class="type-grid__item" :class="{ active: petType === 2 }" @click="petType = 2">{{ t('猫') }}</view>

				</view>

			</template>



			<view class="field" @click="openCalendar">

				<view class="field__left">

					<text class="field__label">{{ t('日期') }}</text>

					<text class="field__value" :class="{ placeholder: !timeValue }">{{ timeValue || t('选择日期') }}</text>

				</view>

				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

			</view>



			<view class="field" @click="openMap">

				<view class="field__left">

					<text class="field__label">{{ t('你的位置') }}</text>

					<text class="field__value" :class="{ placeholder: !address.site }">{{ address.site || t('选择位置') }}</text>

				</view>

				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

			</view>



			<text class="card__tit card__tit--pets">{{ t('选择宠物') }}</text>

			<view class="pets">

				<view

					class="pets__item"

					:class="{ active: petids.includes(item.id) }"

					v-for="item in petList"

					:key="item.id"

					@click="selectPet(item)"

				>

					<image :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

					<text>{{ item.name }}</text>

				</view>

				<view class="pets__add" v-if="!petList.length" @click="goAddPet">

					<text>{{ t('添加宠物') }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</view>

		</view>



		<view class="submit" @click="confirm(false)">{{ t('立即搜索') }}</view>



		<uni-calendar

			ref="calendar"

			:insert="false"

			:range="true"

			:clearDate="true"

			:showMonth="false"

			:startDate="todayStr"

			endDate="2250-12-31"

			@confirm="confirmCalendar"

		/>



		<PawMapPicker
			ref="mapPicker"
			:googleKey="googleMapsKey"
			lang="en"
			:lat="address.latitude"
			:lng="address.longitude"
			@confirmAddress="onConfirmAddress"
		/>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import PawMapPicker from '@/components/PawMapPicker/PawMapPicker.vue'

	import { getPetList } from '@/services/utils/request.js'

	import { fetchPets, getCachedPets } from '@/stores/session.js'

	import config from '@/services/utils/config.js'

	import i18n from '@/locale/mixin.js'



	function formatDate(d) {

		const date = d instanceof Date ? d : new Date(d)

		const y = date.getFullYear()

		const m = String(date.getMonth() + 1).padStart(2, '0')

		const day = String(date.getDate()).padStart(2, '0')

		return `${y}-${m}-${day}`

	}



	export default {

		components: { GlassNavbar, PawMapPicker },

		mixins: [i18n],

		data() {

			return {

				type: 'walking',

				timeValue: '',

				timeInfo: null,

				petList: getCachedPets(),

				petids: [],

				address: {

					site: '',

					longitude: '',

					latitude: ''

				},

				petType: 1,

				googleMapsKey: config.googleMapsKey || '',

				todayStr: formatDate(new Date())

			}

		},

		computed: {

			pageTitle() {

				if (this.type === 'boarding') return this.t('寄宿')

				if (this.type === 'grooming') return this.t('美容')

				return this.t('遛狗')

			}

		},

		onLoad(option) {

			this.type = (option && option.type) || 'walking'

			this.loadPets()

			this.applyCachedLocation()

		},

		onShow() {

			this.loadPets()

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			applyCachedLocation() {

				const cached = uni.getStorageSync('location')

				if (cached && cached.latitude && cached.longitude) {

					this.address.latitude = cached.latitude

					this.address.longitude = cached.longitude

					this.address.site = cached.site || ''

				}

			},

			loadPets() {

				fetchPets().then((list) => {

					this.petList = list || []

				}).catch(() => {

					getPetList().then((res) => {

						if (res.code === 200) this.petList = res.data || []

					})

				})

			},

			goAddPet() {

				uni.navigateTo({ url: '/pages/pet/addPet?type=add' })

			},

			selectPet(item) {

				const idx = this.petids.indexOf(item.id)

				if (idx === -1) this.petids.push(item.id)

				else this.petids.splice(idx, 1)

			},

			openCalendar() {

				this.$refs.calendar && this.$refs.calendar.open()

			},

			confirmCalendar(e) {

				if (e.range && e.range.data && e.range.data.length) {

					this.timeInfo = e.range

					this.timeValue = `${e.range.before} ~ ${e.range.after}`

					return

				}

				const day = e.fulldate

				this.timeInfo = { before: day, after: day, data: [day] }

				this.timeValue = `${day} ~ ${day}`

			},

			openMap() {
				this.applyCachedLocation()
				this.$refs.mapPicker && this.$refs.mapPicker.open()
			},

			onConfirmAddress(res) {

				const lat = res && res.latlng ? res.latlng.lat : ''

				const lng = res && res.latlng ? res.latlng.lng : ''

				this.address.latitude = lat

				this.address.longitude = lng

				this.address.site = (res && (res.name || res.formatted_address)) || ''

				uni.setStorageSync('location', {

					latitude: lat,

					longitude: lng,

					site: this.address.site

				})

			},

			skip() {

				this.confirm(true)

			},

			confirm(isSkip = false) {

				if (!isSkip) {

					if (!this.timeInfo || !this.timeInfo.data || !this.timeInfo.data.length) {

						return uni.showToast({ icon: 'none', title: this.t('请选择日期') })

					}

					if (!this.address.latitude || !this.address.longitude) {

						return uni.showToast({ icon: 'none', title: this.t('请选择位置') })

					}

				}

				const payload = {

					type: this.type,

					timeValue: this.timeValue,

					timeInfo: this.timeInfo,

					petids: this.petids,

					petType: this.petType,

					addrress: { ...this.address },

					address: { ...this.address }

				}

				if (this.type === 'walking') {

					uni.setStorageSync('walkingSitterDetail', payload)

				} else if (this.type === 'boarding') {

					uni.setStorageSync('boardingSitterDetail', payload)

				} else {

					uni.setStorageSync('washSitterDetail', payload)

				}

				uni.navigateTo({
					url: '/pages/doctor/foster?type=' + this.type
				})

			}

		}

	}

</script>



<style lang="scss" scoped>

	.sitter {

		min-height: 100vh;

		background: $paw-bg;

		padding: 8rpx $page-padding-x 80rpx;

		box-sizing: border-box;

	}



	.nav-skip {

		font-size: 28rpx;

		color: $paw-brand-dark;

		font-weight: 500;

		padding: 8rpx 4rpx;

	}



	.hero {

		padding: 24rpx 8rpx 28rpx;



		&__tit {

			display: block;

			font-size: 44rpx;

			font-weight: 700;

			color: $paw-text;

		}



		&__txt {

			display: block;

			margin-top: 10rpx;

			font-size: 26rpx;

			color: $paw-text-secondary;

		}

	}



	.card {

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;

		padding: 32rpx 28rpx;



		&__tit {

			display: block;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;



			&--pets {

				margin-top: 12rpx;

			}

		}

	}



	.type-grid {

		display: flex;

		gap: 16rpx;

		margin: 20rpx 0 8rpx;



		&__item {

			min-width: 140rpx;

			height: 72rpx;

			line-height: 72rpx;

			text-align: center;

			padding: 0 28rpx;

			border-radius: $paw-radius-lg;

			background: $paw-brand-tint;

			color: $paw-text;

			font-size: 28rpx;

			font-weight: 500;

			border: 2rpx solid transparent;



			&.active {

				border-color: $paw-brand;

				background: rgba(30, 179, 255, 0.16);

				color: $paw-brand-dark;

				font-weight: 600;

			}

		}

	}



	.field {

		display: flex;

		align-items: center;

		min-height: 112rpx;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);



		&__left {

			flex: 1;

			min-width: 0;

		}



		&__label {

			display: block;

			font-size: 24rpx;

			color: $paw-text-secondary;

			margin-bottom: 6rpx;

		}



		&__value {

			display: block;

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



	.pets {

		display: flex;

		flex-wrap: wrap;

		gap: 16rpx;

		margin-top: 20rpx;



		&__item {

			display: flex;

			align-items: center;

			gap: 12rpx;

			padding: 10rpx 18rpx 10rpx 10rpx;

			border-radius: 16rpx;

			background: $paw-brand-tint;

			border: 2rpx solid transparent;



			image {

				width: 56rpx;

				height: 56rpx;

				border-radius: 12rpx;

			}



			text {

				font-size: 24rpx;

				color: $paw-text;

				max-width: 120rpx;

				overflow: hidden;

				text-overflow: ellipsis;

				white-space: nowrap;

			}



			&.active {

				border-color: $paw-brand;

				background: rgba(30, 179, 255, 0.16);

			}

		}



		&__add {

			width: 100%;

			display: flex;

			align-items: center;

			justify-content: space-between;

			padding: 20rpx 0;

			font-size: 26rpx;

			color: $paw-text-secondary;

		}

	}



	.submit {

		margin-top: 48rpx;

		@include paw-btn-primary;

		width: 100%;

		border-radius: $paw-radius-pill;

	}

</style>


<template>
	<view class="demand">
		<GlassNavbar ref="navbar" :title="serviceTitle" />

		<view class="hero">
			<text class="hero__tit">{{ serviceTitle }}</text>
			<text class="hero__txt">{{ t('填写服务需求，等待宠托师接单') }}</text>
		</view>

		<view class="sitter-entry" @click="goSitters">
			<view class="sitter-entry__main">
				<text class="sitter-entry__name">{{ t('宠托师') }}</text>
				<text class="sitter-entry__desc">{{ t('从列表选择想要的宠托师服务') }}</text>
			</view>
			<text class="sitter-entry__go">{{ t('去选择') }}</text>
		</view>

		<ServiceTimeCard :service="service" v-model="serviceTime" />

		<view class="card">
			<view class="field field--only" @click="openMap">
				<view class="field__left">
					<text class="field__label">{{ t('你的位置') }}</text>
					<text class="field__value" :class="{ placeholder: !address.site }">{{ address.site || t('选择位置') }}</text>
				</view>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('选择宠物') }}</text>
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

		<view class="card">
			<text class="card__tit">{{ t('邮箱') }}</text>
			<input class="line-input" type="text" maxlength="80" v-model="email" :placeholder="t('请输入邮箱')" />
		</view>

		<view class="card">
			<text class="card__tit">{{ t('报价') }}</text>
			<view class="price">
				<text class="price__unit">£</text>
				<input class="line-input" type="digit" v-model="price" :placeholder="t('请输入报价')" />
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('备注需求') }}</text>
			<textarea
				class="note"
				v-model="note"
				maxlength="500"
				:placeholder="t('备注信息（可选）')"
			></textarea>
		</view>

		<view class="submit" @click="submit">{{ t('发布需求') }}</view>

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
	import { fetchPets, getCachedPets, fetchUser, getCachedUser } from '@/stores/session.js'
	import { createSitterOrder, startPay } from '@/services/utils/request.js'
	import { launchStripePay, getPayPlatform } from '@/utils/pay.js'
	import config from '@/services/utils/config.js'
	import i18n from '@/locale/mixin.js'

	const SLOT_RANGE = {
		all: '00:00-24',
		am: '06:00-12',
		pm: '12:00-18',
		night: '18:00-24'
	}

	function eachDate(startText, endText) {
		const start = new Date(String(startText || '').replace(/-/g, '/'))
		const end = new Date(String(endText || '').replace(/-/g, '/'))
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return []
		const days = []
		const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate())
		const last = new Date(end.getFullYear(), end.getMonth(), end.getDate())
		while (cursor <= last && days.length < 370) {
			const m = String(cursor.getMonth() + 1).padStart(2, '0')
			const d = String(cursor.getDate()).padStart(2, '0')
			days.push(`${cursor.getFullYear()}-${m}-${d}`)
			cursor.setDate(cursor.getDate() + 1)
		}
		return days
	}

	function emptyServiceTime() {
		return {
			schedule: {},
			rangeStart: '',
			rangeEnd: '',
			groomAt: '',
			visitCount: 0,
			boardHours: 0
		}
	}

	export default {
		components: { GlassNavbar, PawMapPicker },
		mixins: [i18n],
		data() {
			return {
				service: 'walking',
				serviceTime: emptyServiceTime(),
				email: '',
				price: '',
				petList: getCachedPets(),
				petids: [],
				note: '',
				submitting: false,
				address: {
					site: '',
					longitude: '',
					latitude: ''
				},
				googleMapsKey: config.googleMapsKey || ''
			}
		},
		computed: {
			serviceTitle() {
				if (this.service === 'boarding') return this.t('寄宿')
				if (this.service === 'grooming') return this.t('美容')
				return this.t('遛狗')
			}
		},
		onLoad(option) {
			const type = option && option.type
			if (type === 'boarding' || type === 'grooming' || type === 'walking') {
				this.service = type
			}
			this.loadPets()
			this.prefillEmail()
			const cached = uni.getStorageSync('location')
			if (cached && cached.latitude && cached.longitude) {
				this.address.latitude = cached.latitude
				this.address.longitude = cached.longitude
				this.address.site = cached.site || ''
			}
		},
		onShow() {
			this.loadPets()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			isEmail(str) {
				return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(String(str || '').trim())
			},
			applyEmail(user) {
				if (this.email) return
				const u = user || {}
				const email = String(u.email || '').trim()
				const phone = String(u.phone || '').trim()
				if (this.isEmail(email)) this.email = email
				else if (this.isEmail(phone)) this.email = phone
			},
			prefillEmail() {
				this.applyEmail(getCachedUser())
				fetchUser().then((user) => {
					this.applyEmail(user)
				}).catch(() => {})
			},
			loadPets() {
				fetchPets().then((list) => {
					this.petList = list || []
				}).catch(() => {})
			},
			goAddPet() {
				uni.navigateTo({ url: '/pages/pet/addPet?type=add' })
			},
			selectPet(item) {
				const idx = this.petids.indexOf(item.id)
				if (idx === -1) this.petids.push(item.id)
				else this.petids.splice(idx, 1)
			},
			hasServiceTime() {
				const time = this.serviceTime || {}
				if (this.service === 'boarding') return !!(time.rangeStart && time.rangeEnd)
				if (this.service === 'grooming') return !!time.groomAt
				return (time.visitCount || 0) > 0
			},
			goSitters() {
				uni.navigateTo({ url: '/pages/doctor/foster?type=' + this.service })
			},
			openMap() {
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
			submit() {
				if (this.submitting) return
				if (!this.hasServiceTime()) {
					const title = this.service === 'boarding'
						? this.t('请选择时间范围')
						: this.service === 'grooming'
							? this.t('请选择服务时间')
							: this.t('请选择日期')
					return uni.showToast({ icon: 'none', title })
				}
				const picked = this.serviceTime || {}
				if (this.service === 'boarding' && picked.rangeEnd <= picked.rangeStart) {
					return uni.showToast({ icon: 'none', title: this.t('结束时间需晚于开始时间') })
				}
				if (this.service === 'walking' && (picked.visitCount || 0) > 16) {
					return uni.showToast({ icon: 'none', title: this.t('最多可选择16天') })
				}
				if (!this.address.latitude || !this.address.longitude) {
					return uni.showToast({ icon: 'none', title: this.t('请选择位置') })
				}
				if (!this.petList.length) {
					return uni.showToast({ icon: 'none', title: this.t('请先添加宠物') })
				}
				if (!this.petids.length) {
					return uni.showToast({ icon: 'none', title: this.t('请选择宠物') })
				}
				const email = String(this.email || '').trim()
				if (!email) {
					return uni.showToast({ icon: 'none', title: this.t('请输入邮箱') })
				}
				if (!this.isEmail(email)) {
					return uni.showToast({ icon: 'none', title: this.t('邮箱格式不正确') })
				}
				const amount = String(this.price || '').trim()
				if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
					return uni.showToast({ icon: 'none', title: this.t('请输入报价') })
				}
				const apiType = this.service === 'boarding' ? 1 : (this.service === 'grooming' ? 3 : 2)
				const time = this.orderPayload()
				const petInfos = this.petids.map((id) => ({ id, friendship: 20 }))
				let orderId = ''
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				createSitterOrder({
					open: 1,
					sitter_id: 0,
					type: apiType,
					price: amount,
					date: time.date,
					service: JSON.stringify([]),
					starts_time: time.starts_time,
					end_time: time.end_time,
					pet_infos: JSON.stringify(petInfos),
					phone: email,
					address: String(this.address.site || '').slice(0, 200),
					desc: String(this.note || '').trim(),
					prefix: ''
				}).then((res) => {
					if (res.code !== 200 || !res.data || !res.data.id) {
						uni.hideLoading()
						this.submitting = false
						uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('预约失败') })
						return null
					}
					orderId = res.data.id
					return startPay({
						type: 3,
						order_id: orderId,
						platform: getPayPlatform()
					})
				}).then((res) => {
					if (!res) return
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200 || !res.data) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('支付失败') })
					}
					launchStripePay(res.data, { orderId, biz: 'sitter' })
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			orderPayload() {
				const time = this.serviceTime || {}
				if (this.service === 'walking') {
					const schedule = time.schedule || {}
					const dates = Object.keys(schedule).sort()
					const slots = dates.map((day) => schedule[day])
					const same = slots.every((id) => id === slots[0])
					return {
						date: dates.join(','),
						starts_time: SLOT_RANGE[slots[0]] || '',
						end_time: same ? '' : dates.map((day) => `${day.slice(5)} ${SLOT_RANGE[schedule[day]]}`).join(',').slice(0, 200)
					}
				}
				if (this.service === 'boarding') {
					const dates = eachDate(time.rangeStart, time.rangeEnd)
					let date = dates.join(',')
					if (date.length > 190 && dates.length > 1) date = `${dates[0]},${dates[dates.length - 1]}`
					return {
						date,
						starts_time: String(time.rangeStart || '').slice(11, 16),
						end_time: time.rangeEnd
					}
				}
				const groomAt = time.groomAt || ''
				return {
					date: groomAt.slice(0, 10),
					starts_time: groomAt.slice(11, 16),
					end_time: groomAt
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.demand {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 160rpx;
		box-sizing: border-box;
	}
	.hero {
		padding: 12rpx 8rpx 24rpx;
		&__tit {
			display: block;
			font-size: 40rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.3;
		}
		&__txt {
			display: block;
			margin-top: 8rpx;
			font-size: 26rpx;
			color: $paw-text-muted;
			line-height: 1.4;
		}
	}
	.sitter-entry {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		margin-bottom: 20rpx;
		padding: 28rpx 24rpx;
		border-radius: 24rpx;
		background: #fff;
		&:active {
			opacity: 0.92;
		}
		&__main {
			min-width: 0;
			flex: 1;
		}
		&__name {
			display: block;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.3;
		}
		&__desc {
			display: block;
			margin-top: 8rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
			line-height: 1.4;
		}
		&__go {
			flex: none;
			height: 56rpx;
			padding: 0 22rpx;
			border-radius: 999rpx;
			background: $paw-brand;
			color: #fff;
			font-size: 22rpx;
			font-weight: 700;
			line-height: 56rpx;
		}
	}
	.card {
		margin-bottom: 20rpx;
		padding: 28rpx 24rpx;
		border-radius: 24rpx;
		background: #fff;
		&__tit {
			display: block;
			margin-bottom: 16rpx;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
	}
	.field {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18rpx 0;
		border-bottom: 1rpx solid $paw-border;
		&--only {
			border-bottom: 0;
			padding: 0;
		}
		&:last-child {
			border-bottom: 0;
			padding-bottom: 0;
		}
		&__left {
			min-width: 0;
			flex: 1;
		}
		&__label {
			display: block;
			font-size: 22rpx;
			color: $paw-text-muted;
		}
		&__value {
			display: block;
			margin-top: 6rpx;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			&.placeholder {
				font-weight: 400;
				color: $paw-text-muted;
			}
		}
	}
	.pets {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		&__item, &__add {
			display: flex;
			align-items: center;
			gap: 12rpx;
			padding: 10rpx 16rpx 10rpx 10rpx;
			border-radius: 999rpx;
			background: #F0F9FF;
			border: 1rpx solid rgba(30, 179, 255, 0.18);
			font-size: 24rpx;
			color: $paw-text;
		}
		&__item.active {
			background: rgba(30, 179, 255, 0.16);
			border-color: $paw-brand;
		}
		&__item image {
			width: 48rpx;
			height: 48rpx;
			border-radius: 50%;
		}
	}
	.line-input {
		width: 100%;
		height: 72rpx;
		font-size: 28rpx;
		color: $paw-text;
	}
	.price {
		display: flex;
		align-items: center;
		gap: 8rpx;
		&__unit {
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
		}
		.line-input {
			flex: 1;
		}
	}
	.note {
		width: 100%;
		height: 180rpx;
		font-size: 26rpx;
		color: $paw-text;
		line-height: 1.5;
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
	}
</style>

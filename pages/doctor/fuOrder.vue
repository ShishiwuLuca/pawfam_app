<template>
	<view class="order">
		<GlassNavbar ref="navbar" :title="t('立即预约')" />

		<view class="hero">
			<text class="hero__tit">{{ serviceTitle }}</text>
			<text class="hero__txt">{{ t('填写预约信息') }}</text>
		</view>

		<view class="sitter">
			<image class="sitter__avatar" :src="avatar" mode="aspectFill"></image>
			<view class="sitter__main">
				<text class="sitter__name">{{ sitterName }}</text>
				<text class="sitter__price" v-if="unitAmount">£{{ unitAmount }}/{{ unitLabel }}</text>
			</view>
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
			<text class="card__tit">{{ t('联系方式') }}</text>
			<input class="line-input" type="text" maxlength="50" v-model="phone" :placeholder="t('请输入联系方式')" />
		</view>

		<view class="card">
			<text class="card__tit">{{ t('备注需求') }}</text>
			<textarea class="note" v-model="note" maxlength="255" :placeholder="t('备注信息（可选）')"></textarea>
		</view>

		<view class="footer">
			<view class="footer__price">
				<text>{{ t('合计') }}</text>
				<text class="footer__num">£{{ totalPrice }}</text>
			</view>
			<view class="footer__btn" @click="submit">{{ t('提交预约') }}</view>
		</view>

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
	import { createSitterOrder, sitterInfo, userInfo, startPay } from '@/services/utils/request.js'
	import { launchStripePay, getPayPlatform } from '@/utils/pay.js'
	import { fetchPets, getCachedPets } from '@/stores/session.js'
	import config from '@/services/utils/config.js'
	import i18n from '@/locale/mixin.js'

	const SLOT_RANGE = {
		all: '00:00-24',
		am: '06:00-12',
		pm: '12:00-18',
		night: '18:00-24'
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

	function formatDate(d) {
		const date = d instanceof Date ? d : new Date(d)
		const m = String(date.getMonth() + 1).padStart(2, '0')
		const day = String(date.getDate()).padStart(2, '0')
		return `${date.getFullYear()}-${m}-${day}`
	}

	function eachDate(startText, endText) {
		const start = new Date(String(startText).slice(0, 10).replace(/-/g, '/'))
		const end = new Date(String(endText).slice(0, 10).replace(/-/g, '/'))
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return []
		const list = []
		const cursor = new Date(start)
		while (cursor <= end && list.length < 60) {
			list.push(formatDate(cursor))
			cursor.setDate(cursor.getDate() + 1)
		}
		return list
	}

	export default {
		components: { GlassNavbar, PawMapPicker },
		mixins: [i18n],
		data() {
			return {
				service: 'walking',
				uid: '',
				myUid: '',
				detail: {},
				serviceTime: emptyServiceTime(),
				phone: '',
				note: '',
				petList: getCachedPets(),
				petids: [],
				address: {
					site: '',
					longitude: '',
					latitude: ''
				},
				googleMapsKey: config.googleMapsKey || '',
				submitting: false
			}
		},
		computed: {
			serviceTitle() {
				if (this.service === 'boarding') return this.t('寄宿')
				if (this.service === 'grooming') return this.t('美容')
				return this.t('遛狗')
			},
			unitLabel() {
				return this.service === 'boarding' ? this.t('每小时') : this.t('每次')
			},
			unitAmount() {
				if (this.service === 'boarding') return this.money(this.field('boardPrice', 'board_price'))
				if (this.service === 'grooming') return this.money(this.field('washPrice', 'wash_price'))
				return this.money(this.field('walkPrice', 'walk_price'))
			},
			totalPrice() {
				const price = Number(this.unitAmount) || 0
				const time = this.serviceTime || {}
				let qty = 1
				if (this.service === 'walking') qty = time.visitCount || 0
				else if (this.service === 'boarding') qty = time.boardHours || 0
				return (price * qty).toFixed(2)
			},
			sitterName() {
				return this.detail.title || this.detail.name || this.t('宠托师')
			},
			avatar() {
				const imgs = this.detail.imgs ? String(this.detail.imgs).split(',').filter(Boolean) : []
				return imgs[0] || this.detail.img || '/static/logo.png'
			}
		},
		onLoad(option) {
			const type = String(option && option.type != null ? option.type : '1')
			this.service = type === '0' ? 'boarding' : (type === '2' ? 'grooming' : 'walking')
			this.uid = (option && option.uid) || ''
			this.getDetail()
			this.loadPets()
			this.loadUser()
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
			field(camel, snake) {
				const data = this.detail || {}
				if (data[camel] != null && data[camel] !== '') return data[camel]
				return data[snake] != null ? data[snake] : ''
			},
			money(value) {
				const amount = Number(value)
				if (!Number.isFinite(amount) || amount <= 0) return ''
				return amount % 1 === 0 ? String(amount) : amount.toFixed(2)
			},
			getDetail() {
				if (!this.uid) return
				sitterInfo({ uid: this.uid }).then((res) => {
					if (res.code === 200) {
						this.detail = res.data || {}
						const audit = Number(this.detail.auditStatus != null ? this.detail.auditStatus : this.detail.audit_status)
						if (audit !== 1) {
							uni.showToast({ icon: 'none', title: this.t('该宠托师暂不可预约') })
						}
					}
				}).catch(() => {})
			},
			loadUser() {
				userInfo().then((res) => {
					if (res.code !== 200) return
					const data = res.data || {}
					if (data.id != null) this.myUid = String(data.id)
					if (!this.phone && data.phone) this.phone = String(data.phone)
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
				const time = this.serviceTime || {}
				if (this.service === 'boarding' && time.rangeEnd <= time.rangeStart) {
					return uni.showToast({ icon: 'none', title: this.t('结束时间需晚于开始时间') })
				}
				if (this.service === 'walking' && (time.visitCount || 0) > 16) {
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
				const contact = String(this.phone || '').trim()
				if (!contact) {
					return uni.showToast({ icon: 'none', title: this.t('请填写联系方式') })
				}
				if (this.myUid && String(this.uid) === String(this.myUid)) {
					return uni.showToast({ icon: 'none', title: this.t('不能预约自己') })
				}
				const audit = Number(this.detail.auditStatus != null ? this.detail.auditStatus : this.detail.audit_status)
				if (audit !== 1) {
					return uni.showToast({ icon: 'none', title: this.t('该宠托师暂不可预约') })
				}
				const apiType = this.service === 'boarding' ? 1 : (this.service === 'grooming' ? 3 : 2)
				const payload = this.orderPayload()
				const petInfos = this.petids.map((id) => ({ id, friendship: 20 }))
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				createSitterOrder({
					sitter_id: this.uid,
					type: apiType,
					date: payload.date,
					service: JSON.stringify([]),
					starts_time: payload.starts_time,
					end_time: payload.end_time,
					pet_infos: JSON.stringify(petInfos),
					phone: contact,
					address: String(this.address.site || '').slice(0, 200),
					desc: String(this.note || '').trim(),
					prefix: ''
				}).then((res) => {
					if (res.code !== 200 || !res.data || !res.data.id) {
						uni.hideLoading()
						this.submitting = false
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('预约失败') })
					}
					return this.payCreated(res.data.id)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			payCreated(orderId) {
				return startPay({
					type: 3,
					order_id: orderId,
					platform: getPayPlatform()
				}).then((res) => {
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
			}
		}
	}
</script>

<style lang="scss" scoped>
	.order {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 200rpx;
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
	.sitter {
		display: flex;
		align-items: center;
		gap: 20rpx;
		margin-bottom: 20rpx;
		padding: 24rpx;
		border-radius: 24rpx;
		background: #fff;
		&__avatar {
			width: 96rpx;
			height: 96rpx;
			border-radius: 20rpx;
			flex: none;
			background: #F3F4F6;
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
		&__price {
			display: block;
			margin-top: 8rpx;
			font-size: 26rpx;
			font-weight: 700;
			color: $paw-brand;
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
	.note {
		width: 100%;
		height: 180rpx;
		font-size: 26rpx;
		color: $paw-text;
		line-height: 1.5;
	}
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
		background: rgba(255, 255, 255, 0.96);
		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);
		z-index: 20;
		&__price {
			min-width: 180rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
		}
		&__num {
			display: block;
			margin-top: 4rpx;
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}
		&__btn {
			flex: 1;
			height: 88rpx;
			border-radius: 999rpx;
			background: $paw-brand;
			color: #fff;
			text-align: center;
			line-height: 88rpx;
			font-size: 30rpx;
			font-weight: 700;
		}
	}
</style>

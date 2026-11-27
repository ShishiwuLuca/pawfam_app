<template>

	<view class="order">

		<GlassNavbar ref="navbar" :title="t('立即预约')" />



		<view class="card">

			<text class="card__tit">{{ t('服务') }}</text>

			<view class="service-row">

				<text class="service-row__name">{{ serviceName }}</text>

				<text class="service-row__price">£{{ basePrice }}</text>

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('日程') }}</text>

			<view class="field" @click="openCalendar">

				<text class="field__label">{{ t('服务日期') }}</text>

				<text class="field__value" :class="{ placeholder: !timeValue }">{{ dateFieldText }}</text>

				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

			</view>

			<TimePicker v-model="form.starts_time" :title="t('开始时间')">

				<view class="field">

					<text class="field__label">{{ t('开始时间') }}</text>

					<text class="field__value" :class="{ placeholder: !form.starts_time }">{{ form.starts_time || t('选择时间') }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</TimePicker>

			<!-- <TimePicker v-model="form.end_time" :title="t('结束时间')">

				<view class="field">

					<text class="field__label">{{ t('结束时间') }}</text>

					<text class="field__value" :class="{ placeholder: !form.end_time }">{{ form.end_time || t('选择时间') }}</text>

					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

				</view>

			</TimePicker> -->

		</view>



		<view class="card">

			<view class="card__head">

				<text class="card__tit">{{ t('宠物') }}</text>

				<uni-icons type="plus" size="22" color="#1EB3FF" @click="goAddPet"></uni-icons>

			</view>

			<view

				class="pet"

				v-for="(item, index) in petList"

				:key="item.info.id || index"

				@click="togglePet(index)"

			>

				<image :src="item.info.img || '/static/logo.png'" mode="aspectFill"></image>

				<view class="pet__meta">

					<text class="pet__name">{{ item.info.name }}</text>

					<text class="pet__sub">{{ item.info.nowWeight || item.info.weight || '-' }} kg</text>

				</view>

				<view class="pet__check" :class="{ on: item.check }"></view>

			</view>

			<view class="empty" v-if="!petList.length" @click="goAddPet">{{ t('添加宠物') }}</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('联系与备注') }}</text>

			<view class="field">

				<text class="field__label">{{ t('手机号') }}</text>

				<input class="field__input" type="number" v-model="form.phone" :placeholder="t('请输入手机号')" />

			</view>

			<textarea class="textarea" v-model="form.desc" :placeholder="t('备注信息（可选）')" maxlength="500"></textarea>

			<textarea class="textarea" v-model="form.address" :placeholder="t('服务地址')" maxlength="300"></textarea>

		</view>



		<view class="agree" @click="agreed = !agreed">

			<uni-icons :type="agreed ? 'checkbox-filled' : 'circle'" size="20" :color="agreed ? '#1EB3FF' : '#A8A8A8'"></uni-icons>

			<text>{{ t('我已阅读并同意相关服务条款') }}</text>

		</view>



		<view class="footer">

			<view class="footer__price">

				<text>{{ t('合计') }}</text>

				<text class="footer__num">£{{ totalPrice }}</text>

			</view>

			<view class="footer__btn" @click="submit">{{ t('提交预约') }}</view>

		</view>



		<uni-calendar

			ref="calendar"

			:insert="false"

			:range="true"

			:clearDate="true"

			:showMonth="false"

			:startDate="todayStr"

			endDate="2250-12-31"

			:selected="availableMarks"

			:availableOnly="true"

			@confirm="confirmCalendar"

			@invalidRange="onInvalidRange"

		/>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import {

		createSitterOrder,

		getPetList,

		sitterInfo,

		userInfo

	} from '@/services/utils/request.js'

	import { fetchPets, getCachedPets } from '@/stores/session.js'

	import i18n from '@/locale/mixin.js'



	function formatDate(d = new Date()) {

		const date = d instanceof Date ? d : new Date(d)

		const y = date.getFullYear()

		const m = String(date.getMonth() + 1).padStart(2, '0')

		const day = String(date.getDate()).padStart(2, '0')

		return `${y}-${m}-${day}`

	}



	function normalizeDate(value) {

		const text = String(value || '').trim().slice(0, 10).replace(/\//g, '-')

		const parts = text.split('-')

		if (parts.length !== 3) return ''

		const [y, m, d] = parts

		if (!/^\d{4}$/.test(y) || !/^\d{1,2}$/.test(m) || !/^\d{1,2}$/.test(d)) return ''

		return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`

	}



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				type: '1',

				uid: '',

				detail: {},

				petList: [],

				day: 1,

				timeInfo: null,

				timeValue: '',

				availableMarks: [],

				datesReady: false,

				agreed: true,

				todayStr: formatDate(),

				form: {

					starts_time: '',

					end_time: '',

					phone: '',

					address: '',

					desc: '',

					prefix: '44'

				}

			}

		},

		computed: {

			serviceName() {

				if (this.type === '0') return this.t('寄宿')

				if (this.type === '2') return this.t('美容')

				return this.t('遛狗')

			},

			basePrice() {

				if (this.type === '0') return this.detail.board_price || '0.00'

				if (this.type === '2') return this.detail.wash_price || '0.00'

				return this.detail.walk_price || '0.00'

			},

			totalPrice() {

				const base = Number(this.basePrice) || 0

				return (base * (this.day || 1)).toFixed(2)

			},

			dateFieldText() {

				if (this.timeValue) return this.timeValue

				if (this.datesReady && !this.availableMarks.length) return this.t('没有可预约日期')

				return this.t('选择日期')

			}

		},

		onLoad(option) {

			this.type = String(option.type != null ? option.type : '1')

			this.uid = option.uid || ''

			this.restoreSitterDetail()

			this.getDetail()

			this.loadPets()

			this.loadUser()

		},

		onShow() {

			this.loadPets()

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			restoreSitterDetail() {

				let cached = null

				if (this.type === '1') cached = uni.getStorageSync('walkingSitterDetail')

				else if (this.type === '0') cached = uni.getStorageSync('boardingSitterDetail')

				else cached = uni.getStorageSync('washSitterDetail')

				if (!cached) return

				if (cached.timeInfo && cached.timeInfo.data) {

					this.timeInfo = cached.timeInfo

					this.timeValue = `${cached.timeInfo.before} ~ ${cached.timeInfo.after}`

					this.day = cached.timeInfo.data.length || 1

				}

				const addr = cached.addrress || cached.address

				if (addr && addr.site) this.form.address = addr.site

			},

			loadUser() {

				userInfo().then((res) => {

					if (res.code !== 200) return

					const data = res.data || {}

					if (data.prefix) this.form.prefix = data.prefix

					if (data.phone) this.form.phone = data.phone

				})

			},

			loadPets() {

				const apply = (list) => {

					const selectedIds = (() => {

						let cached = null

						if (this.type === '1') cached = uni.getStorageSync('walkingSitterDetail')

						else if (this.type === '0') cached = uni.getStorageSync('boardingSitterDetail')

						else cached = uni.getStorageSync('washSitterDetail')

						return (cached && cached.petids) || []

					})()

					this.petList = (list || []).map((item) => ({

						info: item,

						check: selectedIds.includes(item.id),

						friendship: 20

					}))

				}

				const cached = getCachedPets()

				if (cached.length) apply(cached)

				fetchPets().then(apply).catch(() => {

					getPetList().then((res) => {

						if (res.code === 200) apply(res.data || [])

					})

				})

			},

			getDetail() {

				uni.showLoading({ title: this.t('加载中') })

				sitterInfo({ uid: this.uid }).then((res) => {

					uni.hideLoading()

					if (res.code !== 200) {

						this.datesReady = true

						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })

					}

					this.detail = res.data || {}

					this.applyAvailableDates()

				}).catch(() => {

					uni.hideLoading()

					this.datesReady = true

				})

			},

			goAddPet() {

				uni.navigateTo({ url: '/pages/pet/addPet?type=add' })

			},

			togglePet(index) {

				this.petList[index].check = !this.petList[index].check

			},

			dateListByType() {

				const data = this.detail || {}

				if (this.type === '0') return data.boarding_date || []

				if (this.type === '2') return data.wash_date || []

				return data.walking_date || []

			},

			applyAvailableDates() {

				const marks = []

				this.dateListByType().forEach((item) => {

					const date = normalizeDate(item && item.date)

					if (!date || date < this.todayStr) return

					marks.push({ date, info: this.t('可约') })

				})

				this.availableMarks = marks

				this.datesReady = true

				if (this.timeInfo && this.timeInfo.data && !this.isRangeAvailable(this.timeInfo.data)) {

					this.timeInfo = null

					this.timeValue = ''

					this.day = 1

				}

			},

			isRangeAvailable(dates) {

				const allowed = new Set(this.availableMarks.map((item) => item.date))

				return (dates || []).length > 0 && dates.every((day) => allowed.has(normalizeDate(day)))

			},

			openCalendar() {

				if (!this.datesReady) {

					return uni.showToast({ icon: 'none', title: this.t('加载中') })

				}

				if (!this.availableMarks.length) {

					return uni.showToast({ icon: 'none', title: this.t('没有可预约日期') })

				}

				this.$refs.calendar && this.$refs.calendar.open()

			},

			onInvalidRange() {

				uni.showToast({ icon: 'none', title: this.t('所选日期包含商家不支持的日期') })

			},

			confirmCalendar(e) {

				const dates = (e.range && e.range.data && e.range.data.length)

					? e.range.data

					: (e.fulldate ? [e.fulldate] : [])

				if (!this.isRangeAvailable(dates)) {

					return this.onInvalidRange()

				}

				if (e.range && e.range.data && e.range.data.length) {

					this.timeInfo = e.range

					this.timeValue = `${e.range.before} ~ ${e.range.after}`

					this.day = e.range.data.length

					return

				}

				const day = e.fulldate

				this.timeInfo = { before: day, after: day, data: [day] }

				this.timeValue = `${day} ~ ${day}`

				this.day = 1

			},

			submit() {

				if (!this.timeInfo || !this.timeInfo.data || !this.timeInfo.data.length || !this.isRangeAvailable(this.timeInfo.data)) {

					return uni.showToast({ icon: 'none', title: this.t('请选择服务日期') })

				}

				const pet_infos = this.petList

					.filter((item) => item.check)

					.map((item) => ({ id: item.info.id, friendship: item.friendship }))

				if (!pet_infos.length) {

					return uni.showToast({ icon: 'none', title: this.t('请选择宠物') })

				}

				if (!this.form.phone) {

					return uni.showToast({ icon: 'none', title: this.t('请填写手机号') })

				}

				if (!this.agreed) {

					return uni.showToast({ icon: 'none', title: this.t('请先同意服务条款') })

				}

				uni.showLoading({ title: this.t('提交中'), mask: true })

				createSitterOrder({

					sitter_id: this.uid,

					type: Number(this.type) + 1,

					date: this.timeInfo.data.join(','),

					service: JSON.stringify([]),

					starts_time: this.form.starts_time,

					end_time: this.form.end_time,

					pet_infos: JSON.stringify(pet_infos),

					phone: this.form.phone,

					address: this.form.address,

					desc: this.form.desc,

					prefix: this.form.prefix

				}).then((res) => {

					uni.hideLoading()

					if (res.code !== 200) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('预约失败') })

					}

					uni.showModal({

						title: this.t('提示'),

						content: this.t('已提交预约，等待宠物保姆接单'),

						showCancel: false,

						confirmText: this.t('确定'),

						success: (modalRes) => {

							if (modalRes.confirm) uni.navigateBack()

						}

					})

				}).catch(() => {

					uni.hideLoading()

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

			margin-bottom: 8rpx;

		}



		&__head {

			display: flex;

			align-items: center;

			justify-content: space-between;

			margin-bottom: 8rpx;

		}

	}



	.service-row {

		display: flex;

		align-items: center;

		justify-content: space-between;

		padding: 16rpx 0;



		&__name {

			font-size: 30rpx;

			font-weight: 600;

			color: $paw-text;

		}



		&__price {

			font-size: 32rpx;

			font-weight: 700;

			color: $paw-brand-dark;

		}

	}



	.field {

		display: flex;

		align-items: center;

		min-height: 88rpx;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);



		&:last-child {

			border-bottom: none;

		}



		&__label {

			width: 160rpx;

			font-size: 26rpx;

			color: $paw-text-secondary;

			flex-shrink: 0;

		}



		&__value {

			flex: 1;

			font-size: 28rpx;

			color: $paw-text;



			&.placeholder {

				color: #c0c4cc;

			}

		}



		&__input {

			flex: 1;

			font-size: 28rpx;

			height: 72rpx;

		}

	}



	.textarea {

		width: 100%;

		min-height: 140rpx;

		margin-top: 16rpx;

		padding: 20rpx;

		box-sizing: border-box;

		background: $paw-brand-tint-2;

		border-radius: 16rpx;

		font-size: 26rpx;

	}



	.pet {

		display: flex;

		align-items: center;

		gap: 16rpx;

		padding: 16rpx 0;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);



		image {

			width: 72rpx;

			height: 72rpx;

			border-radius: 16rpx;

		}



		&__meta {

			flex: 1;

			min-width: 0;

		}



		&__name {

			display: block;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;

		}



		&__sub {

			display: block;

			margin-top: 4rpx;

			font-size: 22rpx;

			color: $paw-text-secondary;

		}



		&__check {

			width: 36rpx;

			height: 36rpx;

			border-radius: 50%;

			border: 2rpx solid #cfd8df;



			&.on {

				border-color: $paw-brand;

				background: $paw-gradient-brand;

			}

		}

	}



	.empty {

		padding: 24rpx 0;

		text-align: center;

		color: $paw-brand;

		font-size: 26rpx;

	}



	.agree {

		display: flex;

		align-items: center;

		gap: 12rpx;

		padding: 12rpx 8rpx;

		font-size: 24rpx;

		color: $paw-text-secondary;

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

			@include paw-btn-primary;

			border-radius: $paw-radius-pill;

		}

	}

</style>


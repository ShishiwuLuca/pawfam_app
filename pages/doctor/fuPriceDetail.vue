<template>

	<view class="price">

		<GlassNavbar ref="navbar" :title="t('服务定价')" />



		<view class="card">

			<text class="card__tit">{{ t('基础金额（£/天）') }}</text>

			<input class="card__input" type="digit" v-model="form.price" :placeholder="t('请输入基础金额')" />

		</view>



		<view class="card">

			<view class="card__head">

				<text class="card__tit">{{ t('其他服务') }}</text>

				<uni-icons type="plus" size="22" color="#1EB3FF" @click="addService"></uni-icons>

			</view>

			<view class="extra-head" v-if="form.fulist.length">

				<text>{{ t('服务名称') }}</text>

				<text>{{ t('价格（£）') }}</text>

			</view>

			<view class="extra" v-for="(item, index) in form.fulist" :key="index">

				<input class="extra__name" v-model="item.name" :placeholder="t('服务名称')" />

				<input class="extra__price" type="digit" v-model="item.price" :placeholder="t('价格')" />

				<view class="extra__del" @click="removeService(index)">×</view>

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('狗的体型（kg）') }}</text>

			<view class="range">

				<input class="range__input" type="digit" v-model="form.dogKgValue[0]" :placeholder="t('最小')" />

				<text class="range__sep">~</text>

				<input class="range__input" type="digit" v-model="form.dogKgValue[1]" :placeholder="t('最大')" />

			</view>

		</view>



		<view class="card" v-if="form.type === 'Boarding' || form.type === 'Wash'">

			<text class="card__tit">{{ t('猫的体型（kg）') }}</text>

			<view class="range">

				<input class="range__input" type="digit" v-model="form.catKgValue[0]" :placeholder="t('最小')" />

				<text class="range__sep">~</text>

				<input class="range__input" type="digit" v-model="form.catKgValue[1]" :placeholder="t('最大')" />

			</view>

		</view>



		<view class="card">

			<text class="card__tit">{{ t('可预约日期') }}</text>

			<text class="card__tip">{{ t('点击日期可选中/取消') }}</text>

			<uni-calendar

				:insert="true"

				:showMonth="false"

				:selected="form.dateList"

				:startDate="todayStr"

				endDate="2229-12-31"

				@change="calendarChange"

			/>

			<view class="dates" v-if="form.dateList.length">

				<text class="dates__item" v-for="(item, index) in form.dateList" :key="item.date || index">

					{{ item.date }}

				</text>

			</view>

		</view>



		<view class="submit" @click="onSubmit">{{ t('确定') }}</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import i18n from '@/locale/mixin.js'



	function formatDate(d = new Date()) {

		const date = d instanceof Date ? d : new Date(d)

		const y = date.getFullYear()

		const m = String(date.getMonth() + 1).padStart(2, '0')

		const day = String(date.getDate()).padStart(2, '0')

		return `${y}-${m}-${day}`

	}



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				todayStr: formatDate(),

				form: {

					type: 'Boarding',

					dogKgValue: [0, 0],

					catKgValue: [0, 0],

					price: '',

					fulist: [],

					dateList: []

				}

			}

		},

		onLoad(option) {

			const type = (option && option.type) || 'Boarding'

			this.form.type = type

			let cached = null

			if (type === 'Boarding') cached = uni.getStorageSync('BoardingFuPriceDetail')

			else if (type === 'Walking') cached = uni.getStorageSync('WalkingFuPriceDetail')

			else cached = uni.getStorageSync('WashFuPriceDetail')



			if (cached && typeof cached === 'object') {

				this.form = {

					type,

					dogKgValue: Array.isArray(cached.dogKgValue) ? [...cached.dogKgValue] : [0, 0],

					catKgValue: Array.isArray(cached.catKgValue) ? [...cached.catKgValue] : [0, 0],

					price: cached.price || '',

					fulist: Array.isArray(cached.fulist) ? cached.fulist.map((i) => ({ ...i })) : [],

					dateList: Array.isArray(cached.dateList) ? cached.dateList.map((i) => ({ ...i })) : []

				}

			}

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			addService() {

				this.form.fulist.push({ name: '', price: '' })

			},

			removeService(index) {

				this.form.fulist.splice(index, 1)

			},

			calendarChange(e) {

				const day = e && e.fulldate

				if (!day) return

				const idx = this.form.dateList.findIndex((item) => item.date === day)

				if (idx === -1) this.form.dateList.push({ date: day })

				else this.form.dateList.splice(idx, 1)

			},

			onSubmit() {

				if (!String(this.form.price || '').trim()) {

					return uni.showToast({ icon: 'none', title: this.t('请填写基础金额') })

				}

				this.form.fulist = (this.form.fulist || []).filter((item) => item.name && item.price)

				this.form.dogKgValue = [

					Number(this.form.dogKgValue[0]) || 0,

					Number(this.form.dogKgValue[1]) || 0

				]

				this.form.catKgValue = [

					Number(this.form.catKgValue[0]) || 0,

					Number(this.form.catKgValue[1]) || 0

				]



				if (this.form.type === 'Boarding') {

					uni.setStorageSync('BoardingFuPriceDetail', this.form)

				} else if (this.form.type === 'Walking') {

					uni.setStorageSync('WalkingFuPriceDetail', this.form)

				} else {

					uni.setStorageSync('WashFuPriceDetail', this.form)

				}

				uni.navigateBack()

			}

		}

	}

</script>



<style lang="scss" scoped>

	.price {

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



		&__tip {

			display: block;

			margin: -8rpx 0 16rpx;

			font-size: 22rpx;

			color: $paw-text-secondary;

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

			font-size: 30rpx;

			font-weight: 600;

			color: $paw-brand-dark;

		}

	}



	.extra-head {

		display: flex;

		justify-content: space-between;

		padding: 0 8rpx 8rpx;

		font-size: 22rpx;

		color: $paw-text-secondary;

	}



	.extra {

		display: flex;

		align-items: center;

		gap: 12rpx;

		margin-top: 12rpx;



		&__name,

		&__price {

			height: 68rpx;

			padding: 0 16rpx;

			border-radius: 14rpx;

			background: $paw-brand-tint-2;

			font-size: 26rpx;

		}



		&__name {

			flex: 1.4;

		}



		&__price {

			flex: 1;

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



	.range {

		display: flex;

		align-items: center;

		gap: 16rpx;



		&__input {

			flex: 1;

			height: 72rpx;

			padding: 0 20rpx;

			border-radius: 16rpx;

			background: $paw-brand-tint-2;

			font-size: 28rpx;

		}



		&__sep {

			color: $paw-text-secondary;

		}

	}



	.dates {

		display: flex;

		flex-wrap: wrap;

		gap: 12rpx;

		margin-top: 16rpx;



		&__item {

			padding: 8rpx 16rpx;

			border-radius: 999rpx;

			background: rgba(30, 179, 255, 0.12);

			color: $paw-brand-dark;

			font-size: 22rpx;

		}

	}



	.submit {

		margin-top: 24rpx;

		@include paw-btn-primary;

		width: 100%;

		border-radius: $paw-radius-pill;

	}

</style>


<template>
	<view class="sign-in">
		<GlassNavbar ref="navbar" :title="t('签到日历')" />

		<view class="calendar-wrap">
			<uni-calendar
				:showMonth="false"
				:selected="selectedDates"
				start-date="2020-3-2"
				:end-date="todayStr"
				@change="change"
			/>
		</view>

		<view class="list">
			<view class="item">
				<image class="item__avater" src="/static/image/index-check.png" mode="aspectFit"></image>
				<view class="item__info">
					<text class="item__tit">{{ t('每日签到') }}</text>
					<text class="item__txt">{{ t('已连续签到') }} {{ userSignDay }} {{ t('天') }}</text>
				</view>
				<view class="item__check" v-if="check">+1</view>
				<image
					class="item__icon"
					v-if="signedToday"
					src="/static/image/check-icon-yuan-act.png"
					mode="aspectFit"
				></image>
				<image
					class="item__icon"
					v-else
					src="/static/image/check-icon-yuan.png"
					mode="aspectFit"
					@click="clicksignin"
				></image>
			</view>

			<view
				class="claim"
				v-for="(item, index) in claimableAwards"
				:key="index"
				@click="goClaim(item.day)"
			>{{ t('立即领取（连续') }} {{ item.day }} {{ t('天）') }}</view>

			<view class="desc">
				<text class="desc__title">{{ t('签到规则') }}</text>
				<text class="desc__line">{{ t('1. 每位用户每天可签到一次') }}</text>
				<text class="desc__line">{{ t('2. 连续签到 7 天可获得惊喜礼品') }}</text>
				<text class="desc__line">{{ t('3. 签到中断后需要重新开始累计') }}</text>
				<text class="desc__line">{{ t('4. 点击领取按钮填写收货信息，我们将在 7 个工作日内发货') }}</text>
				<text class="desc__line">{{ t('5. 如发现用户通过不正当途径参与活动，公司有权终止其参与资格') }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'
	import { signList, signIn } from '@/services/utils/request.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				startDate: new Date(),
				check: false,
				debounce: true,
				awardDay: [],
				userSignDay: 0,
				signList: [{ date: '' }]
			}
		},
		computed: {
			todayStr() {
				return this.filterTime(this.startDate).fullDate
			},
			signedToday() {
				const first = this.signList && this.signList[0]
				return !!(first && first.date && first.date === this.todayStr)
			},
			selectedDates() {
				return (this.signList || [])
					.filter((item) => item && item.date)
					.map((item) => ({ date: item.date }))
			},
			claimableAwards() {
				return (this.awardDay || []).filter((item) => {
					return !item.value && String(this.userSignDay) === String(item.day)
				})
			}
		},
		onShow() {
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			filterTime(date, AddDayCount = 0, str = 'day') {
				if (!date) date = new Date()
				if (typeof date !== 'object') date = date.replace(/-/g, '/')
				const dd = new Date(date)
				switch (str) {
					case 'day':
						dd.setDate(dd.getDate() + AddDayCount)
						break
					case 'month':
						if (dd.getDate() === 31) dd.setDate(dd.getDate() + AddDayCount)
						else dd.setMonth(dd.getMonth() + AddDayCount)
						break
					case 'year':
						dd.setFullYear(dd.getFullYear() + AddDayCount)
						break
				}
				const y = dd.getFullYear()
				const m = dd.getMonth() + 1 < 10 ? '0' + (dd.getMonth() + 1) : dd.getMonth() + 1
				const d = dd.getDate() < 10 ? '0' + dd.getDate() : dd.getDate()
				return {
					fullDate: y + '-' + m + '-' + d,
					year: y,
					month: m,
					date: d,
					day: dd.getDay()
				}
			},
			clicksignin() {
				if (this.signedToday) {
					return uni.showToast({ icon: 'none', title: this.t('今日已签到') })
				}
				if (!this.debounce) return
				this.debounce = false
				uni.showLoading({ title: this.t('签到中') })
				signIn().then((res) => {
					this.debounce = true
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('签到失败') })
					}
					this.check = true
					this.getList()
					setTimeout(() => {
						this.check = false
					}, 2000)
				}).catch(() => {
					this.debounce = true
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			getList() {
				uni.showLoading({ title: this.t('加载中') })
				signList().then((res) => {
					uni.hideLoading()
					if (res.code !== 200) return
					const data = res.data || {}
					this.signList = data.signList && data.signList.length ? data.signList : [{ date: '' }]
					this.userSignDay = data.userSignDay || 0
					const awardList = data.awardList || {}
					this.awardDay = []
					for (const i in awardList) {
						this.awardDay.push({
							day: i,
							value: awardList[i]
						})
					}
				}).catch(() => {
					uni.hideLoading()
				})
			},
			goClaim(day) {
				uni.navigateTo({
					url: '/pages/mine/claimReward?day=' + day
				})
			},
			change() {}
		}
	}
</script>

<style lang="scss" scoped>
	.sign-in {
		min-height: 100vh;
		background: $paw-bg;
		padding: 16rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.calendar-wrap {
		border-radius: $paw-radius-xl;
		overflow: hidden;
		box-shadow: $paw-shadow-card;
		margin-bottom: 24rpx;

		:deep(.uni-calendar__content) {
			background: linear-gradient(180deg, $paw-brand-soft 0%, $paw-brand-tint 100%);
			border-radius: 40rpx;
		}

		:deep(.uni-calendar-item--checked),
		:deep(.uni-calendar-item--isDay) {
			border-radius: 50%;
			background-color: $paw-brand !important;
			color: #fff !important;
			opacity: 1;
		}

		:deep(.uni-calendar-item__weeks-box-text) {
			color: $paw-text;
		}

		:deep(.uni-calendar-item--disable) {
			background-color: rgba(30, 179, 255, 0.12);
		}
	}

	.item {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		display: flex;
		align-items: center;
		height: 176rpx;
		padding: 0 32rpx;
		margin-bottom: 24rpx;
		position: relative;

		&__avater {
			width: 96rpx;
			height: 96rpx;
			flex-shrink: 0;
		}

		&__info {
			flex: 1;
			padding-left: 24rpx;
			min-width: 0;
		}

		&__tit {
			display: block;
			font-size: 32rpx;
			color: $paw-text;
			font-weight: 600;
			line-height: 40rpx;
		}

		&__txt {
			display: block;
			margin-top: 6rpx;
			font-size: 26rpx;
			color: $paw-text-muted;
			line-height: 36rpx;
		}

		&__icon {
			width: 48rpx;
			height: 48rpx;
			flex-shrink: 0;
		}

		&__check {
			width: 60rpx;
			height: 52rpx;
			text-align: center;
			line-height: 52rpx;
			background-color: $paw-brand;
			border-radius: 10rpx;
			position: absolute;
			font-size: 24rpx;
			color: #fff;
			right: 40rpx;
			z-index: 9;
			animation: bubble_y 2s linear 1 forwards;
		}
	}

	@keyframes bubble_y {
		0% { transform: translateY(0); opacity: 1; }
		100% { transform: translateY(-60px); opacity: 0; }
	}

	.claim {
		height: 96rpx;
		line-height: 96rpx;
		text-align: center;
		border-radius: $paw-radius-lg;
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-btn;
		margin-bottom: 24rpx;
	}

	.desc {
		padding: 8rpx 8rpx 24rpx;

		&__title {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			margin-bottom: 12rpx;
		}

		&__line {
			display: block;
			font-size: 24rpx;
			color: $paw-text-secondary;
			line-height: 40rpx;
		}
	}
</style>

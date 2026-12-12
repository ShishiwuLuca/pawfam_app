<template>
	<view class="card" v-if="service === 'walking'">
		<text class="card__tit">{{ t('服务时间（支持多选）') }}</text>
		<view class="days">
			<view class="days__arrow" :class="{ disabled: !canPrev }" @click="shiftDays(-1)">
				<uni-icons type="left" size="18" color="#A8A8A8"></uni-icons>
			</view>
			<view class="days__viewport">
				<view class="days__track" :style="dayTrackStyle">
					<view
						class="days__item"
						:class="{ active: item.key === activeKey, picked: !!schedule[item.key] }"
						v-for="item in days"
						:key="item.key"
						:style="{ width: dayItemWidth }"
						@click="focusDay(item.key)"
					>
						<view class="days__cell">
							<text class="days__week">{{ weekLabel(item.week) }}</text>
							<text class="days__date">{{ item.md }}</text>
						</view>
					</view>
				</view>
			</view>
			<view class="days__arrow" :class="{ disabled: !canNext }" @click="shiftDays(1)">
				<uni-icons type="right" size="18" color="#A8A8A8"></uni-icons>
			</view>
		</view>
		<text class="slot-title">{{ t('请选择该天上门时间') }}</text>
		<view class="slots">
			<view
				class="slots__item"
				:class="{ active: schedule[activeKey] === item.id }"
				v-for="item in timeSlots"
				:key="item.id"
				@click="pickSlot(item.id)"
			>{{ t(item.label) }}</view>
		</view>
		<view class="visit-count">
			<text>{{ t('已选上门') }} </text>
			<text class="visit-count__num">{{ visitCount }}</text>
			<text> {{ t('次') }}</text>
		</view>
	</view>

	<view class="card" v-else-if="service === 'boarding'">
		<text class="card__tit">{{ t('时间范围') }}</text>
		<view class="range-line">
			<BoardTimePicker show-year :modelValue="rangeStart" :title="t('开始时间')" @update:modelValue="setRangeStart">
				<view class="range-line__cell">
					<text class="range-line__value" :class="{ placeholder: !rangeStart }">{{ rangeStart || t('选择时间') }}</text>
				</view>
			</BoardTimePicker>
			<text class="range-line__gap">—</text>
			<BoardTimePicker show-year :modelValue="rangeEnd" :title="t('结束时间')" @update:modelValue="setRangeEnd">
				<view class="range-line__cell">
					<text class="range-line__value" :class="{ placeholder: !rangeEnd }">{{ rangeEnd || t('选择时间') }}</text>
				</view>
			</BoardTimePicker>
		</view>
		<view class="visit-count" v-if="rangeStart && rangeEnd">
			<text>{{ t('已选') }} </text>
			<text class="visit-count__num">{{ boardHours }}</text>
			<text> {{ t('小时') }}</text>
		</view>
	</view>

	<view class="card" v-else>
		<text class="card__tit">{{ t('服务时间') }}</text>
		<BoardTimePicker future-year :modelValue="groomAt" :title="t('选择时间')" @update:modelValue="setGroomAt">
			<view class="field field--only">
				<view class="field__left">
					<text class="field__value" :class="{ placeholder: !groomAt }">{{ groomAt || t('选择时间') }}</text>
				</view>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</BoardTimePicker>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	const WEEK_KEYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
	const DAY_SPAN = 30
	const DAY_PAGE = 5

	function pad2(n) {
		return String(n).padStart(2, '0')
	}

	function formatDate(d) {
		const date = d instanceof Date ? d : new Date(d)
		return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
	}

	function buildDays() {
		const start = new Date()
		start.setHours(0, 0, 0, 0)
		const list = []
		for (let i = 0; i < DAY_SPAN; i++) {
			const date = new Date(start)
			date.setDate(start.getDate() + i)
			list.push({
				key: formatDate(date),
				week: date.getDay(),
				md: `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
			})
		}
		return list
	}

	function hoursBetween(startText, endText) {
		if (!startText || !endText || endText <= startText) return 0
		const start = new Date(String(startText).replace(/-/g, '/')).getTime()
		const end = new Date(String(endText).replace(/-/g, '/')).getTime()
		if (!start || !end || end <= start) return 0
		return Math.round((end - start) / 36e5 * 100) / 100
	}

	export default {
		name: 'ServiceTimeCard',
		mixins: [i18n],
		props: {
			service: {
				type: String,
				default: 'walking'
			},
			modelValue: {
				type: Object,
				default: () => ({})
			}
		},
		emits: ['update:modelValue'],
		data() {
			const days = buildDays()
			return {
				days,
				dayStart: 0,
				activeKey: days[0] ? days[0].key : '',
				schedule: {},
				rangeStart: '',
				rangeEnd: '',
				groomAt: '',
				timeSlots: [
					{ id: 'all', label: '全天均可' },
					{ id: 'am', label: '06:00~12:00' },
					{ id: 'pm', label: '12:00~18:00' },
					{ id: 'night', label: '18:00~24:00' }
				]
			}
		},
		computed: {
			dayItemWidth() {
				const count = this.days.length || 1
				return (100 / count) + '%'
			},
			dayTrackStyle() {
				const count = this.days.length || 1
				const shift = this.dayStart * (100 / count)
				return {
					width: (count / DAY_PAGE * 100) + '%',
					transform: 'translate3d(-' + shift + '%,0,0)'
				}
			},
			canPrev() {
				return this.dayStart > 0
			},
			canNext() {
				return this.dayStart + DAY_PAGE < this.days.length
			},
			visitCount() {
				return Object.keys(this.schedule).length
			},
			boardHours() {
				return hoursBetween(this.rangeStart, this.rangeEnd)
			}
		},
		methods: {
			publish() {
				this.$emit('update:modelValue', {
					schedule: { ...this.schedule },
					rangeStart: this.rangeStart,
					rangeEnd: this.rangeEnd,
					groomAt: this.groomAt,
					visitCount: this.visitCount,
					boardHours: this.boardHours
				})
			},
			weekLabel(week) {
				return this.t(WEEK_KEYS[week] || WEEK_KEYS[0])
			},
			shiftDays(dir) {
				const next = this.dayStart + dir * DAY_PAGE
				if (next < 0 || next >= this.days.length) return
				this.dayStart = next
			},
			focusDay(key) {
				this.activeKey = key
			},
			pickSlot(id) {
				if (!this.activeKey) return
				if (this.schedule[this.activeKey] === id) this.$delete(this.schedule, this.activeKey)
				else this.$set(this.schedule, this.activeKey, id)
				this.publish()
			},
			setRangeStart(value) {
				this.rangeStart = value
				this.publish()
			},
			setRangeEnd(value) {
				this.rangeEnd = value
				this.publish()
			},
			setGroomAt(value) {
				this.groomAt = value
				this.publish()
			}
		}
	}
</script>

<style lang="scss" scoped>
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
	.days {
		display: flex;
		align-items: center;
		gap: 10rpx;
		&__arrow {
			flex: none;
			width: 36rpx;
			height: 108rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			&.disabled {
				opacity: 0.35;
			}
		}
		&__viewport {
			flex: 1;
			min-width: 0;
			overflow: hidden;
		}
		&__track {
			display: flex;
			transition: transform 0.35s cubic-bezier(0.22, 0.61, 0.36, 1);
			will-change: transform;
		}
		&__item {
			flex: none;
			box-sizing: border-box;
			padding: 0 6rpx;
		}
		&__cell {
			height: 108rpx;
			border-radius: 16rpx;
			background: #F3F4F6;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
		}
		&__item.picked:not(.active) &__cell {
			box-shadow: inset 0 0 0 2rpx $paw-brand;
		}
		&__item.active &__cell {
			background: $paw-brand;
		}
		&__item.active &__week,
		&__item.active &__date {
			color: #fff;
		}
		&__week,
		&__date {
			font-size: 24rpx;
			font-weight: 600;
			line-height: 1.35;
			color: $paw-text;
		}
	}
	.slot-title {
		display: block;
		margin: 28rpx 0 16rpx;
		font-size: 28rpx;
		font-weight: 700;
		color: $paw-text;
	}
	.slots {
		display: flex;
		gap: 12rpx;
		&__item {
			flex: 1;
			min-width: 0;
			height: 72rpx;
			padding: 0 6rpx;
			border-radius: 14rpx;
			background: #F3F4F6;
			text-align: center;
			line-height: 72rpx;
			font-size: 20rpx;
			font-weight: 600;
			color: $paw-text;
			box-sizing: border-box;
			&.active {
				background: $paw-brand;
				color: #fff;
			}
		}
	}
	.visit-count {
		margin-top: 28rpx;
		text-align: center;
		font-size: 32rpx;
		font-weight: 700;
		color: $paw-text;
		&__num {
			color: $paw-brand;
		}
	}
	.range-line {
		display: flex;
		align-items: center;
		gap: 16rpx;
		:deep(.bt) {
			flex: 1;
			min-width: 0;
			width: auto;
		}
		&__cell {
			height: 72rpx;
			padding: 0 12rpx;
			border-radius: 16rpx;
			background: #F3F4F6;
			display: flex;
			align-items: center;
			justify-content: center;
		}
		&__gap {
			flex: none;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text-muted;
		}
		&__value {
			max-width: 100%;
			font-size: 24rpx;
			font-weight: 600;
			color: $paw-text;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			&.placeholder {
				font-weight: 400;
				color: $paw-text-muted;
			}
		}
	}
	.field {
		display: flex;
		align-items: center;
		justify-content: space-between;
		&--only {
			border-bottom: 0;
			padding: 0;
		}
		&__left {
			min-width: 0;
			flex: 1;
		}
		&__value {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			&.placeholder {
				font-weight: 400;
				color: $paw-text-muted;
			}
		}
	}
</style>

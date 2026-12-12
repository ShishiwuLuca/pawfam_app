<template>
	<view class="dp" :class="{ 'dp--hide-trigger': hideTrigger }">
		<view v-if="!hideTrigger" class="dp__trigger" @click="open">
			<slot />
		</view>
		<slot v-else />

		<uni-popup ref="popup" type="bottom" :safe-area="false" :is-mask-click="true" @change="onPopupChange">
			<view class="dp__sheet" @click.stop>
				<view class="dp__bar">
					<text class="dp__action" @click.stop="close">{{ t('取消') }}</text>
					<text class="dp__title">{{ displayTitle }}</text>
					<text class="dp__action dp__action--ok" @click.stop="confirm">{{ t('确定') }}</text>
				</view>
				<view class="dp__heads">
					<text class="dp__head">{{ t('年') }}</text>
					<text class="dp__head">{{ t('月') }}</text>
					<text class="dp__head">{{ t('日') }}</text>
				</view>
				<picker-view
					v-if="visible"
					class="dp__wheel"
					:value="indexes"
					indicator-style="height: 44px;"
					:immediate-change="true"
					@change="onChange"
				>
					<picker-view-column>
						<view v-for="item in years" :key="'y-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in months" :key="'m-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in days" :key="'d-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
				</picker-view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	function pad2(n) {
		return n < 10 ? '0' + n : String(n)
	}

	function daysInMonth(year, month) {
		return new Date(year, month, 0).getDate()
	}

	function parseYmd(value) {
		const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(value || '').trim())
		if (!match) return null
		const year = Number(match[1])
		const month = Number(match[2])
		const day = Number(match[3])
		if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null
		return { year, month, day }
	}

	function formatYmd(year, month, day) {
		return `${year}-${pad2(month)}-${pad2(day)}`
	}

	function todayParts() {
		const now = new Date()
		return {
			year: now.getFullYear(),
			month: now.getMonth() + 1,
			day: now.getDate()
		}
	}

	export default {
		name: 'DatePicker',
		mixins: [i18n],
		props: {
			modelValue: {
				type: String,
				default: ''
			},
			title: {
				type: String,
				default: ''
			},
			start: {
				type: String,
				default: '1970-01-01'
			},
			end: {
				type: String,
				default: ''
			},
			/** 只渲染弹层，由外部触发 open() */
			hideTrigger: {
				type: Boolean,
				default: false
			}
		},
		emits: ['update:modelValue', 'change'],
		data() {
			return {
				years: [],
				months: [],
				days: [],
				indexes: [0, 0, 0],
				visible: false,
				suppressOpenUntil: 0,
				itemStyle: 'height: 44px; line-height: 44px; text-align: center; font-size: 20px; color: #1A2B3A; box-sizing: border-box;'
			}
		},
		computed: {
			displayTitle() {
				return this.title || this.t('请选择生日')
			},
			startParts() {
				return parseYmd(this.start) || { year: 1970, month: 1, day: 1 }
			},
			endParts() {
				return parseYmd(this.end) || todayParts()
			}
		},
		methods: {
			clampParts(parts) {
				const start = this.startParts
				const end = this.endParts
				let year = Math.min(end.year, Math.max(start.year, parts.year))
				let monthMin = year === start.year ? start.month : 1
				let monthMax = year === end.year ? end.month : 12
				let month = Math.min(monthMax, Math.max(monthMin, parts.month))
				let dayMin = year === start.year && month === start.month ? start.day : 1
				let dayMax = daysInMonth(year, month)
				if (year === end.year && month === end.month) dayMax = Math.min(dayMax, end.day)
				let day = Math.min(dayMax, Math.max(dayMin, parts.day))
				return { year, month, day }
			},
			buildYears() {
				const list = []
				for (let y = this.startParts.year; y <= this.endParts.year; y++) list.push(String(y))
				this.years = list
			},
			buildMonths(year) {
				const start = this.startParts
				const end = this.endParts
				const min = year === start.year ? start.month : 1
				const max = year === end.year ? end.month : 12
				const list = []
				for (let m = min; m <= max; m++) list.push(pad2(m))
				this.months = list
			},
			buildDays(year, month) {
				const start = this.startParts
				const end = this.endParts
				const min = year === start.year && month === start.month ? start.day : 1
				let max = daysInMonth(year, month)
				if (year === end.year && month === end.month) max = Math.min(max, end.day)
				const list = []
				for (let d = min; d <= max; d++) list.push(pad2(d))
				this.days = list
			},
			partsToIndexes(parts) {
				const clamped = this.clampParts(parts)
				this.buildYears()
				this.buildMonths(clamped.year)
				this.buildDays(clamped.year, clamped.month)
				const yi = Math.max(0, this.years.indexOf(String(clamped.year)))
				const mi = Math.max(0, this.months.indexOf(pad2(clamped.month)))
				const di = Math.max(0, this.days.indexOf(pad2(clamped.day)))
				this.indexes = [yi, mi, di]
			},
			indexesToParts() {
				const year = Number(this.years[this.indexes[0]] || this.endParts.year)
				const month = Number(this.months[this.indexes[1]] || 1)
				const day = Number(this.days[this.indexes[2]] || 1)
				return this.clampParts({ year, month, day })
			},
			syncFromValue() {
				const parsed = parseYmd(this.modelValue) || this.endParts
				this.partsToIndexes(parsed)
			},
			armSuppress() {
				// iOS 关闭弹层后，同一次点击会穿透到下方输入框并再次 open
				this.suppressOpenUntil = Date.now() + 500
			},
			open() {
				if (Date.now() < this.suppressOpenUntil) return
				this.syncFromValue()
				this.$refs.popup && this.$refs.popup.open()
			},
			close() {
				this.armSuppress()
				this.$refs.popup && this.$refs.popup.close()
			},
			onPopupChange(e) {
				const show = !!(e && e.show)
				this.visible = show
				if (show) {
					this.syncFromValue()
					return
				}
				this.armSuppress()
			},
			onChange(e) {
				const next = (e.detail && e.detail.value) || []
				const prevYear = Number(this.years[this.indexes[0]] || 0)
				const prevMonth = Number(this.months[this.indexes[1]] || 0)
				const yearIdx = Math.min(this.years.length - 1, Math.max(0, Number(next[0]) || 0))
				const year = Number(this.years[yearIdx] || this.endParts.year)
				this.buildMonths(year)
				let monthIdx = Math.min(this.months.length - 1, Math.max(0, Number(next[1]) || 0))
				if (year !== prevYear) {
					const prefer = pad2(prevMonth || 1)
					const found = this.months.indexOf(prefer)
					monthIdx = found >= 0 ? found : Math.min(monthIdx, this.months.length - 1)
				}
				const month = Number(this.months[monthIdx] || 1)
				this.buildDays(year, month)
				let dayIdx = Math.min(this.days.length - 1, Math.max(0, Number(next[2]) || 0))
				if (year !== prevYear || month !== prevMonth) {
					const preferDay = pad2(Number(this.days[Math.min(dayIdx, this.days.length - 1)]) || 1)
					const foundDay = this.days.indexOf(preferDay)
					dayIdx = foundDay >= 0 ? foundDay : Math.min(dayIdx, this.days.length - 1)
				}
				this.indexes = [yearIdx, monthIdx, dayIdx]
			},
			confirm() {
				const parts = this.indexesToParts()
				const value = formatYmd(parts.year, parts.month, parts.day)
				this.$emit('update:modelValue', value)
				this.$emit('change', value)
				this.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.dp {
		width: 100%;

		&--hide-trigger {
			width: 0;
			height: 0;
			overflow: visible;
		}
	}

	.dp__trigger {
		width: 100%;
	}

	.dp__sheet {
		@include paw-sheet;
		padding-top: 0;
	}

	.dp__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 96rpx;
		padding: 0 $paw-space-6;
	}

	.dp__title {
		flex: 1;
		text-align: center;
		font-size: $paw-font-xl;
		font-weight: $paw-weight-semibold;
		color: $paw-text;
	}

	.dp__action {
		min-width: 120rpx;
		font-size: $paw-font-lg;
		color: $paw-text-muted;

		&--ok {
			text-align: right;
			color: $paw-brand;
			font-weight: $paw-weight-semibold;
		}
	}

	.dp__heads {
		display: flex;
		padding: 0 48rpx;
	}

	.dp__head {
		flex: 1;
		text-align: center;
		font-size: $paw-font-md;
		color: $paw-text-secondary;
	}

	.dp__wheel {
		height: 220px;
	}
</style>

<template>
	<view class="bt">
		<view class="bt__trigger" @click="open">
			<slot />
		</view>

		<uni-popup ref="popup" type="bottom" :safe-area="false" :is-mask-click="true" @change="onPopupChange">
			<view class="bt__sheet" @click.stop>
				<view class="bt__bar">
					<text class="bt__action" @click.stop="close">{{ t('取消') }}</text>
					<text class="bt__title">{{ title }}</text>
					<text class="bt__action bt__action--ok" @click.stop="confirm">{{ t('确定') }}</text>
				</view>
				<view class="bt__heads">
					<text class="bt__head" v-if="withYear">{{ t('年') }}</text>
					<text class="bt__head">{{ t('月') }}</text>
					<text class="bt__head">{{ t('日') }}</text>
					<text class="bt__head">{{ t('时') }}</text>
					<text class="bt__head">{{ t('分') }}</text>
				</view>
				<picker-view
					v-if="visible && withYear"
					class="bt__wheel"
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
					<picker-view-column>
						<view v-for="item in hours" :key="'h-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in minutes" :key="'min-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
				</picker-view>
				<picker-view
					v-else-if="visible"
					class="bt__wheel"
					:value="indexes"
					indicator-style="height: 44px;"
					:immediate-change="true"
					@change="onChange"
				>
					<picker-view-column>
						<view v-for="item in months" :key="'m-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in days" :key="'d-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in hours" :key="'h-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in minutes" :key="'min-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
				</picker-view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	function pad2(n) {
		return String(n).padStart(2, '0')
	}

	function daysInMonth(year, month) {
		return new Date(Number(year), Number(month), 0).getDate()
	}

	function inferYear(month, day) {
		const now = new Date()
		const year = now.getFullYear()
		const currentMonth = now.getMonth() + 1
		const currentDay = now.getDate()
		const monthNum = Number(month)
		if (monthNum > currentMonth) return year
		if (monthNum < currentMonth) return year + 1
		if (day != null && Number(day) < currentDay) return year + 1
		return year
	}

	function snapUp(date) {
		const next = new Date(date)
		next.setSeconds(0, 0)
		const minute = next.getMinutes()
		if (minute === 0 || minute === 30) return next
		if (minute < 30) next.setMinutes(30)
		else next.setHours(next.getHours() + 1, 0, 0, 0)
		return next
	}

	function futureBounds() {
		const min = snapUp(new Date())
		const max = new Date(min)
		max.setFullYear(max.getFullYear() + 1)
		return { min, max }
	}

	function numbered(from, to, padded) {
		const list = []
		for (let i = from; i <= to; i++) list.push(padded ? pad2(i) : String(i))
		return list
	}

	export default {
		name: 'BoardTimePicker',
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
			showYear: {
				type: Boolean,
				default: false
			},
			futureYear: {
				type: Boolean,
				default: false
			}
		},
		emits: ['update:modelValue', 'change'],
		data() {
			return {
				years: [],
				months: Array.from({ length: 12 }, (_, i) => pad2(i + 1)),
				days: [],
				hours: Array.from({ length: 24 }, (_, i) => pad2(i)),
				minutes: ['00', '30'],
				indexes: [0, 0, 0, 0],
				visible: false,
				suppressOpenUntil: 0,
				itemStyle: 'height: 44px; line-height: 44px; text-align: center; font-size: 16px; color: #1A2B3A; box-sizing: border-box;'
			}
		},
		computed: {
			withYear() {
				return this.showYear || this.futureYear
			}
		},
		methods: {
			applyFuture(parts) {
				const { min, max } = futureBounds()
				let cursor = new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute || 0, 0, 0)
				if (Number.isNaN(cursor.getTime()) || cursor < min) cursor = new Date(min)
				if (cursor > max) cursor = new Date(max)
				const year = cursor.getFullYear()
				const month = cursor.getMonth() + 1
				const day = cursor.getDate()
				const hour = cursor.getHours()
				const minute = cursor.getMinutes() >= 30 ? 30 : 0
				const same = (bound) => year === bound.getFullYear() && month === bound.getMonth() + 1 && day === bound.getDate()
				const years = numbered(min.getFullYear(), max.getFullYear(), false)
				const monthStart = year === min.getFullYear() ? min.getMonth() + 1 : 1
				const monthEnd = year === max.getFullYear() ? max.getMonth() + 1 : 12
				const months = numbered(monthStart, monthEnd, true)
				const dayStart = year === min.getFullYear() && month === min.getMonth() + 1 ? min.getDate() : 1
				const dayEnd = year === max.getFullYear() && month === max.getMonth() + 1 ? max.getDate() : daysInMonth(year, month)
				const days = numbered(dayStart, dayEnd, true)
				const hourStart = same(min) ? min.getHours() : 0
				const hourEnd = same(max) ? max.getHours() : 23
				const hours = numbered(hourStart, hourEnd, true)
				let minuteStart = 0
				let minuteEnd = 30
				if (same(min) && hour === min.getHours()) minuteStart = min.getMinutes()
				if (same(max) && hour === max.getHours()) minuteEnd = max.getMinutes()
				const minutes = ['00', '30'].filter((item) => {
					const value = Number(item)
					return value >= minuteStart && value <= minuteEnd
				})
				const safeMinutes = minutes.length ? minutes : ['00']
				const indexes = [
					Math.max(0, years.indexOf(String(year))),
					Math.max(0, months.indexOf(pad2(month))),
					Math.max(0, days.indexOf(pad2(day))),
					Math.max(0, hours.indexOf(pad2(hour))),
					Math.max(0, safeMinutes.indexOf(pad2(minute)))
				]
				this.years = years
				this.months = months
				this.days = days
				this.hours = hours
				this.minutes = safeMinutes
				this.indexes = indexes
			},
			yearChoices() {
				const year = new Date().getFullYear()
				return [String(year), String(year + 1)]
			},
			buildDays(month, day, year) {
				const resolved = year || inferYear(month, day)
				const count = daysInMonth(resolved, month)
				const list = []
				for (let d = 1; d <= count; d++) list.push(pad2(d))
				this.days = list
			},
			syncFromValue() {
				const now = new Date()
				const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(String(this.modelValue || '').trim())
				const month = match ? match[2] : pad2(now.getMonth() + 1)
				const day = match ? match[3] : pad2(now.getDate())
				const hour = match ? match[4] : pad2(now.getHours())
				const rawMinute = match ? Number(match[5]) : now.getMinutes()
				const minute = rawMinute >= 30 ? '30' : '00'
				const minuteIdx = minute === '30' ? 1 : 0
				if (this.futureYear) {
					const year = match ? Number(match[1]) : now.getFullYear()
					this.applyFuture({
						year,
						month: Number(month),
						day: Number(day),
						hour: Number(hour),
						minute: Number(minute)
					})
					return
				}
				if (this.showYear) {
					this.years = this.yearChoices()
					let year = match ? match[1] : String(now.getFullYear())
					if (!this.years.includes(year)) year = this.years[0]
					this.buildDays(month, day, year)
					this.indexes = [
						Math.max(0, this.years.indexOf(year)),
						Math.max(0, this.months.indexOf(month)),
						Math.max(0, this.days.indexOf(day)),
						Math.max(0, this.hours.indexOf(hour)),
						minuteIdx
					]
					return
				}
				this.buildDays(month, day)
				this.indexes = [
					Math.max(0, this.months.indexOf(month)),
					Math.max(0, this.days.indexOf(day)),
					Math.max(0, this.hours.indexOf(hour)),
					minuteIdx
				]
			},
			armSuppress() {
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
				if (this.futureYear) {
					const pick = (list, index) => list[Math.min(list.length - 1, Math.max(0, Number(index) || 0))]
					this.applyFuture({
						year: Number(pick(this.years, next[0])),
						month: Number(pick(this.months, next[1])),
						day: Number(pick(this.days, next[2])),
						hour: Number(pick(this.hours, next[3])),
						minute: Number(pick(this.minutes, next[4]))
					})
					return
				}
				if (this.showYear) {
					const yearIdx = Math.min(this.years.length - 1, Math.max(0, Number(next[0]) || 0))
					const year = this.years[yearIdx]
					const monthIdx = Math.min(this.months.length - 1, Math.max(0, Number(next[1]) || 0))
					const month = this.months[monthIdx]
					const prevDay = this.days[this.indexes[2]]
					const changed = year !== this.years[this.indexes[0]] || month !== this.months[this.indexes[1]]
					this.buildDays(month, prevDay, year)
					let dayIdx = Math.min(this.days.length - 1, Math.max(0, Number(next[2]) || 0))
					if (changed) {
						const found = this.days.indexOf(prevDay)
						if (found >= 0) dayIdx = found
					}
					this.indexes = [
						yearIdx,
						monthIdx,
						dayIdx,
						Math.min(this.hours.length - 1, Math.max(0, Number(next[3]) || 0)),
						Math.min(this.minutes.length - 1, Math.max(0, Number(next[4]) || 0))
					]
					return
				}
				const monthIdx = Math.min(this.months.length - 1, Math.max(0, Number(next[0]) || 0))
				const month = this.months[monthIdx]
				const prevMonth = this.months[this.indexes[0]]
				const prevDay = this.days[this.indexes[1]]
				this.buildDays(month)
				let dayIdx = Math.min(this.days.length - 1, Math.max(0, Number(next[1]) || 0))
				if (month !== prevMonth) {
					const found = this.days.indexOf(prevDay)
					if (found >= 0) dayIdx = found
				}
				const hourIdx = Math.min(this.hours.length - 1, Math.max(0, Number(next[2]) || 0))
				const minuteIdx = Math.min(this.minutes.length - 1, Math.max(0, Number(next[3]) || 0))
				this.indexes = [monthIdx, dayIdx, hourIdx, minuteIdx]
			},
			confirm() {
				if (this.futureYear) {
					const year = this.years[this.indexes[0]]
					const month = this.months[this.indexes[1]]
					const day = this.days[this.indexes[2]]
					const hour = this.hours[this.indexes[3]]
					const minute = this.minutes[this.indexes[4]]
					const value = `${year}-${month}-${day} ${hour}:${minute}`
					this.$emit('update:modelValue', value)
					this.$emit('change', value)
					this.close()
					return
				}
				const offset = this.showYear ? 1 : 0
				const year = this.showYear ? (this.years[this.indexes[0]] || this.yearChoices()[0]) : ''
				const month = this.months[this.indexes[offset]] || '01'
				const day = this.days[this.indexes[offset + 1]] || '01'
				const hour = this.hours[this.indexes[offset + 2]] || '00'
				const minute = this.minutes[this.indexes[offset + 3]] || '00'
				const resolvedYear = this.showYear ? year : inferYear(month, day)
				const value = `${resolvedYear}-${month}-${day} ${hour}:${minute}`
				this.$emit('update:modelValue', value)
				this.$emit('change', value)
				this.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.bt {
		width: 100%;
	}

	.bt__trigger {
		width: 100%;
	}

	.bt__sheet {
		@include paw-sheet;
		padding-top: 0;
	}

	.bt__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 96rpx;
		padding: 0 $paw-space-6;
	}

	.bt__title {
		flex: 1;
		text-align: center;
		font-size: $paw-font-xl;
		font-weight: $paw-weight-semibold;
		color: $paw-text;
	}

	.bt__action {
		min-width: 120rpx;
		font-size: $paw-font-lg;
		color: $paw-text-muted;

		&--ok {
			text-align: right;
			color: $paw-brand;
			font-weight: $paw-weight-semibold;
		}
	}

	.bt__heads {
		display: flex;
		padding: 0 32rpx;
	}

	.bt__head {
		flex: 1;
		text-align: center;
		font-size: $paw-font-md;
		color: $paw-text-secondary;
	}

	.bt__wheel {
		height: 220px;
	}
</style>

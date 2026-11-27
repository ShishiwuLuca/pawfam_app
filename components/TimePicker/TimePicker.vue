<template>
	<view class="tp">
		<view @click="open">
			<slot />
		</view>

		<uni-popup ref="popup" type="bottom" :safe-area="false" :is-mask-click="true" @change="onPopupChange">
			<view class="tp__sheet">
				<view class="tp__bar">
					<text class="tp__action" @click="close">{{ t('取消') }}</text>
					<text class="tp__title">{{ title }}</text>
					<text class="tp__action tp__action--ok" @click="confirm">{{ t('确定') }}</text>
				</view>
				<view class="tp__heads">
					<text class="tp__head">{{ t('时') }}</text>
					<text class="tp__head">{{ t('分') }}</text>
				</view>
				<picker-view
					v-if="visible"
					class="tp__wheel"
					:value="indexes"
					indicator-style="height: 44px;"
					:immediate-change="true"
					@change="onChange"
				>
					<picker-view-column>
						<view v-for="item in hours" :key="'h-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="item in minutes" :key="'m-' + item" :style="itemStyle">{{ item }}</view>
					</picker-view-column>
				</picker-view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
	const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

	export default {
		name: 'TimePicker',
		mixins: [i18n],
		props: {
			modelValue: {
				type: String,
				default: ''
			},
			title: {
				type: String,
				default: ''
			}
		},
		emits: ['update:modelValue', 'change'],
		data() {
			return {
				hours: HOURS,
				minutes: MINUTES,
				indexes: [9, 0],
				visible: false,
				itemStyle: 'height: 44px; line-height: 44px; text-align: center; font-size: 20px; color: #1A2B3A;'
			}
		},
		methods: {
			parse(value) {
				const match = /^(\d{1,2}):(\d{1,2})$/.exec(String(value || '').trim())
				if (!match) {
					const now = new Date()
					return [now.getHours(), now.getMinutes()]
				}
				const hour = Math.min(23, Math.max(0, Number(match[1])))
				const minute = Math.min(59, Math.max(0, Number(match[2])))
				return [hour, minute]
			},
			open() {
				this.indexes = this.parse(this.modelValue)
				this.$refs.popup && this.$refs.popup.open()
			},
			close() {
				this.$refs.popup && this.$refs.popup.close()
			},
			onPopupChange(e) {
				this.visible = !!(e && e.show)
				if (this.visible) this.indexes = this.parse(this.modelValue)
			},
			onChange(e) {
				const next = (e.detail && e.detail.value) || []
				this.indexes = [
					Math.min(23, Math.max(0, Number(next[0]) || 0)),
					Math.min(59, Math.max(0, Number(next[1]) || 0))
				]
			},
			confirm() {
				const hour = HOURS[this.indexes[0]] || '00'
				const minute = MINUTES[this.indexes[1]] || '00'
				const value = `${hour}:${minute}`
				this.$emit('update:modelValue', value)
				this.$emit('change', value)
				this.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.tp__sheet {
		@include paw-sheet;
		padding-top: 0;
	}

	.tp__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 96rpx;
		padding: 0 $paw-space-6;
	}

	.tp__title {
		flex: 1;
		text-align: center;
		font-size: $paw-font-xl;
		font-weight: $paw-weight-semibold;
		color: $paw-text;
	}

	.tp__action {
		min-width: 120rpx;
		font-size: $paw-font-lg;
		color: $paw-text-muted;

		&--ok {
			text-align: right;
			color: $paw-brand;
			font-weight: $paw-weight-semibold;
		}
	}

	.tp__heads {
		display: flex;
		padding: 0 48rpx;
	}

	.tp__head {
		flex: 1;
		text-align: center;
		font-size: $paw-font-md;
		color: $paw-text-secondary;
	}

	.tp__wheel {
		height: 220px;
	}
</style>

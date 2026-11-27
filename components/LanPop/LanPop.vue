<template>
	<uni-popup ref="lanpop" type="center">
		<view class="lan-pop">
			<text class="lan-pop__tit">{{ t('语言切换') }}</text>
			<view
				class="lan-pop__item"
				v-for="item in options"
				:key="item.value"
				@click="select(item.value)"
			>
				<uni-icons
					:type="lan === item.value ? 'checkbox-filled' : 'circle'"
					:color="lan === item.value ? '#1EB3FF' : '#C0C4CC'"
					size="22"
				></uni-icons>
				<text class="lan-pop__text">{{ t(item.label) }}</text>
			</view>
		</view>
	</uni-popup>
</template>

<script>
	import { setLanguage } from '@/locale/index.js'
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'LanPop',
		mixins: [i18n],
		emits: ['languageChanged'],
		data() {
			return {
				options: [
					{ value: 'zhCN', label: '简体中文' },
					{ value: 'enUS', label: 'English' },
					{ value: 'fr', label: 'Français' }
				]
			}
		},
		computed: {
			lan() {
				return this.localeState.lang
			}
		},
		methods: {
			open() {
				this.$refs.lanpop && this.$refs.lanpop.open()
			},
			select(val) {
				if (val === this.lan) {
					this.$refs.lanpop && this.$refs.lanpop.close()
					return
				}
				setLanguage(val)
				this.$emit('languageChanged', val)
				this.$refs.lanpop && this.$refs.lanpop.close()
				uni.showToast({ icon: 'none', title: this.t('语言已切换') })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.lan-pop {
		width: 560rpx;
		background: #fff;
		border-radius: 28rpx;
		padding: 32rpx 0 16rpx;
		overflow: hidden;

		&__tit {
			display: block;
			text-align: center;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 12rpx;
		}

		&__item {
			display: flex;
			align-items: center;
			gap: 16rpx;
			padding: 32rpx 40rpx;
			border-top: 1rpx solid rgba(0, 0, 0, 0.06);
		}

		&__text {
			font-size: 30rpx;
			color: $paw-text;
		}
	}
</style>

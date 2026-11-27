<template>
	<view class="ccp">
		<view class="ccp__trigger" @click="open">
			<text class="ccp__plus">+</text>
			<text class="ccp__zone">{{ modelValue }}</text>
			<uni-icons type="bottom" size="14" color="#1A2B3A"></uni-icons>
		</view>

		<uni-popup ref="popup" type="bottom" :is-mask-click="true" @change="onPopupChange">
			<view class="ccp__sheet">
				<view class="ccp__handle"></view>
				<view class="ccp__header">
					<text class="ccp__title">{{ t('选择国家 / 地区') }}</text>
					<view class="ccp__close" @click="close">
						<uni-icons type="closeempty" size="20" color="#1A2B3A"></uni-icons>
					</view>
				</view>
				<view class="ccp__search">
					<uni-icons type="search" size="18" color="#A8A8A8"></uni-icons>
					<input
						class="ccp__input"
						v-model="keyword"
						:placeholder="t('搜索中文 / 英文 / 区号')"
						confirm-type="search"
					/>
					<uni-icons
						v-if="keyword"
						type="clear"
						size="18"
						color="#A8A8A8"
						@click="keyword = ''"
					></uni-icons>
				</view>
				<scroll-view
					class="ccp__list"
					scroll-y
					:show-scrollbar="true"
					:style="{ height: listHeight + 'px' }"
				>
					<view class="ccp__list-inner">
						<view
							v-for="item in filteredList"
							:key="item.en + '-' + item.zone"
							class="ccp__item"
							:class="{ 'ccp__item--active': item.zone === modelValue }"
							@click="select(item)"
						>
							<view class="ccp__item-main">
								<text class="ccp__cn">{{ countryLabel(item) }}</text>
								<text v-if="localeState.lang === 'zhCN'" class="ccp__en">{{ item.en }}</text>
							</view>
							<text class="ccp__code">+{{ item.zone }}</text>
						</view>
						<view v-if="filteredList.length === 0" class="ccp__empty">{{ t('未找到匹配区号') }}</view>
					</view>
				</scroll-view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import countryDialCodes from '@/common/country-dial-codes.js'
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'CountryCodePicker',
		mixins: [i18n],
		props: {
			modelValue: {
				type: String,
				default: '86'
			}
		},
		emits: ['update:modelValue', 'change'],
		data() {
			return {
				keyword: '',
				list: countryDialCodes || [],
				listHeight: 480
			}
		},
		created() {
			try {
				const sys = uni.getSystemInfoSync()
				// 弹层约 75vh，扣除标题/搜索后给列表固定高度
				this.listHeight = Math.max(280, Math.floor((sys.windowHeight || 667) * 0.55))
			} catch (e) {
				this.listHeight = 480
			}
		},
		computed: {
			filteredList() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.list
				const raw = this.keyword.trim()
				return this.list.filter((item) => {
					return (
						(item.cn && item.cn.includes(raw)) ||
						(item.en && item.en.toLowerCase().includes(kw)) ||
						(item.zone && item.zone.includes(kw.replace(/^\+/, '')))
					)
				})
			}
		},
		methods: {
			countryLabel(item) {
				void this.localeState.lang
				if (this.localeState.lang === 'zhCN') return item.cn || item.en
				return item.en || item.cn
			},
			open() {
				this.keyword = ''
				this.$refs.popup && this.$refs.popup.open()
			},
			close() {
				this.$refs.popup && this.$refs.popup.close()
			},
			onPopupChange() {},
			select(item) {
				this.$emit('update:modelValue', item.zone)
				this.$emit('change', item)
				this.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.ccp {
		&__trigger {
			display: flex;
			align-items: center;
			min-width: 120rpx;
			height: $paw-input-height;
			padding-right: $paw-space-1;
		}

		&__plus {
			font-size: $paw-font-lg;
			font-weight: $paw-weight-semibold;
			color: $paw-text;
			margin-right: 2rpx;
		}

		&__zone {
			flex: 1;
			font-size: $paw-font-xl;
			color: $paw-text;
			margin-right: 4rpx;
		}

		&__sheet {
			@include paw-sheet;
		}

		&__handle {
			@include paw-sheet-handle;
			flex-shrink: 0;
		}

		&__header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 $paw-space-6 $paw-space-3;
			flex-shrink: 0;
		}

		&__title {
			font-size: $paw-font-2xl;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__close {
			width: 56rpx;
			height: 56rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		&__search {
			margin: 0 $paw-space-6 $paw-space-3;
			height: 72rpx;
			padding: 0 $paw-space-5;
			border-radius: $paw-radius-md;
			background: $paw-brand-tint-2;
			display: flex;
			align-items: center;
			box-sizing: border-box;
			flex-shrink: 0;
		}

		&__input {
			flex: 1;
			margin: 0 $paw-space-3;
			font-size: $paw-font-lg;
			color: $paw-text;
			height: 72rpx;
		}

		&__list {
			width: 100%;
			padding: 0 $paw-space-3;
			box-sizing: border-box;
		}

		&__list-inner {
			padding-bottom: $paw-space-5;
		}

		&__item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: $paw-space-5 $paw-space-3;
			border-radius: $paw-radius-sm;

			&--active {
				background: rgba(30, 179, 255, 0.1);

				.ccp__code {
					color: $paw-brand;
					font-weight: $paw-weight-bold;
				}
			}

			&:active {
				background: rgba(30, 179, 255, 0.08);
			}
		}

		&__item-main {
			flex: 1;
			min-width: 0;
			margin-right: $paw-space-4;
			display: flex;
			flex-direction: column;
		}

		&__cn {
			font-size: $paw-font-lg;
			color: $paw-text;
			font-weight: $paw-weight-semibold;
			line-height: 1.3;
		}

		&__en {
			margin-top: 4rpx;
			font-size: $paw-font-sm;
			color: $paw-text-muted;
			line-height: 1.3;
		}

		&__code {
			font-size: $paw-font-lg;
			color: $paw-brand;
			flex-shrink: 0;
		}

		&__empty {
			padding: 80rpx 0;
			text-align: center;
			color: $paw-text-muted;
			font-size: $paw-font-base;
		}
	}
</style>

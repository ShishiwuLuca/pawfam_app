<template>
	<view class="vp" :class="{ 'vp--embedded': embedded, 'vp--hide-trigger': hideTrigger }">
		<view v-if="!hideTrigger" class="vp__trigger" @tap.stop="open">
			<text
				class="vp__value"
				:class="{ 'vp__value--placeholder': !displayName }"
			>{{ displayName || placeholderText }}</text>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<uni-popup ref="popup" type="bottom" :is-mask-click="true">
			<view class="vp__sheet">
				<view class="vp__handle"></view>
				<view class="vp__header">
					<text class="vp__title">{{ t('选择品种') }}</text>
					<view class="vp__close" @tap="close">
						<uni-icons type="closeempty" size="20" color="#1A2B3A"></uni-icons>
					</view>
				</view>
				<view class="vp__search">
					<uni-icons type="search" size="18" color="#A8A8A8"></uni-icons>
					<input class="vp__search-input" v-model="keyword" :placeholder="t('搜索品种')" confirm-type="search" />
					<uni-icons v-if="keyword" type="clear" size="18" color="#A8A8A8" @tap="keyword=''"></uni-icons>
				</view>
				<scroll-view class="vp__list" scroll-y :style="{ height: listHeight + 'px' }">
					<view class="vp__list-inner">
						<view
							v-for="(item, index) in filteredList"
							:key="(item.variety || '') + '-' + index"
							class="vp__item"
							:class="{ 'vp__item--active': item.variety === modelValue }"
							@tap="select(item)"
						>
							<text class="vp__name">{{ varietyLabel(item) }}</text>
							<text v-if="item.variety_en && localeState.lang === 'zhCN'" class="vp__en">{{ item.variety_en }}</text>
						</view>
						<view v-if="!loading && filteredList.length === 0" class="vp__empty">{{ t('暂无匹配品种') }}</view>
						<view v-if="loading" class="vp__empty">{{ t('加载中') }}...</view>
					</view>
				</scroll-view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import { getVarietyList } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'VarietyPicker',
		mixins: [i18n],
		props: {
			modelValue: {
				type: String,
				default: ''
			},
			varietyEn: {
				type: String,
				default: ''
			},
			petType: {
				type: [Number, String],
				default: 1
			},
			placeholder: {
				type: String,
				default: ''
			},
			/** 嵌在 AppInput 内时去掉自带边框背景 */
			embedded: {
				type: Boolean,
				default: false
			},
			/** 只渲染弹层，由外部触发 open() */
			hideTrigger: {
				type: Boolean,
				default: false
			}
		},
		emits: ['update:modelValue', 'update:varietyEn', 'change'],
		data() {
			return {
				keyword: '',
				list: [],
				loading: false,
				listHeight: 420
			}
		},
		computed: {
			displayName() {
				if (!this.modelValue) return ''
				return this.localizedField(
					{ variety: this.modelValue, varietyEn: this.varietyEn, variety_en: this.varietyEn },
					'variety'
				)
			},
			placeholderText() {
				return this.placeholder || this.t('请选择品种')
			},
			filteredList() {
				const kw = (this.keyword || '').trim().toLowerCase()
				if (!kw) return this.list
				return this.list.filter((item) => {
					const name = (item.variety || '').toLowerCase()
					const en = (item.variety_en || '').toLowerCase()
					return name.includes(kw) || en.includes(kw)
				})
			}
		},
		created() {
			try {
				const sys = uni.getSystemInfoSync()
				this.listHeight = Math.max(280, Math.floor((sys.windowHeight || 667) * 0.5))
			} catch (e) {
				this.listHeight = 420
			}
		},
		methods: {
			varietyLabel(item) {
				return this.localizedField(
					{ variety: item.variety, varietyEn: item.variety_en, variety_en: item.variety_en },
					'variety'
				)
			},
			open() {
				this.keyword = ''
				this.$refs.popup && this.$refs.popup.open()
				this.loadList()
			},
			close() {
				this.$refs.popup && this.$refs.popup.close()
			},
			loadList() {
				this.loading = true
				getVarietyList({
					petType: this.petType
				}).then((res) => {
					this.loading = false
					if (res.code !== 200) {
						this.list = []
						return uni.showToast({ icon: 'none', title: res.msg || this.t('获取品种失败') })
					}
					this.list = Array.isArray(res.data) ? res.data : []
				}).catch(() => {
					this.loading = false
					this.list = []
				})
			},
			select(item) {
				this.$emit('update:modelValue', item.variety || '')
				this.$emit('update:varietyEn', item.variety_en || '')
				this.$emit('change', item)
				this.close()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.vp {
		width: 100%;

		&--hide-trigger {
			width: 0;
			height: 0;
			overflow: visible;
		}

		&--embedded {
			width: 100%;

			.vp__trigger {
				margin: 0;
				padding: 0;
				background: transparent;
				border: none;
				box-shadow: none;
				border-radius: 0;
			}
		}

		&__trigger {
			@include paw-input-field;
		}

		&__value {
			flex: 1;
			height: $paw-input-height;
			line-height: $paw-input-height;
			font-size: $paw-font-xl;
			color: $paw-text;

			&--placeholder {
				color: $paw-muted-soft;
			}
		}

		&__sheet {
			@include paw-sheet;
		}

		&__handle {
			@include paw-sheet-handle;
		}

		&__header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 $paw-space-6 $paw-space-3;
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
		}

		&__search-input {
			flex: 1;
			margin: 0 $paw-space-3;
			height: 72rpx;
			font-size: $paw-font-lg;
			color: $paw-text;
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
			padding: $paw-space-5 $paw-space-3;
			border-radius: $paw-radius-sm;

			&--active {
				background: rgba(30, 179, 255, 0.1);

				.vp__name {
					color: $paw-brand;
				}
			}

			&:active {
				background: rgba(30, 179, 255, 0.08);
			}
		}

		&__name {
			display: block;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-semibold;
			color: $paw-text;
			line-height: 1.3;
		}

		&__en {
			display: block;
			margin-top: 4rpx;
			font-size: $paw-font-sm;
			color: $paw-text-muted;
		}

		&__empty {
			padding: 80rpx 0;
			text-align: center;
			color: $paw-text-muted;
			font-size: $paw-font-base;
		}
	}
</style>

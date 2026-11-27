<template>
	<view v-if="visible" class="comment-popup-root" @touchmove.stop.prevent>
		<view class="comment-popup-mask" @click="close"></view>
		<view class="comment-popup" @click.stop>
			<text class="comment-popup__tit">{{ title }}</text>
			<textarea
				class="comment-popup__input"
				:placeholder="placeholderText"
				v-model="keyword"
				:maxlength="maxlength"
				:focus="focused"
				fixed
			></textarea>
			<view class="comment-popup__btns">
				<view class="comment-popup__btn comment-popup__btn--ghost" @click="close">{{ t('取消') }}</view>
				<view class="comment-popup__btn" :class="{ disabled: submitting }" @click="confirm">{{ t('确定') }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'CommentPopup',
		mixins: [i18n],
		props: {
			placeholder: {
				type: String,
				default: ''
			},
			maxlength: {
				type: Number,
				default: 500
			}
		},
		emits: ['confirm', 'close'],
		data() {
			return {
				visible: false,
				title: '',
				keyword: '',
				focused: false,
				submitting: false
			}
		},
		computed: {
			placeholderText() {
				return this.placeholder || this.t('说点什么…')
			}
		},
		methods: {
			/**
			 * @param {object} [opts]
			 * @param {string} [opts.title]
			 * @param {string} [opts.value]
			 */
			open(opts = {}) {
				this.title = opts.title || this.t('发表评论')
				this.keyword = opts.value || ''
				this.submitting = false
				this.focused = false
				this.visible = true
				this.$nextTick(() => {
					this.focused = true
				})
			},
			close() {
				this.focused = false
				this.keyword = ''
				this.visible = false
				this.$emit('close')
			},
			confirm() {
				if (this.submitting) return
				const content = (this.keyword || '').trim()
				if (!content) {
					uni.showToast({ icon: 'none', title: this.t('请输入评论内容') })
					return
				}
				this.$emit('confirm', content)
			},
			/** 父组件提交中时可调用，防止连点 */
			setSubmitting(val) {
				this.submitting = !!val
			}
		}
	}
</script>

<style lang="scss" scoped>
	/* 必须高于自定义 tabBar($paw-z-tabbar: 200) */
	.comment-popup-root {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: $paw-z-popup;
	}

	.comment-popup-mask {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.45);
	}

	.comment-popup {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: #fff;
		border-radius: 30rpx 30rpx 0 0;
		padding: 0 40rpx calc(32rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;

		&__tit {
			display: block;
			padding: 36rpx 0 20rpx;
			text-align: center;
			font-size: 32rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__input {
			display: block;
			width: 100%;
			height: 200rpx;
			padding: 24rpx;
			box-sizing: border-box;
			background: #f7f7f7;
			border-radius: 20rpx;
			font-size: 28rpx;
			color: $paw-text;
		}

		&__btns {
			display: flex;
			gap: 24rpx;
			padding: 32rpx 0 0;
		}

		&__btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			border-radius: $paw-radius-pill;
			@include paw-btn-primary;
			font-size: 30rpx;

			&--ghost {
				background: #fff;
				color: $paw-text;
				border: 2rpx solid rgba(0, 0, 0, 0.1);
				box-shadow: none;
			}

			&.disabled {
				opacity: 0.6;
			}
		}
	}
</style>

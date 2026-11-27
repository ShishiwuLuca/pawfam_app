<template>
	<view class="app-input" :class="{ 'app-input--disabled': disabled }">
		<text v-if="label" class="app-input__label">{{ label }}</text>
		<view
			class="app-input__field"
			:class="{
				'app-input__field--focus': focused,
				'app-input__field--readonly': readonly || !!$slots.default
			}"
			@click="onFieldClick"
		>
			<view v-if="$slots.prefix" class="app-input__prefix">
				<slot name="prefix" />
			</view>

			<view v-if="$slots.default" class="app-input__body">
				<slot />
			</view>

			<input
				v-else
				class="app-input__control"
				:value="modelValue"
				:type="type"
				:password="password"
				:placeholder="placeholder"
				:disabled="disabled"
				:readonly="readonly"
				:maxlength="maxlength"
				:confirm-type="confirmType"
				:focus="autoFocus"
				placeholder-class="app-input__placeholder"
				@input="onInput"
				@focus="onFocus"
				@blur="onBlur"
				@confirm="onConfirm"
			/>

			<view v-if="$slots.suffix || actionText" class="app-input__suffix">
				<slot name="suffix" />
				<view
					v-if="actionText"
					class="app-input__action"
					:class="{ 'app-input__action--disabled': actionDisabled }"
					@click.stop="onAction"
				>{{ actionText }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'AppInput',
		props: {
			modelValue: {
				type: [String, Number],
				default: ''
			},
			label: {
				type: String,
				default: ''
			},
			placeholder: {
				type: String,
				default: ''
			},
			type: {
				type: String,
				default: 'text'
			},
			password: {
				type: Boolean,
				default: false
			},
			disabled: {
				type: Boolean,
				default: false
			},
			readonly: {
				type: Boolean,
				default: false
			},
			maxlength: {
				type: [Number, String],
				default: 140
			},
			confirmType: {
				type: String,
				default: 'done'
			},
			autoFocus: {
				type: Boolean,
				default: false
			},
			actionText: {
				type: String,
				default: ''
			},
			actionDisabled: {
				type: Boolean,
				default: false
			}
		},
		emits: ['update:modelValue', 'input', 'focus', 'blur', 'confirm', 'action', 'click'],
		data() {
			return {
				focused: false
			}
		},
		methods: {
			onInput(e) {
				const val = e.detail?.value ?? e.target?.value ?? ''
				this.$emit('update:modelValue', val)
				this.$emit('input', val)
			},
			onFocus(e) {
				this.focused = true
				this.$emit('focus', e)
			},
			onBlur(e) {
				this.focused = false
				this.$emit('blur', e)
			},
			onConfirm(e) {
				this.$emit('confirm', e)
			},
			onAction() {
				if (this.actionDisabled) return
				this.$emit('action')
			},
			onFieldClick(e) {
				this.$emit('click', e)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.app-input {
		width: 100%;
		margin-bottom: $paw-space-3;

		&--disabled {
			opacity: 0.55;
			pointer-events: none;
		}

		&__label {
			display: block;
			@include paw-section-title;
			margin-bottom: $paw-space-3;
		}

		&__field {
			@include paw-input-field;

			&--focus {
				@include paw-input-field-focus;
			}

			&--readonly {
				cursor: pointer;
			}
		}

		&__prefix {
			display: flex;
			align-items: center;
			flex-shrink: 0;
			margin-right: $paw-space-2;
		}

		&__suffix {
			display: flex;
			align-items: center;
			flex-shrink: 0;
			margin-left: $paw-space-2;
			gap: $paw-space-1;
		}

		&__body {
			flex: 1;
			width: 0;
			min-width: 0;
			display: flex;
			align-items: center;
		}

		&__control {
			flex: 1;
			width: 0;
			height: $paw-input-height;
			font-size: $paw-font-xl;
			color: $paw-text;
			background: transparent;
		}

		&__action {
			flex-shrink: 0;
			min-width: 112rpx;
			height: $paw-action-height;
			padding: 0 $paw-space-4;
			box-sizing: border-box;
			text-align: center;
			line-height: $paw-action-height;
			font-size: $paw-font-base;
			font-weight: $paw-weight-semibold;
			color: $paw-white;
			border-radius: $paw-radius-sm;
			background: $paw-gradient-brand;

			&--disabled {
				opacity: 0.55;
			}
		}

		:deep(.app-input__display) {
			width: 100%;
			height: $paw-input-height;
			line-height: $paw-input-height;
			font-size: $paw-font-xl;
			color: $paw-text;

			&.is-placeholder {
				color: $paw-muted-soft;
			}
		}

	}
</style>

<style lang="scss">
	.app-input__placeholder {
		color: $paw-muted-soft;
	}
</style>

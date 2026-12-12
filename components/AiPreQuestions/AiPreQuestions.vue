<template>
	<view class="preQuestionsView">
		<view class="titleView">
			<text class="titleText">{{ t('你可以试着问我') }}</text>
			<view class="reloadBtn" @click="$emit('reload')">
				<uni-icons type="refreshempty" size="14" color="#1EB3FF"></uni-icons>
				<text class="reloadText">{{ t('换一换') }}</text>
			</view>
		</view>
		<view class="questionItem" v-for="(item, qIndex) in questions" :key="qIndex">
			<text class="question">{{ item }}</text>
			<view class="askBtn" @click="$emit('ask', item)">
				<text class="text">{{ t('去提问') }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'AiPreQuestions',
		mixins: [i18n],
		props: {
			questions: { type: Array, default: () => [] }
		}
	}
</script>

<style lang="scss" scoped>
	.preQuestionsView {
		width: 100%;
	}
	.titleView {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20rpx;
	}
	.titleText {
		font-size: 28rpx;
		font-weight: 600;
		color: #1a1a1a;
	}
	.reloadBtn {
		display: flex;
		align-items: center;
		gap: 6rpx;
	}
	.reloadText {
		font-size: 24rpx;
		color: #1eb3ff;
	}
	.questionItem {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		padding: 22rpx 0;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
	}
	.question {
		flex: 1;
		font-size: 26rpx;
		color: #333;
		line-height: 1.4;
	}
	.askBtn {
		flex-shrink: 0;
		padding: 10rpx 22rpx;
		border-radius: 28rpx;
		background: #e8f7ff;
	}
	.text {
		font-size: 24rpx;
		color: #1eb3ff;
		font-weight: 600;
	}
</style>

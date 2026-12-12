<template>
	<view class="aiBreedReport">
		<view class="reportInfo">
			<view class="infoView">
				<view class="info">
					<view class="title">
						<view class="underLine"></view>
						<text class="text">{{ reportInfo.title }}</text>
						<text class="text1">{{ reportInfo.title }}</text>
					</view>
					<text class="similarity">
						{{ t('相似匹配度达到了') }}
						<text class="num">{{ topPct }}%</text>
					</text>
				</view>
				<image
					class="uploadImg"
					:src="imgUrl"
					mode="aspectFill"
					@click="$emit('preview', imgUrl)"
				></image>
			</view>
			<view class="content">{{ reportInfo.content }}</view>
		</view>
		<view class="resultView">
			<view class="chartView">
				<view class="chart">
					<pieChart :size="100" :data="chartData"></pieChart>
				</view>
				<view class="resultList">
					<view class="resultItem" v-for="(result, index) in probs" :key="'p-' + index">
						<view class="color" :style="{ background: chartColor(index) }"></view>
						<text class="pct">{{ result.pct }}%</text>
						<text class="breed">{{ result.breed }}</text>
					</view>
				</view>
			</view>
			<view class="reasonsView">
				<text class="title">{{ t('分析理由') }}</text>
				<text
					class="reasonContent"
					v-for="(result, index) in probs"
					:key="'r-' + index"
				>{{ index + 1 }}.{{ result.reason }}</text>
			</view>
			<view class="tipView" v-if="tip">
				<uni-icons class="icon" type="info" color="#1EB3FF" size="12"></uni-icons>
				<text class="tip">{{ tip }}</text>
			</view>
		</view>
		<view class="adviceView" v-if="adviceList.length">
			<text class="title">{{ t('品种介绍') }}</text>
			<view class="tabsList">
				<view
					class="tabItem"
					:class="index == tabIndex ? 'active' : ''"
					v-for="(advice, index) in adviceList"
					:key="'a-' + index"
					@click="$emit('update:tabIndex', index)"
				>
					{{ advice.title }}
				</view>
			</view>
			<view class="adviceContent" v-if="currentAdvice">
				<text class="text2">{{ currentAdvice.title }}</text>
				<text class="text1">{{ desc.summary_words }}</text>
				<text class="text2">{{ desc.explaination }}</text>
				<text class="text1">{{ desc.summary_words2 }}</text>
				<text class="text2">{{ desc.explaination2 }}</text>
			</view>
		</view>
		<view class="recgView" v-if="recgList.length">
			<text class="title">{{ t('识别项') }}</text>
			<view class="recgItem" v-for="(recg, idx) in recgList" :key="'g-' + idx">
				<text class="label">{{ recg.name }}</text>
				<text class="value">{{ recg.feature }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import pieChart from '@/components/pieChart/pieChart.vue'
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'AiBreedReport',
		mixins: [i18n],
		components: { pieChart },
		props: {
			recordData: { type: Object, default: () => ({}) },
			chartData: { type: Array, default: () => [] },
			tabIndex: { type: Number, default: 0 }
		},
		computed: {
			reportInfo() {
				return (this.recordData && this.recordData.reportInfo) || {}
			},
			report() {
				return (this.recordData && this.recordData.report) || {}
			},
			imgUrl() {
				return this.report.img_url || ''
			},
			probs() {
				const r = this.report.result || {}
				return Array.isArray(r.prob) ? r.prob : []
			},
			topPct() {
				return this.probs[0] ? this.probs[0].pct : 0
			},
			tip() {
				return (this.report.result && this.report.result.tip) || ''
			},
			adviceList() {
				return Array.isArray(this.report.advice) ? this.report.advice : []
			},
			currentAdvice() {
				return this.adviceList[this.tabIndex] || this.adviceList[0] || null
			},
			desc() {
				return (this.currentAdvice && this.currentAdvice.description) || {}
			},
			recgList() {
				const recg = this.report.recg || {}
				return Array.isArray(recg.report) ? recg.report : []
			}
		},
		methods: {
			chartColor(index) {
				const row = this.chartData[index]
				return (row && row.color) || '#1EB3FF'
			}
		}
	}
</script>

<style lang="scss" scoped>
	.reportInfo {
		width: 100%;
		border-radius: 20rpx;
		background-color: #ffffff;
		padding: 30rpx 20rpx;
		box-sizing: border-box;
		margin-bottom: 20rpx;
		.infoView {
			width: 100%;
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			.info {
				width: 60%;
				display: flex;
				flex-direction: column;
				align-items: flex-start;
				.title {
					position: relative;
					.text {
						display: block;
						font-weight: 700;
						font-size: 48rpx;
						opacity: 0;
					}
					.text1 {
						display: block;
						font-weight: 700;
						font-size: 48rpx;
						z-index: 20;
						position: absolute;
						left: 0;
						top: 0;
					}
					.underLine {
						z-index: 10;
						position: absolute;
						left: 0;
						bottom: 0;
						width: 100%;
						height: 20rpx;
						border-radius: 10rpx;
						background: linear-gradient(90deg, #b8e6ff, #ffffff00);
					}
				}
				.similarity {
					margin-top: 20rpx;
					font-size: 28rpx;
					.num {
						color: #1eb3ff;
					}
				}
			}
			.uploadImg {
				flex-shrink: 0;
				width: 140rpx;
				height: 140rpx;
				border-radius: 50%;
				margin-right: 30rpx;
			}
		}
		.content {
			margin-top: 30rpx;
			width: 100%;
			border-radius: 20rpx;
			background-color: #b8e6ff66;
			padding: 20rpx;
			box-sizing: border-box;
			font-weight: 500;
			font-size: 24rpx;
		}
	}
	.resultView {
		width: 100%;
		border-radius: 20rpx;
		background-color: #ffffff;
		padding: 30rpx 20rpx;
		box-sizing: border-box;
		margin-bottom: 20rpx;
		.chartView {
			display: flex;
			align-items: center;
			.chart {
				width: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
			}
			.resultList {
				width: 50%;
				display: flex;
				flex-direction: column;
				.resultItem {
					margin: 20rpx 0;
					display: flex;
					flex-direction: row;
					align-items: center;
					& ~ .resultItem {
						.pct,
						.breed {
							opacity: 0.6;
						}
					}
					.color {
						width: 20rpx;
						height: 20rpx;
						border-radius: 50%;
						margin-right: 20rpx;
					}
					.pct {
						width: 30%;
						font-size: 28rpx;
						color: #1eb3ff;
					}
					.breed {
						font-size: 28rpx;
					}
				}
			}
		}
		.reasonsView {
			display: flex;
			flex-direction: column;
			width: 100%;
			border-radius: 20rpx;
			background-color: #b8e6ff66;
			padding: 20rpx;
			box-sizing: border-box;
			margin-top: 20rpx;
			.title {
				font-weight: 700;
				font-size: 28rpx;
			}
			.reasonContent {
				font-weight: 500;
				font-size: 24rpx;
				margin-top: 14rpx;
			}
		}
		.tipView {
			margin-top: 10rpx;
			.icon {
				display: inline-block;
				margin-top: 6rpx;
				margin-right: 10rpx;
			}
			.tip {
				display: inline;
				font-weight: 500;
				font-size: 22rpx;
			}
		}
	}
	.adviceView {
		width: 100%;
		border-radius: 20rpx;
		background-color: #ffffff;
		padding: 30rpx 20rpx;
		box-sizing: border-box;
		margin-bottom: 20rpx;
		.title {
			font-weight: 700;
			font-size: 28rpx;
		}
		.tabsList {
			width: 100%;
			margin-top: 20rpx;
			display: flex;
			flex-direction: row;
			overflow-x: scroll;
			.tabItem {
				padding: 0 20rpx;
				height: 48rpx;
				border-radius: 24rpx;
				font-weight: 500;
				font-size: 24rpx;
				line-height: 48rpx;
				white-space: nowrap;
				background-color: #f1f1f1;
				& ~ .tabItem {
					margin-left: 20rpx;
				}
			}
			.active {
				color: #1eb3ff;
				background-color: #b8e6ff66;
			}
		}
		.adviceContent {
			display: flex;
			flex-direction: column;
			width: 100%;
			border-radius: 20rpx;
			background-color: #b8e6ff66;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-top: 20rpx;
			.text1 {
				font-weight: 500;
				font-size: 24rpx;
				margin-top: 28rpx;
			}
			.text2 {
				font-weight: 500;
				font-size: 24rpx;
			}
		}
	}
	.recgView {
		width: 100%;
		border-radius: 20rpx;
		background-color: #ffffff;
		padding: 30rpx 20rpx;
		box-sizing: border-box;
		margin-bottom: 20rpx;
		.title {
			font-weight: 700;
			font-size: 28rpx;
		}
		.recgItem {
			display: flex;
			flex-direction: row;
			margin-top: 60rpx;
			& ~ .recgItem {
				margin-top: 30rpx;
			}
			.label {
				width: 35%;
				flex-shrink: 0;
				font-weight: 500;
				font-size: 24rpx;
			}
			.value {
				width: 65%;
				flex-shrink: 0;
				font-weight: 500;
				font-size: 24rpx;
			}
		}
	}
</style>

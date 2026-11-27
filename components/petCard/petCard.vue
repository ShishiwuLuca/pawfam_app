<template>
	<view class="pet-card-root">
		<view class="card">
			<view class="pet-card__body">
				<view class="pet-card__avatar-wrap">
					<view class="pet-card__avatar-ring">
						<image class="avater" :src="detail.img" mode="aspectFill"></image>
					</view>
					<view class="pet-card__sex-badge">
						<image class="pet-card__sex-badge-img"
							:src="'../../static/icon/'+(detail.sex==1?'':'w')+'man.png'" mode="aspectFit"></image>
					</view>
				</view>
				<view class="right pet-card__info">
					<view class="pet-card__title-block">
						<view class="name">
							<text>{{detail.name}}</text>
						</view>
					</view>
					<view class="pet-card__meta-row">
						<view class="grid pet-card__tags">
							<view class="type">{{ localizedVariety }}</view>
							<view class="pet-card__tag-star-wrap">
								<image class="star" :src="'../../static/star/star'+showStar(detail.birthday)+'.png'"
									mode="aspectFit"></image>
							</view>
							<view class="item year">{{getAge(detail.birthday)}}</view>
							<template v-if="detail.tag">
								<view class="item" v-for="(item2,index2) in detail.tag.split(',')" :key="index2">{{item2}}</view>
							</template>
						</view>
					</view>
				</view>
			</view>
			<!-- 有健康信息 -->
			<view class="Health" v-if="detail.healthMinWeight">
				<!-- 过瘦-->
				<view class="left">
					<template v-if="Number(detail.nowWeight)<Number(detail.healthMinWeight)">
						<view class="numHeght">{{detail.nowWeight}}kg </view>
						<image class="numHeghtImg" src="../../static/icon/nowheght.png"></image>
					</template>
				</view>
				<view class="center">
					<template
						v-if="Number(detail.nowWeight)>Number(detail.healthMinWeight) && Number(detail.nowWeight)<Number(detail.healthMaxWeight)">
						<view class="numHeght" :style="'left: '+ percentage(detail) +'%;'">{{detail.nowWeight}}kg
						</view>
						<image class="numHeghtImg" :style="'left: '+ percentage(detail) +'%;'"
							src="../../static/icon/nowheght.png"></image>
					</template>
					<template
						v-if="Number(detail.nowWeight) == Number(detail.healthMinWeight) ||  Number(detail.nowWeight) == Number(detail.healthMaxWeight)">
						<view class="numHeght" :style="'left: '+ percentage(detail) +'%;'">{{detail.nowWeight}}kg
						</view>
						<image class="numHeghtImg" :style="'left: '+ percentage(detail) +'%;'"
							src="../../static/icon/nowheght.png"></image>
					</template>
					<view class="min">{{detail.healthMinWeight}}</view>
					<view class="max">{{detail.healthMaxWeight}}</view>
				</view>
				<!-- 过胖 -->
				<view class="red">
					<template v-if="Number(detail.nowWeight)>Number(detail.healthMaxWeight)">
						<view class="numHeght">{{detail.nowWeight}}kg</view>
						<image class="numHeghtImg" src="../../static/icon/nowheght.png"></image>
					</template>
				</view>
				<view class="txt">{{ t('体重') }}</view>
			</view>
			<!-- 没有健康信息 -->
			<view class="Health" v-else>
				<view class="left"></view>
				<view class="center">
					<view class="numHeght">{{detail.nowWeight}}kg</view>
					<image class="numHeghtImg" src="../../static/icon/nowheght.png"></image>
				</view>
				<view class="red"></view>
				<view class="txt">{{ t('体重') }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	export default {
		name: "petCard",
		mixins: [i18n],
		props: {
			detail: {
				type: Object,
				default () {
					return {};
				}
			},
		},
		computed: {
			localizedVariety() {
				const d = this.detail || {}
				return this.localizedField(
					{ variety: d.variety, varietyEn: d.variety_en || d.varietyEn, variety_en: d.variety_en || d.varietyEn },
					'variety'
				)
			},
			percentage() {
				return (item) => {
					if (item.nowWeight == item.healthMinWeight) {
						return 1
					} else if (item.nowWeight == item.healthMaxWeight) {
						return 100
					} else {
						var num = (item.nowWeight - item.healthMinWeight) / (item.healthMaxWeight - item
							.healthMinWeight)
						return num * 100
					}
				}
			},
			showStar() {
				return (item) => {
					var dateList = item.split('-')
					var month = dateList[1];
					var day1 = dateList[2];
					switch (month) {
						case "03":
							if (day1 >= 21) {
								return 1
							} else {
								return 8
							};
							break;
						case "04":
							if (day1 >= 21) {
								return 3
							} else {
								return 1
							}
							break;
						case "05":
							if (day1 >= 21) {
								return 11
							} else {
								return 3
							}
							break;
						case "06":
							if (day1 >= 22) {
								return 4
							} else {
								return 11
							}
							break;
						case "07":
							if (day1 >= 23) {
								return 9
							} else {
								return 4
							}
							break;
						case "08":
							if (day1 >= 22) {
								return 2
							} else {
								return 9
							}
							break;
						case "09":
							if (day1 >= 22) {
								return 7
							} else {
								return 2
							}
							break;
						case "10":
							if (day1 >= 24) {
								return 10
							} else {
								return 7
							}
							break;
						case "11":
							if (day1 >= 23) {
								return 6
							} else {
								return 10
							}
							break;
						case "12":
							if (day1 >= 23) {
								return 5
							} else {
								return 6
							}
							break;
						case "01":
							if (day1 >= 20) {
								return 12
							} else {
								return 5
							}
							break;
						case "02":
							if (day1 >= 19) {
								return 8
							} else {
								return 12
							}
							break;
					}
				}
			}
		},
		data() {
			return {};
		},
		methods: {
			imgavater(val) {
				var list = val.split(',')
				return list[0]
			},
			getAge(beginStr) {
				var tmpBirth = {};
				tmpBirth.year = 0;
				tmpBirth.month = 0;
				tmpBirth.day = 0;

				if (beginStr == null || beginStr == '') {
					return;
				}
				var startDate = new Date(beginStr.replace(/-/g, "/"));
				var endDate = new Date();

				var startYear = startDate.getFullYear();
				var endYear = endDate.getFullYear();
				var startMonth = startDate.getMonth() + 1;
				var endMonth = endDate.getMonth() + 1;
				var startDay = startDate.getDate();
				var endDay = endDate.getDate();
				var allDays = 0;
				var allDayArr = [];
				if (startYear == endYear && startMonth == endMonth) {
					tmpBirth.day = endDay - startDay;
					return '0.01';
				}
				for (var i = startYear; i <= endYear; i++) {
					var currYear = 365
					var yearMonth = 12;
					if (((i % 4 == 0 && i % 100 != 0) || i % 400 == 0)) {
						allDays += 366;
						currYear = 366;
					}
					var currMonth = 1;
					if (i == startYear) {
						currMonth = startMonth;
					}
					if (i == endYear) {
						yearMonth = endMonth;
					}
					for (var m = currMonth; m <= yearMonth; m++) {
						var fullDays = 30;

						if (m == 1 || m == 3 || m == 8 || m == 10 || m == 12) {
							fullDays = 31
						} else if (m == 2) {
							if (((i % 4 == 0 && i % 100 != 0) || i % 400 == 0)) {
								fullDays = 29;
							} else {
								fullDays = 28;
							}
						}
						var dayObj = {
							fullDays: fullDays,
							currDays: fullDays
						};
						if (m == startMonth && i == startYear) {
							dayObj = {
								fullDays: fullDays,
								currDays: fullDays - startDay
							};
						} else
						if (m == endMonth && i == endYear) {
							dayObj = {
								fullDays: fullDays,
								currDays: endDay
							};
						}
						allDayArr.push(dayObj);
					}
				}

				if (allDayArr.length == 1) {
					tmpBirth.day = allDayArr[0].currDays;
				} else
				if (allDayArr.length == 2) {
					var d1 = allDayArr[0].currDays;
					var d2 = allDayArr[1].currDays;
					var cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays ? allDayArr[allDayArr
						.length - 1].fullDays : allDayArr[0].fullDays;
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay;
						tmpBirth.month += 1;
					} else {
						tmpBirth.day = d1 + d2;
					}
				} else {
					var d1 = allDayArr[0].currDays;
					var d2 = allDayArr[allDayArr.length - 1].currDays;
					var sumFullDay = 0;
					for (var i = 0; i < allDayArr.length; i++) {
						sumFullDay += allDayArr[i].fullDays;
					}
					var cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays ? allDayArr[allDayArr
						.length - 1].fullDays : allDayArr[0].fullDays;
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay;
						tmpBirth.month += 1;
					} else {
						tmpBirth.day = d1 + d2;
					}
					tmpBirth.month += allDayArr.length - 2;

					if (tmpBirth.month >= 12) {
						tmpBirth.year += Math.floor(tmpBirth.month / 12);
						tmpBirth.month = tmpBirth.month - (tmpBirth.year * 12);
					}
				}
				var zj_year = ' ' + this.t('岁')
				var zj_month = ' ' + this.t('月')

				if (tmpBirth.year > 0) {
					return tmpBirth.year + zj_year;
				} else {
					return tmpBirth.month + zj_month;
				}
			},
		},
	}
</script>

<style lang="scss" scoped>
	.pet-card-root {
		display: block;
	}

	.card {
		position: relative;
		overflow: visible;
		margin: 0 16rpx 20rpx;
		padding: 28rpx 24rpx;
		border-radius: 28rpx;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		// border: 2rpx solid rgba(212, 165, 98, 0.5);
		background: var(--secondary-gradient);
		box-shadow: 0 16rpx 44rpx rgba(208, 155, 65, 0.14), 0 4rpx 16rpx rgba(104, 79, 49, 0.06);

		.pet-card__body {
			display: flex;
			flex-direction: row;
			align-items: flex-start;
			width: 100%;
		}

		.num {
			position: absolute;
			top: 0;
			left: 50rpx;
			font-family: Poppins, sans-serif;
			font-size: 18rpx;
			font-weight: 400;
			color: #64748b;
			line-height: 48rpx;
		}

		.pet-card__avatar-wrap {
			position: relative;
			flex-shrink: 0;
			width: 200rpx;
			height: 200rpx;
		}

		.pet-card__avatar-ring {
			flex-shrink: 0;
			width: 200rpx;
			height: 200rpx;
			padding: 6rpx;
			box-sizing: border-box;
			border-radius: 50%;
			background: linear-gradient(145deg, #fcd88f 0%, #f0b75a 45%, #e8a84d 100%);
			box-shadow: 0 10rpx 28rpx rgba(208, 155, 65, 0.28);
			overflow: hidden;
		}

		.pet-card__sex-badge {
			position: absolute;
			top: -2rpx;
			right: -2rpx;
			width: 48rpx;
			height: 48rpx;
			border-radius: 50%;
			background: #fff;
			border: 3rpx solid rgba(255, 255, 255, 0.95);
			box-shadow: 0 6rpx 18rpx rgba(15, 23, 42, 0.15);
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: center;
			z-index: 2;
		}

		.pet-card__sex-badge-img {
			width: 28rpx;
			height: 28rpx;
		}

		.avater {
			width: 100%;
			height: 100%;
			border-radius: 50%;
			display: block;
			background-color: #fff;
		}

		.right {
			flex: 1;
			margin-left: 24rpx;
			min-width: 0;
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}

		.pet-card__info {
			min-height: 0;
		}

		.pet-card__title-block {
			padding-bottom: 0;
		}

		.pet-card__meta-row {
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			margin-top: 18rpx;
			padding-top: 18rpx;
			border-top: 1rpx solid rgba(212, 165, 98, 0.35);
			margin-right: -10rpx;
			margin-bottom: -10rpx;
		}

		.right .name {
			display: block;
			width: 100%;

			text {
				display: block;
				width: 100%;
				font-family: Poppins, sans-serif;
				font-size: 40rpx;
				font-weight: 700;
				color: #0f172a;
				letter-spacing: -0.02em;
				line-height: 1.25;
				word-break: break-all;
				text-overflow: ellipsis;
				overflow: hidden;
				display: -webkit-box;
				-webkit-line-clamp: 2;
				line-clamp: 2;
				-webkit-box-orient: vertical;
			}
		}

		.right .type {
			margin-top: 0;
			margin-right: 12rpx;
			margin-bottom: 10rpx;
			flex-shrink: 1;
			min-width: 0;
			max-width: 46%;
			color: #5c4428;
			font-family: Poppins, sans-serif;
			font-size: 22rpx;
			font-weight: 500;
			line-height: 1.35;
			padding: 8rpx 16rpx;
			border-radius: 14rpx;
			background: rgba(255, 255, 255, 0.75);
			border: 1rpx solid rgba(212, 165, 98, 0.45);
			box-sizing: border-box;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			display: block;
		}

		.right .grid.pet-card__tags {
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			flex: 1;
			min-width: 0;
			margin-top: 0;
			padding-top: 0;
			border-top: none;
			margin-right: -10rpx;
			margin-bottom: -10rpx;

			.item {
				font-family: Poppins, sans-serif;
				font-size: 20rpx;
				font-weight: 600;
				line-height: 1.35;
				letter-spacing: 0.02em;
				color: #684f31;
				background: rgba(255, 255, 255, 0.88);
				padding: 8rpx 18rpx;
				margin-right: 10rpx;
				margin-bottom: 10rpx;
				border-radius: 12rpx;
				border: 1rpx solid rgba(212, 165, 98, 0.5);
				box-shadow: 0 2rpx 8rpx rgba(208, 155, 65, 0.08);
			}

			.item.year {
				color: #fff;
				background: linear-gradient(135deg, #e8a84d 0%, #d4923f 50%, #c17d30 100%);
				border-color: rgba(255, 255, 255, 0.35);
				box-shadow: 0 4rpx 12rpx rgba(193, 125, 48, 0.28);
			}

			.pet-card__tag-star-wrap {
				display: flex;
				flex-direction: row;
				align-items: center;
				justify-content: center;
				flex-shrink: 0;
				width: 48rpx;
				height: 48rpx;
				margin-right: 10rpx;
				margin-bottom: 10rpx;
				border-radius: 12rpx;
				background: rgba(255, 255, 255, 0.92);
				border: 1rpx solid rgba(212, 165, 98, 0.45);
				box-shadow: 0 2rpx 8rpx rgba(208, 155, 65, 0.08);
				box-sizing: border-box;
			}

			.pet-card__tag-star-wrap .star {
				width: 30rpx;
				height: 30rpx;
			}
		}

		.Health {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: 100%;
			box-sizing: border-box;
			margin-top: 28rpx;
			padding: 20rpx 18rpx 16rpx;
			min-height: 88rpx;
			border-radius: 20rpx;
			background: rgba(255, 255, 255, 0.78);
			border: 1rpx solid rgba(212, 165, 98, 0.4);

			.left {
				width: 56rpx;
				height: 10rpx;
				border-radius: 999rpx;
				background: linear-gradient(90deg, #fbbf24, #f97316);
				position: relative;
			}

			.numHeght {
				width: 200rpx;
				text-align: center;
				position: absolute;
				top: -54rpx;
				font-family: Poppins, sans-serif;
				font-size: 24rpx;
				font-weight: 700;
				color: #a86b1a;
				left: 50%;
				margin-left: -100rpx;
			}

			.numHeghtImg {
				width: 18rpx;
				height: 18rpx;
				position: absolute;
				top: -18rpx;
				left: 50%;
				margin-left: -9rpx;
			}

			.center {
				flex: 1;
				height: 10rpx;
				border-radius: 999rpx;
				background: linear-gradient(90deg, rgba(252, 216, 143, 0.95), rgba(232, 168, 77, 0.85));
				position: relative;
				margin: 0 10rpx;

				.min {
					position: absolute;
					left: 0;
					top: 14rpx;
					color: #94a3b8;
					font-family: Poppins, sans-serif;
					font-size: 22rpx;
					font-weight: 400;
					line-height: 1;
				}

				.max {
					position: absolute;
					right: 0;
					top: 14rpx;
					color: #94a3b8;
					font-family: Poppins, sans-serif;
					font-size: 22rpx;
					font-weight: 400;
					line-height: 1;
				}
			}

			.red {
				position: relative;
				width: 56rpx;
				height: 10rpx;
				border-radius: 999rpx;
				background: linear-gradient(90deg, #fb7185, #e11d48);
			}

			.txt {
				font-family: Poppins, sans-serif;
				font-size: 24rpx;
				font-weight: 600;
				margin-left: 16rpx;
				color: #5c4428;
				flex-shrink: 0;
				max-width: 120rpx;
			}
		}
	}
</style>
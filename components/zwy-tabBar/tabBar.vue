<template>
	<view class="tabBar-wrap">
		<view class="tabBar">
			<view
				class="tabbar_item"
				:class="{ 'tabbar_item--active': currentPage === 'index' }"
				@click="changetab('index')"
			>
				<image v-if="currentPage=='index'" src="../../static/tab/index-act.png"></image>
				<image v-else src="../../static/tab/index.png"></image>
				<view class="test">{{ t('首页') }}</view>
			</view>
			<view
				class="tabbar_item"
				:class="{ 'tabbar_item--active': currentPage === 'activity' }"
				@click="changetab('activity')"
			>
				<image v-if="currentPage=='activity'" src="../../static/tab/activity-act.png"></image>
				<image v-else src="../../static/tab/activity.png"></image>
				<view class="test">{{ t('活动') }}</view>
			</view>
			<!-- 社区 Tab 暂隐藏
			<view
				class="tabbar_item"
				:class="{ 'tabbar_item--active': currentPage === 'community' }"
				@click="changetab('community')"
			>
				<image v-if="currentPage=='community'" src="../../static/tab/Community-act.png"></image>
				<image v-else src="../../static/tab/Community.png"></image>
				<view class="test">{{ t('社区') }}</view>
				<view class="num" v-if="num>0">{{num}}</view>
			</view>
			-->
			<view
				class="tabbar_item"
				:class="{ 'tabbar_item--active': currentPage === 'mine' }"
				@click="changetab('mine')"
			>
				<image v-if="currentPage=='mine'" src="../../static/tab/mine-act.png"></image>
				<image v-else src="../../static/tab/mine.png"></image>
				<view class="test">{{ t('我的') }}</view>
				<view class="num" v-if="badgeNum > 0">{{ badgeNum > 99 ? '99+' : badgeNum }}</view>
			</view>
		</view>
	</view>
	<AppLoading />
</template>

<script>
	import AppLoading from '@/components/AppLoading/AppLoading.vue'
	import i18n from '@/locale/mixin.js'
	import { orderList, userSitterOrderList, sitterOrderList, sitterHallList } from '@/services/utils/request.js'

	const BADGE_KEY = 'pawfamTabBadge'
	let memoryBadge = null
	let badgeRequest = null

	function readBadge() {
		if (memoryBadge != null) return memoryBadge
		const stored = Number(uni.getStorageSync(BADGE_KEY) || 0)
		memoryBadge = Number.isFinite(stored) && stored > 0 ? stored : 0
		return memoryBadge
	}

	function writeBadge(count) {
		memoryBadge = count
		uni.setStorageSync(BADGE_KEY, count)
		return count
	}

	function clearBadge() {
		memoryBadge = 0
		uni.removeStorageSync(BADGE_KEY)
	}

	function fetchBadge() {
		if (badgeRequest) return badgeRequest
		const countOf = (request, status) => request({ page: 1, size: 1, status }).then((res) => {
			return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
		}).catch(() => 0)
		const mall = orderList({ status: 0 }).then((res) => {
			const list = res && res.code === 200 && Array.isArray(res.data) ? res.data : []
			return list.length
		}).catch(() => 0)
		const hall = sitterHallList({ page: 1, size: 1 }).then((res) => {
			return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
		}).catch(() => 0)
		badgeRequest = Promise.all([
			mall,
			countOf(userSitterOrderList, 1),
			countOf(userSitterOrderList, 7),
			countOf(userSitterOrderList, 8),
			countOf(userSitterOrderList, 6),
			countOf(sitterOrderList, 7),
			countOf(sitterOrderList, 2),
			hall
		]).then(([order, unpaid, waiting, declined, confirm, incoming, paid, hallCount]) => {
			return writeBadge(order + unpaid + waiting + declined + confirm + incoming + paid + hallCount)
		}).finally(() => {
			badgeRequest = null
		})
		return badgeRequest
	}

	export default {
		components: { AppLoading },
		mixins: [i18n],
		props: {
			currentPage: {
				type: String,
				default: 'index'
			}
		},
		data() {
			return {
				badgeNum: readBadge(),
				badgeAlive: true
			}
		},
		mounted() {
			this.loadBadge()
		},
		onShow() {
			this.loadBadge()
		},
		beforeUnmount() {
			this.badgeAlive = false
		},
		methods: {
			loadBadge() {
				if (!uni.getStorageSync('PawFamToken')) {
					clearBadge()
					this.badgeNum = 0
					return
				}
				this.badgeNum = readBadge()
				fetchBadge().then((count) => {
					if (!this.badgeAlive) return
					this.badgeNum = count
				})
			},
			changetab(val) {
				if (this.currentPage == val) {
					return
				}
				if (this._tabLock) return
				this._tabLock = true
				const url = '/pages/' + val + '/' + val
				uni.reLaunch({
					url,
					complete: () => {
						setTimeout(() => {
							this._tabLock = false
						}, 600)
					},
					fail: (err) => {
						console.warn('[tabBar] reLaunch fail', url, err)
						uni.showToast({
							icon: 'none',
							title: this.t('页面打开失败')
						})
					}
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.tabBar-wrap {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: $paw-z-tabbar;
		pointer-events: none;
		padding: 0 $page-padding-x;
		padding-bottom: calc(24rpx + constant(safe-area-inset-bottom));
		padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.tabBar {
		pointer-events: auto;
		display: flex;
		justify-content: space-around;
		align-items: center;
		height: 112rpx;
		padding: 0 8rpx;
		border-radius: $paw-radius-pill;
		@include paw-glass(rgba(255, 255, 255, 0.62), 28px);
		border: 1rpx solid rgba(255, 255, 255, 0.55);
		box-shadow:
			0 12rpx 40rpx rgba(26, 43, 58, 0.12),
			0 2rpx 8rpx rgba(30, 179, 255, 0.08),
			inset 0 1rpx 0 rgba(255, 255, 255, 0.7);

		.tabbar_item {
			position: relative;
			flex: 1;
			height: 88rpx;
			margin: 0 2rpx;
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			border-radius: $paw-radius-pill;
			transition: background 0.2s ease;

			&--active {
				background: rgba(30, 179, 255, 0.14);

				.test {
					color: $paw-brand;
					font-weight: $paw-weight-semibold;
				}
			}

			&:active {
				opacity: 0.88;
			}

			.num {
				position: absolute;
				top: 4rpx;
				right: 14%;
				min-width: 32rpx;
				height: 32rpx;
				padding: 0 8rpx;
				color: $paw-white;
				font-size: $paw-font-xs;
				font-weight: $paw-weight-semibold;
				background-color: #FF4D4F;
				border-radius: $paw-radius-pill;
				line-height: 32rpx;
				text-align: center;
				box-sizing: border-box;
			}

			image {
				width: 40rpx;
				height: 40rpx;
			}

			.test {
				margin-top: 4rpx;
				font-size: $paw-font-sm;
				font-weight: $paw-weight-regular;
				color: $paw-muted;
				line-height: 1.2;
			}
		}
	}
</style>

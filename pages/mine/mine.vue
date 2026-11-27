<template>
	<view class="mine">
		<view class="top">
			<text class="top__title">{{ t('我的') }}</text>
			<view class="top__setup" @click="goSetup">
				<image src="/static/icon/settings.svg" mode="aspectFit"></image>
			</view>
		</view>

		<view class="user" @click="onUserClick">
			<image class="user__avatar" :src="avatarSrc" mode="aspectFill"></image>
			<view class="user__meta">
				<text class="user__name">{{ displayName }}</text>
				<text class="user__hint">{{ loggedIn ? t('查看个人资料') : t('点击登录账号') }}</text>
			</view>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<view class="stats">
			<view class="stats__item" @click="goLikeList">
				<text class="stats__num">{{ user.likeArticleCount || 0 }}</text>
				<text class="stats__label">{{ t('赞过') }}</text>
			</view>
			<view class="stats__item" @click="goFollowList">
				<text class="stats__num">{{ user.attentionCount || 0 }}</text>
				<text class="stats__label">{{ t('关注') }}</text>
			</view>
			<view class="stats__item" @click="goFansList">
				<text class="stats__num">{{ user.fansCount || 0 }}</text>
				<text class="stats__label">{{ t('粉丝') }}</text>
			</view>
		</view>

		<view class="grid">
			<view class="grid__item" v-for="item in gridItems" :key="item.key" @click="onGridClick(item)">
				<view class="grid__icon-wrap">
					<image class="grid__icon" :src="item.icon" mode="aspectFit"></image>
					<view class="grid__badge" v-if="item.badge">{{ item.badge > 99 ? '99+' : item.badge }}</view>
				</view>
				<text class="grid__text">{{ t(item.label) }}</text>
			</view>
		</view>

		<view class="report" @click="goRecord">
			<image class="report__icon" src="/static/Ai/icon_record.png" mode="widthFix"></image>
			<view class="report__text">
				<text class="report__title">{{ t('报告记录') }}</text>
				<text class="report__desc">{{ t('查看 AI 分析与问诊记录') }}</text>
			</view>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<view class="report" v-if="loggedIn && serve && serve.uid" @click="goMyService">
			<image class="report__icon" src="/static/icon/service.png" mode="widthFix"></image>
			<view class="report__text">
				<text class="report__title">{{ t('我的服务') }}</text>
				<text class="report__desc">{{ t('查看服务资料与预约') }}</text>
			</view>
			<text class="report__count" v-if="pendingServiceCount">{{ pendingServiceCount > 99 ? '99+' : pendingServiceCount }}</text>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<view class="menu">
			<view class="menu__item" @click="goMyPosts">
				<text class="menu__label">{{ t('我的动态') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="menu__item" @click="goShare">
				<text class="menu__label">{{ t('分享') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="menu__item" @click="goSignIn">
				<text class="menu__label">{{ t('签到') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="menu__item" @click="openLan">
				<text class="menu__label">{{ t('语言切换') }}</text>
				<text class="menu__value">{{ languageLabel }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
			<view class="menu__item" @click="goAbout">
				<text class="menu__label">{{ t('关于我们') }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<LanPop ref="lanpop" @languageChanged="onLanguageChanged" />

		<tabBar currentPage="mine"></tabBar>
	</view>
</template>

<script>
	import { getCachedUser, fetchUser, clearSessionCache } from '@/stores/session.js'
	import tabBar from '@/components/zwy-tabBar/tabBar.vue'
	import LanPop from '@/components/LanPop/LanPop.vue'
	import { getLanguageLabel } from '@/locale/index.js'
	import i18n from '@/locale/mixin.js'
	import { sitterInfo, orderList, userSitterOrderList, sitterOrderList } from '@/services/utils/request.js'

	export default {
		components: { tabBar, LanPop },
		mixins: [i18n],
		data() {
			return {
				user: getCachedUser(),
				loggedIn: false,
				serve: null,
				unpaidCount: {
					order: 0,
					task: 0
				},
				pendingServiceCount: 0,
				gridList: [
					{ key: 'order', label: '商城订单', icon: '/static/icon/order.svg', path: '/pages/mall/orderList' },
					{ key: 'task', label: '任务委托', icon: '/static/icon/task.svg', path: '/pages/mine/taskOrder' },
					{ key: 'wallet', label: '我的钱包', icon: '/static/icon/wallet.svg', path: '/pages/mine/wallet' }
				]
			}
		},
		computed: {
			language() {
				return this.localeState.lang
			},
			avatarSrc() {
				return this.user.img || '/static/logo.png'
			},
			displayName() {
				if (!this.loggedIn) return this.t('未登录')
				return this.user.name || this.t('PawFam 用户')
			},
			languageLabel() {
				void this.localeState.lang
				return getLanguageLabel(this.language)
			},
			gridItems() {
				return this.gridList.map((item) => ({
					...item,
					badge: this.unpaidCount[item.key] || 0
				}))
			}
		},
		onShow() {
			this.refreshLoginState()
			if (this.loggedIn) {
				const cached = getCachedUser()
				if (cached && (cached.name || cached.img || cached.uid)) {
					this.user = cached
				}
				this.getUserInfo()
				this.loadSitter()
				this.loadUnpaidBadges()
				this.loadPendingService()
			} else {
				clearSessionCache()
				this.user = {}
				this.serve = null
				this.unpaidCount = { order: 0, task: 0 }
				this.pendingServiceCount = 0
			}
		},
		onPullDownRefresh() {
			if (this.loggedIn) {
				Promise.all([
					this.getUserInfo({ force: true }),
					this.loadUnpaidBadges(),
					this.loadPendingService()
				]).finally(() => {
					uni.stopPullDownRefresh()
				})
			} else {
				uni.stopPullDownRefresh()
			}
		},
		methods: {
			refreshLoginState() {
				this.loggedIn = !!uni.getStorageSync('PawFamToken')
			},
			getUserInfo(options = {}) {
				return fetchUser(options).then((user) => {
					this.user = user || {}
				}).catch(() => {})
			},
			ensureLogin() {
				if (this.loggedIn) return true
				uni.navigateTo({ url: '/pages/login/login' })
				return false
			},
			onUserClick() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/userInfo' })
			},
			goLikeList() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/likeList' })
			},
			goFollowList() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/followList' })
			},
			goFansList() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/fansList' })
			},
			onGridClick(item) {
				if (!this.ensureLogin()) return
				if (item.path) {
					uni.navigateTo({ url: item.path })
					return
				}
				this.soon()
			},
			goRecord() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/ai/record' })
			},
			loadUnpaidBadges() {
				const mall = orderList({ status: 0 }).then((res) => {
					const list = res && res.code === 200 && Array.isArray(res.data) ? res.data : []
					this.$set(this.unpaidCount, 'order', list.length)
				}).catch(() => {})
				const taskCount = (status) => userSitterOrderList({ page: 1, size: 1, status }).then((res) => {
					return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
				}).catch(() => 0)
				const task = Promise.all([taskCount(1), taskCount(6)]).then(([unpaid, confirm]) => {
					this.$set(this.unpaidCount, 'task', unpaid + confirm)
				})
				return Promise.all([mall, task])
			},
			loadPendingService() {
				const countOf = (status) => sitterOrderList({ page: 1, size: 1, status }).then((res) => {
					return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
				}).catch(() => 0)
				return Promise.all([countOf(0), countOf(2)]).then(([waiting, paid]) => {
					this.pendingServiceCount = waiting + paid
				})
			},
			loadSitter() {
				sitterInfo().then((res) => {
					if (res && res.code === 200 && res.data && res.data.uid) {
						this.serve = res.data
					} else {
						this.serve = null
					}
				}).catch(() => {
					this.serve = null
				})
			},
			goMyService() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/MyfuDetail' })
			},
			goMyPosts() {
				if (!this.ensureLogin()) return
				const uid = this.user.uid || uni.getStorageSync('PawFamUID')
				if (!uid) {
					return uni.showToast({ icon: 'none', title: this.t('用户信息异常') })
				}
				uni.navigateTo({ url: '/pages/user/userHome?id=' + uid })
			},
			goSetup() {
				uni.navigateTo({ url: '/pages/mine/settings' })
			},
			openLan() {
				this.$refs.lanpop && this.$refs.lanpop.open()
			},
			onLanguageChanged() {
				// localeState 已更新，页面文案自动刷新
			},
			goAbout() {
				uni.navigateTo({ url: '/pages/mine/aboutUs' })
			},
			goShare() {
				if (!this.ensureLogin()) return
				const refCode = this.user.refCode || ''
				uni.navigateTo({
					url: '/pages/mine/share?refCode=' + encodeURIComponent(refCode)
				})
			},
			goSignIn() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/signIn' })
			},
			onMenuSoon() {
				if (!this.ensureLogin()) return
				this.soon()
			},
			soon() {
				uni.showToast({ icon: 'none', title: this.t('即将开放') })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.mine {
		min-height: 100vh;
		box-sizing: border-box;
		background-color: $paw-bg;
		background-image: linear-gradient(180deg, #7AD0FF 0%, #E8F7FF 42%, $paw-bg 100%);
		background-repeat: no-repeat;
		background-size: 100% 100vh;
		@include paw-page-tabbar-pad;
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 $page-padding-x 28rpx;
		padding-top: calc(var(--status-bar-height) + 16rpx);

		&__title {
			font-size: $paw-font-5xl;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__setup {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			background: $paw-white;
			box-shadow: $paw-shadow-card;
			display: flex;
			align-items: center;
			justify-content: center;

			image {
				width: 36rpx;
				height: 36rpx;
			}
		}
	}

	.user {
		display: flex;
		align-items: center;
		margin: 0 $page-padding-x;
		padding: 24rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__avatar {
			width: 112rpx;
			height: 112rpx;
			border-radius: 50%;
			background: $paw-brand-tint;
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
			margin: 0 20rpx;
		}

		&__name {
			display: block;
			font-size: $paw-font-xl;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__hint {
			display: block;
			margin-top: 8rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
		}
	}

	.stats {
		display: flex;
		margin: 24rpx $page-padding-x 0;
		padding: 20rpx 8rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__item {
			flex: 1;
			text-align: center;
		}

		&__num {
			display: block;
			font-size: $paw-font-xl;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__label {
			display: block;
			margin-top: 6rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
		}
	}

	.grid {
		display: flex;
		margin: 24rpx $page-padding-x 0;
		padding: 28rpx 12rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;
		}

		&__icon-wrap {
			position: relative;
			width: 88rpx;
			height: 88rpx;
			border-radius: 28rpx;
			background: $paw-brand-tint;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		&__badge {
			position: absolute;
			top: -8rpx;
			right: -10rpx;
			min-width: 32rpx;
			height: 32rpx;
			padding: 0 8rpx;
			box-sizing: border-box;
			border-radius: 999rpx;
			border: 2rpx solid #fff;
			background: $paw-danger;
			color: #fff;
			font-size: 20rpx;
			line-height: 28rpx;
			text-align: center;
			font-weight: $paw-weight-bold;
		}

		&__icon {
			width: 44rpx;
			height: 44rpx;
		}

		&__text {
			margin-top: 12rpx;
			font-size: $paw-font-sm;
			color: $paw-text;
			font-weight: $paw-weight-medium;
		}
	}

	.report {
		display: flex;
		align-items: center;
		margin: 24rpx $page-padding-x 0;
		padding: 28rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__icon {
			width: 72rpx;
			flex-shrink: 0;
		}

		&__count {
			min-width: 32rpx;
			height: 32rpx;
			margin-right: 8rpx;
			padding: 0 8rpx;
			box-sizing: border-box;
			border-radius: 999rpx;
			background: $paw-danger;
			color: #fff;
			font-size: 20rpx;
			line-height: 32rpx;
			text-align: center;
			font-weight: $paw-weight-bold;
		}

		&__text {
			flex: 1;
			min-width: 0;
			margin: 0 20rpx;
		}

		&__title {
			display: block;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__desc {
			display: block;
			margin-top: 8rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
		}
	}

	.menu {
		margin: 24rpx $page-padding-x 0;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		overflow: hidden;

		&__item {
			display: flex;
			align-items: center;
			padding: 32rpx 28rpx;
			border-bottom: 1rpx solid rgba(30, 179, 255, 0.08);

			&:last-child {
				border-bottom: none;
			}
		}

		&__label {
			flex: 1;
			font-size: $paw-font-lg;
			color: $paw-text;
			font-weight: $paw-weight-medium;
		}

		&__value {
			margin-right: 8rpx;
			font-size: $paw-font-md;
			color: $paw-text-secondary;
		}
	}
</style>

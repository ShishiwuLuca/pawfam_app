<template>
	<view class="page">
		<GlassNavbar ref="navbar" :title="t('我的服务')" />

		<view class="tabs">
			<view class="tabs__item" :class="{ active: tab === 0 }" @click="tab = 0">{{ t('我的服务') }}</view>
			<view class="tabs__item" :class="{ active: tab === 1 }" @click="tab = 1">
				<text>{{ t('我的预约') }}</text>
				<view class="tabs__dot" v-if="hasPending"></view>
			</view>
		</view>

		<view v-if="tab === 0" class="card" v-show="detail && detail.uid">
			<view class="card__top">
				<text class="card__title">{{ detail.title || t('我的服务') }}</text>
				<text class="card__price">£{{ priceText }}</text>
			</view>
			<view class="tags" v-if="tags.length">
				<text class="tags__item" v-for="(item, index) in tags" :key="index">{{ item }}</text>
			</view>
			<view class="card__edit" @click="goEdit">{{ t('编辑') }}</view>
		</view>

		<view v-else>
			<view class="order" v-for="(item, index) in list" :key="item.id || index">
				<view class="order__main" @click="goOrder(item.id)">
					<image class="order__img" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
					<view class="order__body">
						<text class="order__name">{{ item.name || '-' }}</text>
						<text class="order__desc" v-if="item.desc">{{ item.desc }}</text>
						<text class="order__desc" v-if="item.address">{{ item.address }}</text>
						<text class="order__time" v-if="item.serviceDate">{{ item.serviceDate }}</text>
					</view>
					<view class="order__status">
						<view class="order__dot" v-if="item.status == 0 || item.status == 2 || item.status == 6"></view>
						<text>{{ statusText(item.status) }}</text>
					</view>
				</view>
				<view class="order__actions" v-if="item.status == 0">
					<view class="order__btn order__btn--ghost" @click="decline(item.id)">{{ t('拒绝') }}</view>
					<view class="order__btn" @click="accept(item.id)">{{ t('接受委托') }}</view>
				</view>
				<view class="order__actions" v-if="item.status == 2">
					<view class="order__btn" @click="completeService(item.id)">{{ t('已完成服务') }}</view>
				</view>
			</view>
			<template v-if="list.length">
				<view
					v-if="!noMore"
					class="list-more"
					:class="{ disabled: loading }"
					@click="loadMore"
				>{{ loading ? t('加载中') : t('加载更多') }}</view>
				<view v-else class="list-end">{{ t('没有更多了') }}</view>
			</template>
			<view class="empty" v-else-if="!loading">{{ t('暂无动态') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'
	import {
		sitterInfo,
		sitterOrderList,
		cancelSitterOrder,
		sitterAffirmOrder,
		completeSitterService
	} from '@/services/utils/request.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				tab: 0,
				detail: {},
				list: [],
				page: 1,
				pageSize: 20,
				loading: false,
				noMore: false,
				hasPending: false
			}
		},
		computed: {
			priceText() {
				const d = this.detail || {}
				const pick = (camel, snake) => {
					const v = d[camel] != null && d[camel] !== '' ? d[camel] : d[snake]
					if (v == null || v === '' || v === '0.00' || v === 0) return ''
					return String(v)
				}
				return pick('boardPrice', 'board_price') || pick('walkPrice', 'walk_price') || pick('washPrice', 'wash_price') || '0.00'
			},
			tags() {
				const raw = this.detail && this.detail.tag
				if (!raw) return []
				if (Array.isArray(raw)) return raw.filter(Boolean)
				return String(raw).split(',').map((s) => s.trim()).filter(Boolean)
			}
		},
		onShow() {
			this.loadDetail()
			this.loadOrders(true)
			this.loadPendingDot()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			loadDetail() {
				sitterInfo().then((res) => {
					this.detail = (res && res.data) || {}
				}).catch(() => {})
			},
			loadPendingDot() {
				const countOf = (status) => sitterOrderList({ page: 1, size: 1, status }).then((res) => {
					return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
				}).catch(() => 0)
				return Promise.all([countOf(0), countOf(2)]).then(([waiting, paid]) => {
					this.hasPending = waiting + paid > 0
				})
			},
			loadOrders(reset) {
				if (reset) {
					this.page = 1
					this.noMore = false
				} else if (this.loading || this.noMore) {
					return Promise.resolve()
				}
				if (this.loading && reset) {
					this._orderReq = (this._orderReq || 0) + 1
				}
				const page = this.page
				const req = (this._orderReq = (this._orderReq || 0) + 1)
				this.loading = true
				return sitterOrderList({
					page,
					size: this.pageSize,
					status: ''
				}).then((res) => {
					if (req !== this._orderReq) return
					const rows = (res && res.data && res.data.list) || []
					const count = res && res.data ? Number(res.data.count) || 0 : 0
					this.list = page === 1 ? rows : this.list.concat(rows)
					if (!rows.length || this.list.length >= count) {
						this.noMore = true
					} else {
						this.page = page + 1
					}
				}).catch(() => {}).finally(() => {
					if (req === this._orderReq) this.loading = false
				})
			},
			loadMore() {
				this.loadOrders(false)
			},
			statusText(status) {
				const map = {
					0: '等待中',
					1: '待支付',
					2: '已支付',
					3: '已取消',
					4: '已完成',
					5: '已评价',
					6: '待确认'
				}
				return this.t(map[status] || '等待中')
			},
			goEdit() {
				uni.navigateTo({ url: '/pages/doctor/addfoster?type=edit' })
			},
			goOrder(id) {
				if (!id) return
				uni.navigateTo({
					url: '/pages/mine/fuOrderDetail?id=' + id + '&type=nanny'
				})
			},
			accept(id) {
				sitterAffirmOrder({ id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已完成') })
					this.loadOrders(true)
					this.loadPendingDot()
				})
			},
			decline(id) {
				cancelSitterOrder({ id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已取消') })
					this.loadOrders(true)
					this.loadPendingDot()
				})
			},
			completeService(id) {
				if (!id) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？完成后将通知客户确认，满7天未确认将自动放款'),
					confirmText: this.t('确定'),
					cancelText: this.t('取消'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						completeSitterService({ id }).then((res) => {
							uni.hideLoading()
							if (!res || res.code !== 200) {
								const msg = (res && res.msg) || '操作失败'
								return uni.showToast({ icon: 'none', title: this.t(msg) })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.loadOrders(true)
							this.loadPendingDot()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		min-height: 100vh;
		background: $paw-bg;
		padding: 0 $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.tabs {
		display: flex;
		margin-bottom: 24rpx;
		padding: 8rpx;
		background: $paw-white;
		border-radius: $paw-radius-pill;
		box-shadow: $paw-shadow-card;

		&__item {
			flex: 1;
			height: 72rpx;
			border-radius: $paw-radius-pill;
			font-size: $paw-font-md;
			color: $paw-text-secondary;
			display: flex;
			align-items: center;
			justify-content: center;

			&.active {
				background: $paw-brand;
				color: #fff;
				font-weight: $paw-weight-bold;
			}
		}

		&__dot {
			width: 12rpx;
			height: 12rpx;
			margin-left: 8rpx;
			border-radius: 50%;
			background: $paw-danger;
			flex-shrink: 0;
		}
	}

	.card,
	.order {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 24rpx;
	}

	.card {
		&__top {
			display: flex;
			align-items: flex-start;
			justify-content: space-between;
			gap: 16rpx;
		}

		&__title {
			flex: 1;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__price {
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-brand-dark;
		}

		&__edit {
			margin-top: 28rpx;
			height: 72rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-weight: $paw-weight-bold;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-top: 20rpx;

		&__item {
			padding: 6rpx 16rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand-tint;
			font-size: $paw-font-sm;
			color: $paw-text;
		}
	}

	.order {
		&__main {
			display: flex;
			align-items: flex-start;
		}

		&__img {
			width: 96rpx;
			height: 96rpx;
			border-radius: 50%;
			flex-shrink: 0;
			background: $paw-brand-tint;
		}

		&__body {
			flex: 1;
			min-width: 0;
			margin: 0 16rpx;
		}

		&__name {
			display: block;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__desc,
		&__time {
			display: block;
			margin-top: 6rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
		}

		&__status {
			flex-shrink: 0;
			display: flex;
			align-items: center;
			font-size: $paw-font-sm;
			color: $paw-brand-dark;
		}

		&__dot {
			width: 12rpx;
			height: 12rpx;
			margin-right: 8rpx;
			border-radius: 50%;
			background: $paw-danger;
			flex-shrink: 0;
		}

		&__actions {
			display: flex;
			justify-content: flex-end;
			gap: 16rpx;
			margin-top: 24rpx;
		}

		&__btn {
			min-width: 180rpx;
			height: 64rpx;
			padding: 0 24rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand;
			color: #fff;
			font-size: $paw-font-sm;
			display: flex;
			align-items: center;
			justify-content: center;

			&--ghost {
				background: transparent;
				color: $paw-text;
				border: 2rpx solid $paw-border-brand-strong;
			}

			&--done {
				background: $paw-brand-tint;
				color: $paw-text-muted;
			}
		}
	}

	.list-more {
		margin-top: 8rpx;
		height: 72rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		color: $paw-brand;
		border-radius: 999rpx;
		background: rgba(30, 179, 255, 0.08);

		&.disabled {
			opacity: 0.6;
		}
	}

	.list-end {
		margin-top: 8rpx;
		padding: 16rpx 0 4rpx;
		text-align: center;
		font-size: 24rpx;
		color: $paw-text-muted;
	}

	.empty {
		padding: 80rpx 0;
		text-align: center;
		color: $paw-text-muted;
		font-size: $paw-font-md;
	}
</style>

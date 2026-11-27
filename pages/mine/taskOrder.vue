<template>
	<view class="task">
		<GlassNavbar ref="navbar" :title="t('任务委托')" />

		<scroll-view
			scroll-x
			class="tabs"
			:scroll-left="tabScrollLeft"
			scroll-with-animation
			:show-scrollbar="false"
		>
			<view class="tabs__inner">
				<view
					class="tabs__item"
					:class="{ active: tabIndex === index }"
					v-for="(item, index) in tabs"
					:id="'task-tab-' + index"
					:key="item.type"
					@click="switchTab(index)"
				>
					<text class="tabs__label">{{ t(item.name) }}</text>
					<view class="tabs__dot" v-if="tabHasDot(item.type)"></view>
				</view>
			</view>
		</scroll-view>

		<view class="card" v-for="(item, index) in list" :key="item.id || index">
			<view class="card__main" @click="goDetail(item.id)">
				<text class="card__status">{{ currentTabName }}</text>
				<image class="card__img" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<view class="card__body">
					<text class="card__name">{{ item.name || 'PawFam' }}</text>
					<text class="card__desc">{{ item.desc || '' }}</text>
					<view class="card__bottom">
						<text class="card__price">£{{ item.amount || '0.00' }}</text>
						<text class="card__num" v-if="item.basicNum">× {{ item.basicNum }}</text>
					</view>
				</view>
			</view>

			<view class="meta">
				<view class="meta__row" v-if="item.orderId" @click="copyText(item.orderId)">
					<text>{{ t('订单号：') }}</text>
					<text>{{ item.orderId }}</text>
				</view>
				<view class="meta__row" v-if="item.createTime">
					<text>{{ t('下单时间：') }}</text>
					<text>{{ item.createTime }}</text>
				</view>
				<view class="meta__row" v-if="item.payTime">
					<text>{{ t('支付时间：') }}</text>
					<text>{{ item.payTime }}</text>
				</view>
				<view class="meta__row" v-if="item.finishTime || item.finish_time">
					<text>{{ t('保姆完成时间：') }}</text>
					<text>{{ item.finishTime || item.finish_time }}</text>
				</view>
				<view class="meta__row" v-if="item.commentTime">
					<text>{{ t('评价时间：') }}</text>
					<text>{{ item.commentTime }}</text>
				</view>
			</view>

			<view class="actions">
				<view class="actions__btn ghost" v-if="item.status < 2" @click="cancelOrder(item.id)">{{ t('取消') }}</view>
				<view class="actions__btn" v-if="item.status == 1" @click="payOrder(item.id)">{{ t('立即支付') }}</view>
				<view class="actions__btn" v-if="item.status == 6" @click="endOrder(item.id)">{{ t('确认完成') }}</view>
				<view class="actions__btn" v-if="item.status == 4" @click="openComment(item.id)">{{ t('立即评价') }}</view>
			</view>
		</view>

		<image class="kong" v-if="!loading && !list.length" src="/static/image/kong.png" mode="widthFix"></image>

		<uni-popup ref="compop" type="bottom" :safe-area="true">
			<view class="pop">
				<text class="pop__tit">{{ t('添加评价') }}</text>
				<view class="pop__row">
					<text class="pop__label">{{ t('评分') }}</text>
					<view class="stars">
						<text
							class="stars__item"
							:class="{ on: form.score >= n }"
							v-for="n in 5"
							:key="n"
							@click="form.score = n"
						>★</text>
					</view>
				</view>
				<view class="pop__row">
					<text class="pop__label">{{ t('评价') }}</text>
					<textarea class="pop__textarea" v-model="form.content" :placeholder="t('说说服务体验吧')" maxlength="500"></textarea>
				</view>
				<view class="pop__btn" @click="submitComment">{{ t('确定') }}</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import {
		cancelSitterOrder,
		commentSitterOrder,
		endSitterOrder,
		startPay,
		userSitterOrderList
	} from '@/services/utils/request.js'
	import { launchStripePay, getPayPlatform } from '@/utils/pay.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				tabs: [
					{ name: '等待中', type: 0 },
					{ name: '待支付', type: 1 },
					{ name: '已支付', type: 2 },
					{ name: '待确认', type: 6 },
					{ name: '已完成', type: 4 },
					{ name: '已评价', type: 5 },
					{ name: '已取消', type: 3 }
				],
				tabIndex: 0,
				hasUnpaid: false,
				hasConfirm: false,
				tabScrollLeft: 0,
				page: 1,
				list: [],
				loading: false,
				noMore: false,
				form: {
					order_id: '',
					score: 5,
					content: ''
				}
			}
		},
		computed: {
			currentTabName() {
				const name = (this.tabs[this.tabIndex] && this.tabs[this.tabIndex].name) || ''
				return name ? this.t(name) : ''
			}
		},
		onLoad() {
			this.getList()
			this.$nextTick(() => this.centerActiveTab())
		},
		onShow() {
			if (this.list.length) this.getList(true)
			this.loadTabDots()
			this.$nextTick(() => this.centerActiveTab())
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		onReachBottom() {
			this.loadMore()
		},
		methods: {
			tabHasDot(type) {
				if (type === 1) return this.hasUnpaid
				if (type === 6) return this.hasConfirm
				return false
			},
			loadTabDots() {
				const countOf = (status) => userSitterOrderList({ page: 1, size: 1, status }).then((res) => {
					return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
				}).catch(() => 0)
				return Promise.all([countOf(1), countOf(6)]).then(([unpaid, confirm]) => {
					this.hasUnpaid = unpaid > 0
					this.hasConfirm = confirm > 0
				})
			},
			switchTab(index) {
				if (this.tabIndex === index) return
				this.tabIndex = index
				this.$nextTick(() => this.centerActiveTab())
				this.getList()
			},
			centerActiveTab() {
				const query = uni.createSelectorQuery().in(this)
				query.select('.tabs').boundingClientRect()
				query.select('#task-tab-' + this.tabIndex).boundingClientRect()
				query.select('.tabs').scrollOffset()
				query.exec((res) => {
					const wrap = res && res[0]
					const item = res && res[1]
					const offset = res && res[2]
					if (!wrap || !item || !offset) return
					const delta = item.left + item.width / 2 - (wrap.left + wrap.width / 2)
					const next = Math.max(0, (offset.scrollLeft || 0) + delta)
					// uni-app：相同 scroll-left 可能不触发滚动，先微调再设目标值
					this.tabScrollLeft = next === this.tabScrollLeft ? next + 0.1 : next
					this.$nextTick(() => {
						this.tabScrollLeft = next
					})
				})
			},
			getList(silent) {
				this.page = 1
				this.noMore = false
				this.loading = true
				if (!silent) uni.showLoading({ title: this.t('加载中') })
				userSitterOrderList({
					page: 1,
					size: 20,
					status: this.tabs[this.tabIndex].type
				}).then((res) => {
					if (!silent) uni.hideLoading()
					this.loading = false
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					this.list = (res.data && res.data.list) || []
					const tabType = this.tabs[this.tabIndex].type
					if (tabType === 1 || tabType === 6) {
						const count = Number(res.data && res.data.count)
						const hasOrders = (Number.isFinite(count) ? count : this.list.length) > 0
						if (tabType === 1) this.hasUnpaid = hasOrders
						if (tabType === 6) this.hasConfirm = hasOrders
					}
					if (!this.list.length) this.noMore = true
				}).catch(() => {
					if (!silent) uni.hideLoading()
					this.loading = false
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			loadMore() {
				if (this.loading || this.noMore) return
				this.loading = true
				this.page += 1
				uni.showLoading({ title: this.t('加载中') })
				userSitterOrderList({
					page: this.page,
					size: 20,
					status: this.tabs[this.tabIndex].type
				}).then((res) => {
					uni.hideLoading()
					this.loading = false
					const rows = (res.data && res.data.list) || []
					if (!rows.length) {
						this.noMore = true
						return
					}
					this.list = this.list.concat(rows)
				}).catch(() => {
					uni.hideLoading()
					this.loading = false
				})
			},
			goDetail(id) {
				if (!id) return
				uni.navigateTo({
					url: '/pages/mine/fuOrderDetail?id=' + id + '&type=user'
				})
			},
			copyText(text) {
				if (!text) return
				uni.setClipboardData({
					data: String(text),
					success: () => uni.showToast({ icon: 'none', title: this.t('已复制') })
				})
			},
			cancelOrder(id) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定取消该预约吗？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						cancelSitterOrder({ id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('取消失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已取消') })
							this.getList()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			endOrder(id) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						endSitterOrder({ id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.getList()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			openComment(id) {
				this.form.order_id = id
				this.form.score = 5
				this.form.content = ''
				this.$refs.compop && this.$refs.compop.open()
			},
			submitComment() {
				if (!this.form.content.trim()) {
					return uni.showToast({ icon: 'none', title: this.t('请填写评价内容') })
				}
				uni.showLoading({ title: this.t('提交中') })
				commentSitterOrder({
					id: this.form.order_id,
					score: this.form.score,
					content: this.form.content
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('评价失败') })
					}
					this.$refs.compop && this.$refs.compop.close()
					uni.showToast({ icon: 'success', title: this.t('评价成功') })
					this.getList()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			payOrder(orderId) {
				uni.showLoading({ title: this.t('拉起支付') })
				startPay({
					type: 3,
					order_id: orderId,
					platform: getPayPlatform()
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('支付失败') })
					}
					if (res.data) {
						launchStripePay(res.data, {
							orderId: orderId || res.data.orderId || res.data.order_id,
							biz: 'sitter'
						})
					} else {
						uni.showToast({ icon: 'none', title: this.t('支付参数缺失') })
					}
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.task {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.tabs {
		white-space: nowrap;
		margin-bottom: 16rpx;
		width: 100%;

		&__inner {
			display: inline-flex;
			align-items: center;
			flex-wrap: nowrap;
		}

		&__item {
			position: relative;
			flex-shrink: 0;
			display: inline-flex;
			align-items: center;
			padding: 16rpx 28rpx;
			margin-right: 8rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
			border-radius: 999rpx;

			&.active {
				color: #fff;
				font-weight: 600;
				background: $paw-gradient-brand;
			}
		}

		&__dot {
			position: absolute;
			top: 8rpx;
			right: 10rpx;
			width: 12rpx;
			height: 12rpx;
			border-radius: 50%;
			background: $paw-danger;
		}
	}

	.card {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 24rpx;
		margin-bottom: 20rpx;

		&__main {
			display: flex;
			gap: 20rpx;
			position: relative;
			padding-top: 8rpx;
		}

		&__status {
			position: absolute;
			right: 0;
			top: 0;
			font-size: 22rpx;
			color: $paw-brand-dark;
			font-weight: 600;
		}

		&__img {
			width: 148rpx;
			height: 148rpx;
			border-radius: 20rpx;
			flex-shrink: 0;
			background: $paw-brand-tint;
		}

		&__body {
			flex: 1;
			min-width: 0;
			padding-right: 100rpx;
		}

		&__name {
			display: block;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__desc {
			display: block;
			margin-top: 8rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__bottom {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-top: 20rpx;
		}

		&__price {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__num {
			font-size: 24rpx;
			color: $paw-text-secondary;
		}
	}

	.meta {
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid rgba(0, 0, 0, 0.05);

		&__row {
			display: flex;
			justify-content: space-between;
			gap: 16rpx;
			padding: 6rpx 0;
			font-size: 24rpx;
			color: $paw-text-secondary;
		}
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 16rpx;
		margin-top: 20rpx;

		&__btn {
			min-width: 140rpx;
			height: 60rpx;
			line-height: 60rpx;
			padding: 0 24rpx;
			text-align: center;
			border-radius: 999rpx;
			background: $paw-gradient-brand;
			color: #fff;
			font-size: 24rpx;
			font-weight: 600;

			&.ghost {
				background: #fff;
				color: $paw-text;
				border: 1rpx solid rgba(0, 0, 0, 0.1);
			}
		}
	}

	.kong {
		width: 360rpx;
		margin: 120rpx auto 0;
		display: block;
	}

	.pop {
		background: #fff;
		border-radius: 28rpx 28rpx 0 0;
		padding: 32rpx 28rpx calc(32rpx + env(safe-area-inset-bottom));

		&__tit {
			display: block;
			text-align: center;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 24rpx;
		}

		&__row {
			margin-bottom: 20rpx;
		}

		&__label {
			display: block;
			font-size: 26rpx;
			color: $paw-text-secondary;
			margin-bottom: 12rpx;
		}

		&__textarea {
			width: 100%;
			min-height: 180rpx;
			padding: 20rpx;
			box-sizing: border-box;
			border-radius: 16rpx;
			background: $paw-brand-tint-2;
			font-size: 28rpx;
		}

		&__btn {
			margin-top: 12rpx;
			@include paw-btn-primary;
			width: 100%;
			border-radius: $paw-radius-pill;
		}
	}

	.stars {
		display: flex;
		gap: 12rpx;

		&__item {
			font-size: 44rpx;
			color: #d8d8d8;

			&.on {
				color: #1eb3ff;
			}
		}
	}
</style>

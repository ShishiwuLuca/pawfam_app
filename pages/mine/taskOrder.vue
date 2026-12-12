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
				<view class="card__head">
					<text class="card__type">{{ serviceName(item) }}</text>
					<text class="card__status">{{ currentTabName }}</text>
				</view>
				<view class="identity">
					<view class="identity__sitter">
						<image v-if="hasSitter(item)" class="identity__avatar" :src="sitterAvatar(item)" mode="aspectFill"></image>
						<view v-else class="identity__avatar identity__avatar--open">
							<uni-icons type="staff" size="22" color="#1eb3ff"></uni-icons>
						</view>
						<view class="identity__meta">
							<text class="identity__label" v-if="hasSitter(item)">{{ t('宠托师') }}</text>
							<text class="identity__name">{{ sitterName(item) }}</text>
						</view>
					</view>
					<view class="identity__pets" v-if="petsOf(item).length">
						<image
							class="identity__pet"
							v-for="(pet, petIndex) in petsOf(item)"
							:key="pet.id || petIndex"
							:src="pet.img || '/static/logo.png'"
							mode="aspectFill"
						></image>
					</view>
				</view>
				<view class="card__foot">
					<text class="card__time">{{ timeText(item) }}</text>
					<text class="card__price">£{{ item.amount || '0.00' }}</text>
				</view>
				<text class="card__desc" v-if="item.desc">{{ item.desc }}</text>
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
				<view class="actions__btn ghost" v-if="item.status == 7 || item.status == 8 || (item.status == 2 && beforeStart(item))" @click="refundOrder(item.id)">{{ t('结束并退款') }}</view>
				<view class="actions__btn" v-if="item.status == 8" @click="releaseOrder(item.id)">{{ t('发布到公开') }}</view>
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
		releaseSitterOrder,
		userSitterOrderList
	} from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				tabs: [
					{ name: '待接单', type: 7 },
					{ name: '已接单', type: 2 },
					{ name: '已拒绝', type: 8 },
					{ name: '待确认', type: 6 },
					{ name: '已完成', type: 4 },
					{ name: '已评价', type: 5 },
					{ name: '已取消', type: 3 }
				],
				tabIndex: 0,
				tabDots: {
					6: false,
					7: false,
					8: false
				},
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
		onLoad(option) {
			const status = option && option.status !== undefined && option.status !== '' ? Number(option.status) : NaN
			if (!Number.isNaN(status)) {
				const index = this.tabs.findIndex((item) => item.type === status)
				if (index >= 0) this.tabIndex = index
			}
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
				return !!this.tabDots[type]
			},
			applyTabDot(type, count) {
				if (type !== 6 && type !== 7 && type !== 8) return
				this.$set(this.tabDots, type, Number(count) > 0)
			},
			loadTabDots() {
				const check = (status) => userSitterOrderList({ page: 1, size: 1, status }).then((res) => {
					const count = res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
					this.applyTabDot(status, count)
				}).catch(() => {
					this.applyTabDot(status, 0)
				})
				return Promise.all([check(7), check(8), check(6)])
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
					const count = Number(res.data && res.data.count)
					this.applyTabDot(tabType, Number.isFinite(count) ? count : this.list.length)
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
			hasSitter(item) {
				return Number(item.sitterId || item.sitter_id) > 0
			},
			sitterName(item) {
				if (!this.hasSitter(item)) return this.t('公开接单')
				return item.sitterTitle || item.sitter_title || this.t('宠托师')
			},
			sitterAvatar(item) {
				const imgs = item.sitterImgs || item.sitter_imgs || ''
				const first = String(imgs).split(',').map((part) => part.trim()).filter(Boolean)[0]
				return first || '/static/logo.png'
			},
			serviceName(item) {
				const type = Number(item.type)
				if (type === 1) return this.t('寄宿')
				if (type === 3) return this.t('美容')
				return this.t('遛狗')
			},
			petsOf(item) {
				let pets = item.petInfos || item.pet_infos
				if (typeof pets === 'string') {
					try {
						pets = JSON.parse(pets)
					} catch (e) {
						pets = []
					}
				}
				if (!Array.isArray(pets)) return []
				return pets.map((pet) => (pet && pet.info) || pet).filter(Boolean)
			},
			timeText(item) {
				const date = item.serviceDate || item.service_date || ''
				const days = String(date).split(',').map((part) => part.trim()).filter(Boolean)
				const range = days.length > 1 ? `${days[0]} ~ ${days[days.length - 1]}` : (days[0] || '')
				const start = item.startsTime || item.starts_time || ''
				return [range, start].filter(Boolean).join(' ')
			},
			copyText(text) {
				if (!text) return
				uni.setClipboardData({
					data: String(text),
					success: () => uni.showToast({ icon: 'none', title: this.t('已复制') })
				})
			},
			refundOrder(id) {
				this.confirmCancel(id, '结束后将全额退款')
			},
			beforeStart(item) {
				const raw = item.serviceStart || item.service_start
				if (!raw) return true
				const stamp = new Date(String(raw).replace(/-/g, '/')).getTime()
				return !stamp || stamp > Date.now()
			},
			confirmCancel(id, message) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t(message),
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
							this.loadTabDots()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			releaseOrder(id) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('发布后其他宠托师可以接单，不会再次扣款'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						releaseSitterOrder({ id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已发布') })
							this.getList(true)
							this.loadTabDots()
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
							this.loadTabDots()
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

		&__head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16rpx;
		}

		&__type {
			padding: 8rpx 18rpx;
			border-radius: $paw-radius-pill;
			background: $paw-gradient-brand;
			color: #fff;
			font-size: $paw-font-sm;
			font-weight: $paw-weight-semibold;
			line-height: 1.2;
		}

		&__status {
			flex-shrink: 0;
			font-size: $paw-font-sm;
			color: $paw-text-muted;
			font-weight: $paw-weight-semibold;
		}

		&__foot {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16rpx;
			margin-top: 20rpx;
		}

		&__time {
			flex: 1;
			min-width: 0;
			font-size: 24rpx;
			color: $paw-text-secondary;
		}

		&__price {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__desc {
			display: block;
			margin-top: 12rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.identity {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		margin-top: 20rpx;
		padding: 16rpx;
		border-radius: $paw-radius-lg;
		background: $paw-bg;

		&__sitter {
			display: flex;
			align-items: center;
			gap: 16rpx;
			flex: 1;
			min-width: 0;
		}

		&__avatar {
			width: 96rpx;
			height: 96rpx;
			border-radius: $paw-radius-md;
			flex-shrink: 0;
			background: $paw-white;
			border: 2rpx solid $paw-border-brand;

			&--open {
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__label {
			display: block;
			font-size: $paw-font-sm;
			line-height: 1.3;
			color: $paw-text-muted;
		}

		&__name {
			display: block;
			margin-top: 4rpx;
			font-size: $paw-font-2xl;
			line-height: 1.3;
			font-weight: $paw-weight-bold;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__pets {
			display: flex;
			align-items: center;
			flex-shrink: 0;
		}

		&__pet {
			width: 64rpx;
			height: 64rpx;
			border-radius: 50%;
			flex-shrink: 0;
			background: $paw-brand-tint;
			border: 3rpx solid $paw-white;

			& + & {
				margin-left: -16rpx;
			}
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

<template>
	<view class="foster">
		<GlassNavbar ref="navbar" :title="pageTitle" />
		<view class="join" @click="goJoin">
			<view class="join__main">
				<text class="join__name">{{ t('入驻宠托师') }}</text>
				<text class="join__desc">{{ t('填写资料，开始接单') }}</text>
			</view>
			<text class="join__go">{{ t('去入驻') }}</text>
		</view>

		<view class="list" v-if="list.length">
			<view class="card" v-for="item in list" :key="item.uid" @click="openDetail(item)">
				<image class="card__avatar" :src="avatarOf(item)" mode="aspectFill"></image>
				<view class="card__main">
					<view class="card__top">
						<text class="card__name">{{ item.title || item.name || t('宠托师') }}</text>
						<text class="card__score" v-if="scoreOf(item)">{{ scoreOf(item) }}</text>
					</view>
					<view class="card__price" v-if="mainPrice(item)">
						<text class="card__service">{{ mainPrice(item).name }}</text>
						<text class="card__amount">£{{ mainPrice(item).amount }}</text>
						<text class="card__unit">/{{ mainPrice(item).unit }}</text>
					</view>
					<view class="card__tags" v-else-if="pricesOf(item).length">
						<text class="card__tag" v-for="tag in pricesOf(item)" :key="tag.name">{{ tag.name }} £{{ tag.amount }}</text>
					</view>
					<text class="card__addr" v-if="item.address">{{ item.address }}</text>
				</view>
				<uni-icons type="right" size="16" color="#C8C8C8"></uni-icons>
			</view>
		</view>

		<image class="kong" v-else-if="!loading" src="/static/image/kong.png" mode="widthFix"></image>
		<text class="empty" v-if="!loading && !list.length">{{ t('暂无宠托师') }}</text>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { notSitterList } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				task_type: 'walking',
				list: [],
				page: 1,
				count: 0,
				loading: false,
				finished: false
			}
		},
		computed: {
			pageTitle() {
				if (this.task_type === 'boarding') return this.t('寄宿')
				if (this.task_type === 'grooming') return this.t('美容')
				if (this.task_type === 'all') return this.t('宠托师')
				return this.t('遛狗')
			},
			apiType() {
				if (this.task_type === 'boarding') return 1
				if (this.task_type === 'walking') return 2
				if (this.task_type === 'grooming') return 3
				return 0
			}
		},
		onLoad(option) {
			const type = option && option.type
			this.task_type = type === 'boarding' || type === 'grooming' || type === 'all' ? type : 'walking'
		},
		onShow() {
			this.page = 1
			this.finished = false
			this.getList()
		},
		onPullDownRefresh() {
			this.page = 1
			this.finished = false
			this.getList().finally(() => uni.stopPullDownRefresh())
		},
		onReachBottom() {
			if (this.loading || this.finished) return
			this.page += 1
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getList() {
				this.loading = true
				const cached = uni.getStorageSync('location') || {}
				const query = {
					page: this.page,
					size: 10,
					type: this.apiType,
					lng: cached.longitude || '',
					lat: cached.latitude || ''
				}
				return notSitterList(query).then((res) => {
					const data = (res && res.data) || {}
					const rows = data.list || []
					this.count = Number(data.count) || 0
					this.list = this.page === 1 ? rows : this.list.concat(rows)
					this.finished = this.list.length >= this.count || rows.length === 0
				}).catch(() => {
					if (this.page > 1) this.page -= 1
				}).finally(() => {
					this.loading = false
				})
			},
			goJoin() {
				if (!uni.getStorageSync('PawFamToken')) {
					uni.navigateTo({ url: '/pages/login/login' })
					return
				}
				uni.navigateTo({ url: '/pages/doctor/addfoster?type=add' })
			},
			openDetail(item) {
				if (!item || !item.uid) return
				const type = this.task_type === 'all' ? 'walking' : this.task_type
				uni.navigateTo({ url: '/pages/doctor/fuDetail?uid=' + item.uid + '&type=' + type })
			},
			avatarOf(item) {
				const imgs = String((item && item.imgs) || '').split(',').filter(Boolean)
				return imgs[0] || (item && item.img) || '/static/logo.png'
			},
			pick(item, camel, snake) {
				if (!item) return ''
				if (item[camel] != null && item[camel] !== '') return item[camel]
				return item[snake] != null ? item[snake] : ''
			},
			money(value) {
				const amount = Number(value)
				if (!Number.isFinite(amount) || amount <= 0) return ''
				return amount % 1 === 0 ? String(amount) : amount.toFixed(2)
			},
			pricesOf(item) {
				const rows = [
					{ on: this.pick(item, 'walkStatus', 'walk_status'), price: this.pick(item, 'walkPrice', 'walk_price'), name: this.t('遛狗'), unit: this.t('每次'), key: 'walking' },
					{ on: this.pick(item, 'washStatus', 'wash_status'), price: this.pick(item, 'washPrice', 'wash_price'), name: this.t('美容'), unit: this.t('每次'), key: 'grooming' },
					{ on: this.pick(item, 'boardStatus', 'board_status'), price: this.pick(item, 'boardPrice', 'board_price'), name: this.t('寄宿'), unit: this.t('每小时'), key: 'boarding' }
				]
				return rows.filter((row) => String(row.on) === '1' && this.money(row.price)).map((row) => ({
					name: row.name,
					unit: row.unit,
					amount: this.money(row.price),
					key: row.key
				}))
			},
			mainPrice(item) {
				const prices = this.pricesOf(item)
				if (this.task_type === 'all') return null
				return prices.find((row) => row.key === this.task_type) || prices[0] || null
			},
			scoreOf(item) {
				const score = Number(item && item.score)
				if (!Number.isFinite(score) || score <= 0) return ''
				return score.toFixed(1)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.foster {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}
	.join {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20rpx;
		margin-top: 24rpx;
		padding: 32rpx 24rpx 32rpx 28rpx;
		border-radius: 24rpx;
		background: #fff;
		&:active {
			opacity: 0.92;
		}
		&__main {
			min-width: 0;
			flex: 1;
		}
		&__name {
			display: block;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.3;
		}
		&__desc {
			display: block;
			margin-top: 8rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
			line-height: 1.4;
		}
		&__go {
			flex: none;
			height: 56rpx;
			padding: 0 22rpx;
			border-radius: 999rpx;
			background: $paw-brand;
			color: #fff;
			font-size: 22rpx;
			font-weight: 700;
			line-height: 56rpx;
		}
	}
	.list {
		margin-top: 20rpx;
	}
	.card {
		display: flex;
		align-items: center;
		gap: 20rpx;
		margin-bottom: 20rpx;
		padding: 24rpx;
		border-radius: 24rpx;
		background: #fff;
		&:active {
			opacity: 0.92;
		}
		&__avatar {
			width: 120rpx;
			height: 120rpx;
			border-radius: 28rpx;
			background: #f0f9ff;
			flex: none;
		}
		&__main {
			flex: 1;
			min-width: 0;
		}
		&__top {
			display: flex;
			align-items: center;
			gap: 12rpx;
		}
		&__name {
			min-width: 0;
			max-width: 100%;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
		&__score {
			flex: none;
			height: 36rpx;
			padding: 0 12rpx;
			border-radius: 999rpx;
			background: #fff6e8;
			color: #f5a623;
			font-size: 22rpx;
			font-weight: 700;
			line-height: 36rpx;
		}
		&__score::before {
			content: '★ ';
		}
		&__price {
			display: flex;
			align-items: baseline;
			gap: 8rpx;
			margin-top: 10rpx;
		}
		&__service {
			font-size: 24rpx;
			font-weight: 600;
			color: $paw-text;
		}
		&__amount {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand;
		}
		&__unit {
			font-size: 22rpx;
			color: $paw-text-muted;
		}
		&__tags {
			display: flex;
			flex-wrap: wrap;
			gap: 8rpx;
			margin-top: 12rpx;
		}
		&__tag {
			padding: 4rpx 14rpx;
			border-radius: 999rpx;
			background: #f0f9ff;
			color: $paw-brand;
			font-size: 22rpx;
			font-weight: 600;
		}
		&__addr {
			display: block;
			margin-top: 10rpx;
			overflow: hidden;
			color: $paw-text-muted;
			font-size: 22rpx;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
	}
	.kong {
		width: 360rpx;
		margin: 80rpx auto 0;
		display: block;
	}
	.empty {
		display: block;
		margin-top: 16rpx;
		text-align: center;
		color: $paw-text-muted;
		font-size: 26rpx;
	}
</style>

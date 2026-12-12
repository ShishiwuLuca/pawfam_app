<template>
	<view class="detail">
		<GlassNavbar ref="navbar" :title="t('宠托师详情')" />

		<view class="profile">
			<image class="profile__avatar" :src="avatar" mode="aspectFill" @click="goUserHome"></image>
			<view class="profile__main">
				<text class="profile__name">{{ detail.title || detail.name || t('宠托师') }}</text>
				<text class="profile__score">★ {{ scoreText }} · {{ comCount }} {{ t('条评价') }}</text>
				<text class="profile__addr" v-if="detail.address">{{ detail.address }}</text>
			</view>
		</view>

		<view class="card" v-if="detail.about">
			<text class="card__tit">{{ t('自我介绍') }}</text>
			<text class="card__txt">{{ detail.about }}</text>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('服务') }}</text>
			<view class="price" v-for="item in services" :key="item.key">
				<text class="price__name">{{ item.name }}</text>
				<text class="price__amount">£{{ item.amount }}</text>
				<text class="price__unit">/{{ item.unit }}</text>
			</view>
			<view class="empty" v-if="!services.length">{{ t('暂无服务') }}</view>
		</view>

		<view class="card" v-if="detail.tag">
			<text class="card__tit">{{ t('联系方式') }}</text>
			<text class="card__txt">{{ detail.tag }}</text>
		</view>

		<view class="card" v-if="license">
			<text class="card__tit">{{ t('营业执照') }}</text>
			<image class="license" :src="license" mode="aspectFill" @click="previewLicense"></image>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('评论') }}</text>
			<view class="review" v-for="(item, index) in comList" :key="item.id || index">
				<image class="review__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<view class="review__body">
					<view class="review__row">
						<text class="review__name">{{ item.name || 'PawFam' }}</text>
						<text class="review__score">★ {{ Number(item.score || 0).toFixed(1) }}</text>
					</view>
					<text class="review__time">{{ item.addTime || item.add_time || '' }}</text>
					<text class="review__content">{{ item.content || '' }}</text>
				</view>
			</view>
			<view class="empty" v-if="!comList.length">{{ t('暂无评论') }}</view>
		</view>

		<view class="footer">
			<view class="footer__btn" @click="goOrder">{{ t('立即预约') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { sitterCommentList, sitterInfo } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				uid: '',
				type: '',
				detail: {},
				comList: [],
				comCount: 0,
				serviceValue: 1
			}
		},
		computed: {
			avatar() {
				const imgs = this.images
				return imgs[0] || this.detail.img || '/static/logo.png'
			},
			license() {
				if (!this.flag('boardStatus', 'board_status')) return ''
				return this.images[1] || ''
			},
			images() {
				return this.detail.imgs ? String(this.detail.imgs).split(',').filter(Boolean) : []
			},
			scoreText() {
				const n = Number(this.detail.score)
				return Number.isFinite(n) && n > 0 ? n.toFixed(1) : '0.0'
			},
			services() {
				const rows = [
					{ key: 'walking', on: this.flag('walkStatus', 'walk_status'), price: this.field('walkPrice', 'walk_price'), name: this.t('遛狗'), unit: this.t('每次'), value: 1 },
					{ key: 'grooming', on: this.flag('washStatus', 'wash_status'), price: this.field('washPrice', 'wash_price'), name: this.t('美容'), unit: this.t('每次'), value: 2 },
					{ key: 'boarding', on: this.flag('boardStatus', 'board_status'), price: this.field('boardPrice', 'board_price'), name: this.t('寄宿'), unit: this.t('每小时'), value: 0 }
				]
				return rows.filter((row) => row.on && this.money(row.price)).map((row) => ({
					...row,
					amount: this.money(row.price)
				}))
			}
		},
		onLoad(option) {
			this.uid = option.uid || ''
			this.type = option.type || ''
			this.serviceValue = this.type === 'boarding' ? 0 : (this.type === 'grooming' ? 2 : 1)
			this.getDetail()
			this.getcomList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			field(camel, snake) {
				const data = this.detail || {}
				if (data[camel] != null && data[camel] !== '') return data[camel]
				return data[snake] != null ? data[snake] : ''
			},
			flag(camel, snake) {
				return String(this.field(camel, snake)) === '1'
			},
			money(value) {
				const amount = Number(value)
				if (!Number.isFinite(amount) || amount <= 0) return ''
				return amount % 1 === 0 ? String(amount) : amount.toFixed(2)
			},
			goUserHome() {
				if (!this.uid) return
				uni.navigateTo({ url: '/pages/user/userHome?id=' + this.uid })
			},
			previewLicense() {
				if (!this.license) return
				uni.previewImage({ urls: [this.license] })
			},
			getcomList() {
				sitterCommentList({
					page: 1,
					size: 50,
					uid: this.uid
				}).then((res) => {
					if (res.code !== 200) return
					this.comList = (res.data && res.data.list) || []
					this.comCount = (res.data && res.data.count) || 0
				})
			},
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				sitterInfo({ uid: this.uid }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					this.detail = res.data || {}
					const matched = this.services.find((item) => item.key === this.type)
					if (matched) this.serviceValue = matched.value
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			goOrder() {
				if (!this.uid) return
				const audit = Number(this.detail.auditStatus != null ? this.detail.auditStatus : this.detail.audit_status)
				if (audit !== 1) {
					return uni.showToast({ icon: 'none', title: this.t('该宠托师暂不可预约') })
				}
				uni.navigateTo({
					url: `/pages/doctor/fuOrder?type=${this.serviceValue}&uid=${this.uid}`
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 180rpx;
		box-sizing: border-box;
	}
	.profile {
		display: flex;
		align-items: center;
		gap: 24rpx;
		margin-top: 24rpx;
		padding: 28rpx;
		border-radius: 24rpx;
		background: #fff;
		&__avatar {
			width: 144rpx;
			height: 144rpx;
			border-radius: 32rpx;
			background: #f0f9ff;
			flex: none;
		}
		&__main {
			flex: 1;
			min-width: 0;
		}
		&__name {
			display: block;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.3;
		}
		&__score {
			display: block;
			margin-top: 10rpx;
			color: #f5a623;
			font-size: 24rpx;
			font-weight: 700;
		}
		&__addr {
			display: block;
			margin-top: 8rpx;
			overflow: hidden;
			color: $paw-text-muted;
			font-size: 24rpx;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
	}
	.card {
		margin-top: 20rpx;
		padding: 28rpx;
		border-radius: 24rpx;
		background: #fff;
		&__tit {
			display: block;
			margin-bottom: 16rpx;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
		&__txt {
			display: block;
			color: $paw-text;
			font-size: 28rpx;
			line-height: 1.6;
			white-space: pre-wrap;
			word-break: break-word;
		}
	}
	.price {
		display: flex;
		align-items: baseline;
		gap: 10rpx;
		height: 80rpx;
		& + & {
			border-top: 1rpx solid $paw-border;
		}
		&__name {
			width: 88rpx;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
		}
		&__amount {
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-brand;
		}
		&__unit {
			font-size: 22rpx;
			color: $paw-text-muted;
		}
	}
	.license {
		width: 220rpx;
		height: 160rpx;
		border-radius: 16rpx;
		background: #f0f9ff;
	}
	.review {
		display: flex;
		gap: 16rpx;
		padding: 20rpx 0;
		& + & {
			border-top: 1rpx solid $paw-border;
		}
		&__avatar {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			background: #f0f9ff;
			flex: none;
		}
		&__body {
			flex: 1;
			min-width: 0;
		}
		&__row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 12rpx;
		}
		&__name {
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
		&__score {
			color: #f5a623;
			font-size: 24rpx;
			font-weight: 700;
		}
		&__time {
			display: block;
			margin-top: 4rpx;
			color: $paw-text-muted;
			font-size: 22rpx;
		}
		&__content {
			display: block;
			margin-top: 8rpx;
			color: $paw-text;
			font-size: 26rpx;
			line-height: 1.5;
		}
	}
	.empty {
		color: $paw-text-muted;
		font-size: 26rpx;
	}
	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
		background: #fff;
		&__btn {
			height: 88rpx;
			border-radius: 999rpx;
			background: $paw-brand;
			color: #fff;
			text-align: center;
			line-height: 88rpx;
			font-size: 30rpx;
			font-weight: 700;
		}
	}
</style>

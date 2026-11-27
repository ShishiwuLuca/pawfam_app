<template>
	<view class="detail">
		<GlassNavbar ref="navbar" :title="t('委托详情')" />

		<view class="card">
			<text class="card__tit">{{ t('服务') }}</text>
			<view class="service" @click="openService">
				<text class="service__name">{{ serviceName }}</text>
				<text class="service__price">£{{ detail.basic_price || '0.00' }}</text>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('日程') }}</text>
			<view class="row">
				<text class="row__label">{{ t('服务日期') }}</text>
				<text class="row__value">{{ dateText }}</text>
			</view>
			<view class="row">
				<text class="row__label">{{ t('开始时间') }}</text>
				<text class="row__value">{{ detail.starts_time || '-' }}</text>
			</view>
			<!-- <view class="row">
				<text class="row__label">{{ t('结束时间') }}</text>
				<text class="row__value">{{ detail.end_time || '-' }}</text>
			</view> -->
		</view>

		<view class="card">
			<text class="card__tit">{{ t('宠物') }}</text>
			<view class="pet" v-for="(item, index) in petlist" :key="item.id || index">
				<image :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<view class="pet__meta">
					<text class="pet__name">{{ item.name || '-' }}</text>
					<text class="pet__sub">{{ item.variety || item.variety_en || '-' }}</text>
					<text class="pet__sub">{{ item.weight || item.nowWeight || '-' }} kg</text>
				</view>
			</view>
			<view class="empty" v-if="!petlist.length">{{ t('暂无宠物信息') }}</view>
		</view>

		<view class="card" v-if="showContact">
			<text class="card__tit">{{ t('联系方式') }}</text>
			<view class="row">
				<text class="row__label">{{ t('手机号') }}</text>
				<text class="row__value">+{{ detail.prefix || '' }} {{ detail.phone || '-' }}</text>
			</view>
		</view>

		<view class="card" v-if="detail.desc">
			<text class="card__tit">{{ t('备注信息') }}</text>
			<text class="card__txt">{{ detail.desc }}</text>
		</view>

		<view class="card" v-if="detail.address">
			<text class="card__tit">{{ t('地址') }}</text>
			<text class="card__txt">{{ detail.address }}</text>
		</view>

		<view class="footer">
			<view class="footer__price">
				<text>{{ t('合计') }}</text>
				<text class="footer__num">£{{ detail.amount || '0.00' }}</text>
			</view>
			<view class="footer__status">{{ statusText }}</view>
			<view class="footer__btn" v-if="role === 'nanny' && detail.status == 0" @click="acceptOrder">{{ t('接受委托') }}</view>
			<view class="footer__btn" v-if="role === 'nanny' && detail.status == 2" @click="completeService">{{ t('已完成服务') }}</view>
			<view class="footer__btn" v-if="role === 'user' && detail.status == 6" @click="confirmDone">{{ t('确认完成') }}</view>
		</view>

		<uni-popup ref="servicePop" type="center">
			<view class="service-pop">
				<text class="service-pop__tit">{{ t('其他服务') }}</text>
				<view class="service-pop__item" v-for="(item, index) in fulist" :key="item.id || index">
					<text>{{ item.name }}（£{{ item.price }}）</text>
					<text>×{{ item.num }}</text>
				</view>
				<view class="empty" v-if="!fulist.length">{{ t('暂无附加服务') }}</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { sitterAffirmOrder, sitterOrderInfo, completeSitterService, endSitterOrder } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				id: '',
				role: 'user',
				detail: {},
				petlist: [],
				fulist: [],
				dateInfo: []
			}
		},
		computed: {
			serviceName() {
				if (this.detail.type == '1') return this.t('寄宿')
				if (this.detail.type == '2') return this.t('遛狗')
				if (this.detail.type == '3') return this.t('美容')
				return this.t('服务')
			},
			dateText() {
				if (!this.dateInfo.length) return '-'
				if (this.dateInfo.length === 1) return this.dateInfo[0]
				return `${this.dateInfo[0]} ~ ${this.dateInfo[this.dateInfo.length - 1]}`
			},
			showContact() {
				const s = Number(this.detail.status)
				return s > 1 && s !== 3
			},
			statusText() {
				const map = {
					0: '等待中',
					1: '待支付',
					2: '已支付',
					3: '已取消',
					4: '已完成',
					5: '已评价',
					6: '待确认'
				}
				const key = map[this.detail.status]
				return key ? this.t(key) : ''
			}
		},
		onLoad(option) {
			this.id = option.id || ''
			this.role = option.type || 'user'
			this.getDetail()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				sitterOrderInfo({ id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200 || !res.data) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					const data = res.data
					this.detail = data
					const rawDate = data.service_date || data.serviceDate || data.date || ''
					this.dateInfo = String(rawDate).split(',').map((item) => item.trim()).filter(Boolean)
					let pets = data.pet_infos || data.pets || []
					if (typeof pets === 'string') {
						try { pets = JSON.parse(pets) } catch (e) { pets = [] }
					}
					this.petlist = Array.isArray(pets) ? pets.map((p) => p.info || p) : []
					let services = data.service || data.services || []
					if (typeof services === 'string') {
						try { services = JSON.parse(services) } catch (e) { services = [] }
					}
					this.fulist = Array.isArray(services) ? services : []
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			openService() {
				this.$refs.servicePop && this.$refs.servicePop.open()
			},
			acceptOrder() {
				uni.showLoading({ title: this.t('处理中') })
				sitterAffirmOrder({ id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已接受') })
					this.getDetail()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			completeService() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？完成后将通知客户确认，满7天未确认将自动放款'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						completeSitterService({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.getDetail()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			confirmDone() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						endSitterOrder({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.getDetail()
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
	.detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 200rpx;
		box-sizing: border-box;
	}

	.card {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 20rpx;

		&__tit {
			display: block;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 12rpx;
		}

		&__txt {
			display: block;
			font-size: 26rpx;
			line-height: 1.6;
			color: $paw-text-secondary;
			white-space: pre-wrap;
		}
	}

	.service {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 12rpx 0;

		&__name {
			flex: 1;
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__price {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}
	}

	.row {
		display: flex;
		align-items: center;
		min-height: 72rpx;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&:last-child {
			border-bottom: none;
		}

		&__label {
			width: 160rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
		}

		&__value {
			flex: 1;
			font-size: 28rpx;
			color: $paw-text;
			text-align: right;
		}
	}

	.pet {
		display: flex;
		gap: 16rpx;
		padding: 16rpx 0;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&:last-child {
			border-bottom: none;
		}

		image {
			width: 96rpx;
			height: 96rpx;
			border-radius: 20rpx;
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__name {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__sub {
			display: block;
			margin-top: 6rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
		}
	}

	.empty {
		padding: 24rpx 0;
		text-align: center;
		color: #b0b0b0;
		font-size: 26rpx;
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
		background: rgba(255, 255, 255, 0.96);
		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);
		z-index: 20;

		&__price {
			min-width: 160rpx;
			font-size: 22rpx;
			color: $paw-text-secondary;
		}

		&__num {
			display: block;
			margin-top: 4rpx;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__status {
			flex: 1;
			text-align: right;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-brand-dark;
		}

		&__btn {
			min-width: 200rpx;
			@include paw-btn-primary;
			border-radius: $paw-radius-pill;
			height: 72rpx;
			line-height: 72rpx;
			font-size: 28rpx;
		}
	}

	.service-pop {
		width: 620rpx;
		max-height: 70vh;
		background: #fff;
		border-radius: 24rpx;
		padding: 32rpx 28rpx;

		&__tit {
			display: block;
			text-align: center;
			font-size: 30rpx;
			font-weight: 700;
			margin-bottom: 20rpx;
		}

		&__item {
			display: flex;
			justify-content: space-between;
			padding: 16rpx 0;
			border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);
			font-size: 26rpx;
			color: $paw-text;
		}
	}
</style>

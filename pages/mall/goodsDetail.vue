<template>
	<view class="malldetail">
		<GlassNavbar ref="navbar" :title="t('商品详情')" />

		<swiper class="swiper" :autoplay="true" :indicator-dots="true" indicator-active-color="#1EB3FF">
			<swiper-item v-for="(item, index) in imglist" :key="index">
				<image class="swiper__img" :src="item" mode="aspectFill"></image>
			</swiper-item>
		</swiper>

		<view class="info">
			<text class="info__tit">{{ localizedName(detail) || '-' }}</text>
			<view class="info__price">
				<text class="info__now">£{{ detail.price || '0.00' }}</text>
				<text
					class="info__old"
					v-if="detail.original_price && detail.original_price != '0.00'"
				>£{{ detail.original_price }}</text>
			</view>
			<rich-text class="info__desc" :nodes="localizedDesc(detail) || ''"></rich-text>
		</view>

		<image
			class="content"
			v-for="(item, index) in imgInfolist"
			:key="'info-' + index"
			:src="item"
			mode="widthFix"
		></image>
		<video
			class="content"
			v-for="(item, index) in videolist"
			:key="'video-' + index"
			:src="item"
		></video>

		<view class="bottom">
			<view class="bottom__price">
				<text class="bottom__label">{{ t('合计') }}</text>
				<text>£{{ displayPrice }}</text>
			</view>
			<view class="bottom__btns">
				<view class="bottom__btn bottom__btn--ghost" @click="openSku('car')">{{ t('加入购物车') }}</view>
				<view class="bottom__btn" @click="openSku('pay')">{{ t('立即购买') }}</view>
			</view>
		</view>

		<!-- 规格弹层 -->
		<uni-popup ref="skupop" type="bottom" :is-mask-click="true">
			<view class="skupop">
				<view class="skupop__close" @click="closeSku">
					<uni-icons type="closeempty" size="22" color="#A8A8A8"></uni-icons>
				</view>
				<text class="skupop__title">{{ payType === 'pay' ? t('立即购买') : t('加入购物车') }}</text>

				<view class="shop-info">
					<image class="shop-info__cover" :src="detail.main_img || imglist[0]" mode="aspectFill"></image>
					<view class="shop-info__meta">
						<view class="shop-info__price">
							<text
								class="shop-info__old"
								v-if="SpecInfo.original_price && SpecInfo.original_price != '0.00'"
							>£{{ SpecInfo.original_price }}</text>
							<text class="shop-info__now">£{{ SpecInfo.price || detail.price || '0.00' }}</text>
						</view>
						<text class="shop-info__stock" v-if="spec_info.length">{{ t('库存') }}：{{ SpecInfo.num || 0 }}</text>
					</view>
				</view>

				<scroll-view scroll-y class="skupop__scroll">
					<view class="address" @click="goaddress">
						<view class="address__left" v-if="address && address.id">
							<text class="address__txt">{{ address.province }} {{ address.city }} {{ address.region }} {{ address.addr_info }}</text>
							<text class="address__name">{{ address.uname }} {{ address.phone }}</text>
						</view>
						<text class="address__left" v-else>{{ t('请选择收货地址') }}</text>
						<uni-icons type="right" size="18" color="#A8A8A8"></uni-icons>
					</view>

					<view class="sku" v-for="(item, index) in spec_info" :key="index">
						<text class="sku__name">{{ item.rule_name }}</text>
						<view class="sku__value">
							<view
								class="sku__item"
								:class="{ active: item.start === idx2 }"
								v-for="(k, idx2) in item.key_data"
								:key="idx2"
								@click="changeRule(index, idx2)"
							>{{ k.key_value }}</view>
						</view>
					</view>

					<view class="nums">
						<text class="nums__name">{{ t('数量') }}</text>
						<view class="stepper">
							<view class="stepper__btn" @click="changeNum(-1)">-</view>
							<text class="stepper__val">{{ num }}</text>
							<view class="stepper__btn" @click="changeNum(1)">+</view>
						</view>
					</view>

					<view class="row">
						<text class="row__name">{{ t('邮费') }}</text>
						<text class="row__val">£{{ postage || '0' }}</text>
					</view>

					<view class="row" v-if="!isGuest" @click="opencoupon">
						<text class="row__name">{{ t('优惠券') }}</text>
						<view class="row__input">
							<text v-if="couid">- £{{ couitem.amount }}</text>
							<text v-else-if="Couponlist.length">{{ t('选择优惠券') }}</text>
							<text v-else>{{ t('暂无可用优惠券') }}</text>
							<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
						</view>
					</view>
				</scroll-view>

				<view class="skupop__btn" v-if="payType === 'pay'" @click="onBuy">{{ t('立即购买') }}</view>
				<view class="skupop__btn" v-else @click="addCar">{{ t('加入购物车') }}</view>
			</view>
		</uni-popup>

		<!-- 优惠券 -->
		<uni-popup ref="coupop" type="bottom" :is-mask-click="true">
			<view class="coupop">
				<text class="coupop__title">{{ t('选择优惠券') }}</text>
				<view
					class="coupon"
					:class="{ active: couid === item.id }"
					v-for="(item, index) in Couponlist"
					:key="index"
					@click="selectCoupon(item)"
				>
					<text class="coupon__amount">£{{ item.amount }}</text>
					<text class="coupon__name">{{ item.name }}</text>
				</view>
				<view class="empty" v-if="!Couponlist.length">{{ t('暂无可用优惠券') }}</view>
				<view class="skupop__btn" @click="closecoupon">{{ t('确定') }}</view>
			</view>
		</uni-popup>
		<GuestAuthSheet ref="guestAuth" />
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import {
		getShopInfo,
		getSpecInfo,
		addShopCart,
		getPostage,
		getDefaultAddr,
		getCouponList,
		createOrder,
		startPay
	} from '@/services/utils/request.js'
	import { launchStripePay, getPayPlatform } from '@/utils/pay.js'
	import i18n from '@/locale/mixin.js'
	import { isGuestSession } from '@/utils/guest.js'
	import GuestAuthSheet from '@/components/GuestAuthSheet/GuestAuthSheet.vue'

	export default {
		components: { GlassNavbar, GuestAuthSheet },
		mixins: [i18n],
		data() {
			return {
				id: '',
				detail: {},
				num: 1,
				imglist: [],
				imgInfolist: [],
				videolist: [],
				address: null,
				spec_info: [],
				skuInfo: '',
				SpecInfo: {
					num: '',
					price: '',
					original_price: ''
				},
				skuNums: 999,
				payType: 'pay',
				isGuest: false,
				postage: '0',
				Couponlist: [],
				couid: '',
				couitem: {}
			}
		},
		computed: {
			displayPrice() {
				const price = Number(this.SpecInfo.price || this.detail.price || 0)
				const postage = Number(this.postage || 0)
				const coupon = this.couid ? Number(this.couitem.amount || 0) : 0
				const total = Math.max(0, price * this.num + postage - coupon)
				return total.toFixed(2)
			}
		},
		onLoad(option) {
			this.id = option.id || ''
			if (this.id) this.getdetail()
		},
		onShow() {
			this.isGuest = isGuestSession()
			if (!uni.getStorageSync('PawFamToken')) return
			const picked = uni.getStorageSync('addressDefault')
			if (picked && picked.id) {
				this.address = picked
				uni.removeStorageSync('addressDefault')
				this.refreshPostage()
			} else {
				this.getaddress()
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			ensureLogin() {
				if (uni.getStorageSync('PawFamToken')) return true
				const redirect = '/pages/mall/goodsDetail?id=' + (this.id || '')
				this.$refs.guestAuth && this.$refs.guestAuth.open({
					loginRedirect: redirect,
					onGuest: () => {
						this.isGuest = true
					}
				})
				return false
			},
			splitList(val) {
				if (!val) return []
				if (Array.isArray(val)) return val.filter(Boolean)
				return String(val).split(',').filter(Boolean)
			},
			getdetail() {
				uni.showLoading({ title: this.t('加载中') })
				getShopInfo({ shop_id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return
					}
					this.detail = res.data || {}
					this.imglist = this.splitList(this.detail.imgs)
					if (!this.imglist.length && this.detail.main_img) this.imglist = [this.detail.main_img]
					this.imgInfolist = this.splitList(this.detail.img_info)
					this.videolist = this.splitList(this.detail.video)

					try {
						this.spec_info = this.detail.spec_info ? JSON.parse(this.detail.spec_info) : []
					} catch (e) {
						this.spec_info = []
					}
					if (!Array.isArray(this.spec_info)) this.spec_info = []

					this.SpecInfo = {
						num: this.detail.num,
						price: this.detail.price,
						original_price: this.detail.original_price
					}
					this.skuNums = Number(this.detail.num || 999)

					if (this.spec_info.length > 0) {
						this.spec_info.forEach((item) => {
							item.start = 0
						})
						this.changeRule(0, 0)
					} else {
						this.skuInfo = ''
						this.refreshPostage()
					}
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			changeRule(index, index2) {
				if (!this.spec_info[index]) return
				this.spec_info[index].start = index2
				const pictureList = this.spec_info.map((item) => item.key_data[item.start].key_value)
				if (pictureList.length !== this.spec_info.length) return
				this.skuInfo = pictureList.join(',')
				getSpecInfo({
					shop_id: this.id,
					spec_info: this.skuInfo
				}).then((res) => {
					if (res.code !== 200) return
					this.SpecInfo = res.data || {}
					this.skuNums = Number(res.data?.num || 0)
					this.num = this.skuNums === 0 ? 0 : 1
					this.refreshPostage()
				}).catch(() => {})
			},
			changeNum(delta) {
				const max = this.spec_info.length ? this.skuNums : Number(this.detail.num || 999)
				let next = Number(this.num || 0) + delta
				if (next < 1) next = 1
				if (max > 0 && next > max) next = max
				this.num = next
				this.refreshPostage()
			},
			refreshPostage() {
				if (!this.address || !this.address.id) return
				if (this.spec_info.length && !this.skuInfo) return
				getPostage({
					addr_id: this.address.id,
					shop_id: this.id,
					num: this.num,
					spec_info: this.skuInfo || ''
				}).then((res) => {
					if (res.code === 200) this.postage = res.data?.postage ?? '0'
				}).catch(() => {})
				this.getCouList()
			},
			goaddress() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/mine/address?type=order' })
			},
			getaddress() {
				getDefaultAddr().then((res) => {
					if (res.code === 200) this.address = res.data || null
					this.refreshPostage()
				}).catch(() => {})
			},
			getCouList() {
				getCouponList().then((res) => {
					this.Couponlist = []
					;(res.data || []).forEach((item) => {
						if (item.is_use == 1) this.Couponlist.push(item)
					})
					this.couid = ''
					this.couitem = {}
				}).catch(() => {})
			},
			opencoupon() {
				this.$refs.coupop && this.$refs.coupop.open()
			},
			closecoupon() {
				this.$refs.coupop && this.$refs.coupop.close()
			},
			selectCoupon(item) {
				if (item.id === this.couid) {
					this.couid = ''
					this.couitem = {}
				} else {
					this.couid = item.id
					this.couitem = item
				}
			},
			openSku(type) {
				if (!this.ensureLogin()) return
				this.payType = type
				this.$refs.skupop && this.$refs.skupop.open()
			},
			closeSku() {
				this.$refs.skupop && this.$refs.skupop.close()
			},
			addCar() {
				if (this.spec_info.length && !this.skuInfo) {
					return uni.showToast({ icon: 'none', title: this.t('请选择规格') })
				}
				if (this.num == 0 || (this.spec_info.length && this.num > this.skuNums)) {
					return uni.showToast({ icon: 'none', title: this.t('库存不足') })
				}
				uni.showLoading({ title: this.t('添加中') })
				addShopCart({
					shop_id: this.id,
					num: this.num,
					spec_info: this.skuInfo || ''
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('添加失败') })
					}
					uni.showToast({ icon: 'none', title: this.t('已加入购物车') })
					this.closeSku()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			onBuy() {
				if (!this.address || !this.address.id) {
					return uni.showToast({ icon: 'none', title: this.t('请选择收货地址') })
				}
				if (this.spec_info.length && !this.skuInfo) {
					return uni.showToast({ icon: 'none', title: this.t('请选择规格') })
				}
				if (this.num == 0 || (this.spec_info.length && this.num > this.skuNums)) {
					return uni.showToast({ icon: 'none', title: this.t('库存不足') })
				}
				uni.showLoading({ title: this.t('下单中') })
				createOrder({
					addr_id: this.address.id,
					shop_id: this.id,
					num: this.num,
					spec_info: this.skuInfo || '',
					coupon_id: this.isGuest ? '' : (this.couid || ''),
					order_type: 0
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('下单失败') })
					}
					const orderId = res.data?.order_id || res.data?.orderId
					if (!orderId) {
						uni.showToast({ icon: 'none', title: this.t('下单成功') })
						this.closeSku()
						return
					}
					this.payOrder(orderId)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			payOrder(orderId) {
				uni.showLoading({ title: this.t('拉起支付') })
				startPay({
					type: 1,
					order_id: orderId,
					platform: getPayPlatform()
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('支付发起失败') })
					}
					this.closeSku()
					if (res.data) {
						launchStripePay(res.data, {
							orderId: orderId || res.data.orderId || res.data.order_id,
							biz: ''
						})
					} else {
						uni.showToast({ icon: 'none', title: this.t('订单已创建') })
					}
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('支付发起失败') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.malldetail {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: calc(140rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.swiper {
		height: 750rpx;
		background: #e8eef3;

		&__img {
			width: 100%;
			height: 750rpx;
		}
	}

	.info {
		margin: 24rpx $page-padding-x;
		padding: 28rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__tit {
			display: block;
			font-size: 32rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.4;
		}

		&__price {
			display: flex;
			align-items: baseline;
			gap: 16rpx;
			margin-top: 16rpx;
		}

		&__now {
			font-size: 40rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__old {
			font-size: 24rpx;
			color: $paw-text-muted;
			text-decoration: line-through;
		}

		&__desc {
			display: block;
			margin-top: 20rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
			line-height: 1.6;
		}
	}

	.content {
		width: 100%;
		display: block;
	}

	.bottom {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		padding: 16rpx 28rpx calc(16rpx + env(safe-area-inset-bottom));
		background: $paw-white;
		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);
		box-sizing: border-box;
		z-index: 20;

		&__price {
			margin-right: 16rpx;
			min-width: 150rpx;
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__label {
			display: block;
			font-size: 20rpx;
			font-weight: 400;
			color: $paw-text-muted;
		}

		&__btns {
			flex: 1;
			display: flex;
			gap: 16rpx;
		}

		&__btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			border-radius: 40rpx;
			color: #fff;
			font-size: 26rpx;
			font-weight: 600;
			background: $paw-gradient-brand;

			&--ghost {
				background: $paw-brand-tint;
				color: $paw-brand-dark;
			}
		}
	}

	.skupop,
	.coupop {
		background: $paw-white;
		border-radius: 32rpx 32rpx 0 0;
		padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		position: relative;
	}

	.skupop__close {
		position: absolute;
		right: 24rpx;
		top: 24rpx;
		z-index: 2;
	}

	.skupop__title,
	.coupop__title {
		display: block;
		text-align: center;
		font-size: 32rpx;
		font-weight: 600;
		color: $paw-text;
		margin-bottom: 24rpx;
	}

	.skupop__scroll {
		max-height: 58vh;
	}

	.shop-info {
		display: flex;
		gap: 20rpx;
		margin-bottom: 24rpx;

		&__cover {
			width: 160rpx;
			height: 160rpx;
			border-radius: 20rpx;
			background: #eef3f7;
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
		}

		&__price {
			display: flex;
			align-items: baseline;
			gap: 12rpx;
		}

		&__now {
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__old {
			font-size: 22rpx;
			color: $paw-text-muted;
			text-decoration: line-through;
		}

		&__stock {
			margin-top: 8rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}

	.address {
		display: flex;
		align-items: center;
		padding: 20rpx 0;
		border-bottom: 1rpx solid #ebebeb;

		&__left {
			flex: 1;
			min-width: 0;
			font-size: 26rpx;
			color: $paw-text;
		}

		&__txt,
		&__name {
			display: block;
			line-height: 1.4;
		}

		&__name {
			margin-top: 6rpx;
			color: $paw-text-muted;
			font-size: 24rpx;
		}
	}

	.sku {
		padding: 20rpx 0;
		border-bottom: 1rpx solid #ebebeb;

		&__name {
			display: block;
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
			margin-bottom: 16rpx;
		}

		&__value {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
		}

		&__item {
			padding: 12rpx 24rpx;
			border-radius: 999rpx;
			background: $paw-brand-tint;
			color: $paw-text;
			font-size: 24rpx;

			&.active {
				background: $paw-gradient-brand;
				color: #fff;
				font-weight: 600;
			}
		}
	}

	.nums {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 0;
		border-bottom: 1rpx solid #ebebeb;

		&__name {
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
		}
	}

	.stepper {
		display: flex;
		align-items: center;
		gap: 8rpx;

		&__btn {
			width: 56rpx;
			height: 56rpx;
			line-height: 56rpx;
			text-align: center;
			border-radius: 12rpx;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-size: 32rpx;
			font-weight: 600;
		}

		&__val {
			min-width: 64rpx;
			text-align: center;
			font-size: 28rpx;
			color: $paw-text;
		}
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 0;
		border-bottom: 1rpx solid #ebebeb;

		&__name {
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__val,
		&__input {
			font-size: 26rpx;
			color: $paw-text-secondary;
			display: flex;
			align-items: center;
			gap: 8rpx;
		}
	}

	.skupop__btn {
		margin-top: 24rpx;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		border-radius: 44rpx;
		color: #fff;
		font-size: 30rpx;
		font-weight: 600;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-btn;
	}

	.coupon {
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding: 24rpx;
		margin-bottom: 16rpx;
		border-radius: 20rpx;
		background: $paw-brand-tint;
		border: 2rpx solid transparent;

		&.active {
			border-color: $paw-brand;
			background: #fff;
		}

		&__amount {
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__name {
			font-size: 26rpx;
			color: $paw-text;
		}
	}

	.empty {
		text-align: center;
		padding: 40rpx 0;
		color: $paw-text-muted;
		font-size: 26rpx;
	}
</style>

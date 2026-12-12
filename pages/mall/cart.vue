<template>
	<view class="cart">
		<GlassNavbar ref="navbar" :title="t('购物车')">
			<template #right>
				<text class="nav-edit" @click="isEdit = !isEdit">{{ isEdit ? t('取消') : t('编辑') }}</text>
			</template>
		</GlassNavbar>

		<view class="empty" v-if="!shoppingCart.length">{{ t('购物车是空的') }}</view>

		<view class="list" v-for="(storeItem, storeIndex) in shoppingCart" :key="storeIndex">
			<view class="store" @click="storeSelBtn(storeIndex)">
				<uni-icons
					v-if="(storeItem.isBuySelect && !isEdit) || (storeItem.isDelSelect && isEdit)"
					type="checkbox-filled"
					size="24"
					color="#1EB3FF"
				></uni-icons>
				<uni-icons v-else type="circle" size="24" color="#A8A8A8"></uni-icons>
				<view class="store__name">
					<image src="/static/icon/store.png" mode="aspectFit"></image>
					<text>{{ storeItem.storeName }}</text>
				</view>
			</view>

			<view class="goods" v-for="(goodsItem, goodsIndex) in storeItem.goodsList" :key="goodsItem.id || goodsIndex">
				<view class="goods__check" @click="goodsSelBtn(storeIndex, goodsIndex)">
					<uni-icons
						v-if="(goodsItem.isBuySelect && !isEdit) || (goodsItem.isDelSelect && isEdit)"
						type="checkbox-filled"
						size="24"
						color="#1EB3FF"
					></uni-icons>
					<uni-icons v-else type="circle" size="24" color="#A8A8A8"></uni-icons>
				</view>
				<image class="goods__cover" :src="goodsItem.image" mode="aspectFill"></image>
				<view class="goods__right">
					<text class="goods__tit">{{ goodsItem.goodsName }}</text>
					<text class="goods__attr" v-if="goodsItem.attrList">{{ goodsItem.attrList }}</text>
					<view class="goods__bottom">
						<text class="goods__price">£{{ goodsItem.price }}</text>
						<view class="stepper" v-if="!isEdit">
							<view class="stepper__btn" @click="countChange(storeIndex, goodsIndex, 2)">-</view>
							<text class="stepper__val">{{ goodsItem.count }}</text>
							<view class="stepper__btn" @click="countChange(storeIndex, goodsIndex, 1)">+</view>
						</view>
						<text class="goods__count" v-else>x{{ goodsItem.count }}</text>
					</view>
				</view>
			</view>
		</view>

		<view class="btnbox" v-if="shoppingCart.length">
			<view class="btnbox__left" @click="allSelBtn">
				<uni-icons
					v-if="allSelState"
					type="checkbox-filled"
					size="24"
					color="#1EB3FF"
				></uni-icons>
				<uni-icons v-else type="circle" size="24" color="#A8A8A8"></uni-icons>
				<text>{{ t('全选') }}</text>
			</view>
			<view class="btnbox__right">
				<view class="btnbox__price" v-if="!isEdit">
					<text class="btnbox__label">{{ t('合计') }}</text>
					<text>£{{ totalPrice }}</text>
				</view>
				<view class="btnbox__btn" v-if="!isEdit" @click="goPay">{{ t('结算') }}({{ totalSelCount }})</view>
				<view class="btnbox__btn btnbox__btn--danger" v-else @click="delcart">{{ t('删除') }}({{ totalSelCount }})</view>
			</view>
		</view>

		<!-- 结算 -->
		<uni-popup ref="skupop" type="bottom" :is-mask-click="true">
			<view class="skupop">
				<text class="skupop__tit">{{ t('确认订单') }}</text>
				<scroll-view scroll-y class="skupop__scroll">
					<view class="address" @click="goaddress">
						<view class="address__left" v-if="address && address.id">
							<text class="address__txt">{{ address.province }} {{ address.city }} {{ address.region }} {{ address.addr_info }}</text>
							<text class="address__name">{{ address.uname }} {{ address.phone }}</text>
						</view>
						<text class="address__left" v-else>{{ t('请选择收货地址') }}</text>
						<uni-icons type="right" size="18" color="#A8A8A8"></uni-icons>
					</view>

					<view class="post-box" v-for="(item, index) in postList" :key="index">
						<view class="post-box__merchant">
							<image src="/static/icon/store.png" mode="aspectFit"></image>
							<text>{{ item.goodsName || item.merchantName }}<text v-if="item.specInfo"> {{ item.specInfo }}</text> × {{ item.num }}</text>
						</view>
						<view class="post-box__row">
							<text>{{ t('商家') }}</text>
							<text>{{ item.merchantName }}</text>
						</view>
						<view class="post-box__row">
							<text>{{ t('商品金额') }}</text>
							<text>£{{ item.amount }}</text>
						</view>
						<view class="post-box__row">
							<text>{{ t('邮费') }}</text>
							<text>£{{ item.postage }}</text>
						</view>
					</view>

					<view class="row" v-if="!isGuest" @click="opencoupon">
						<text>{{ t('优惠券') }}</text>
						<view class="row__right">
							<text v-if="couid">- £{{ couitem.amount }}</text>
							<text v-else-if="Couponlist.length">{{ t('选择优惠券') }}</text>
							<text v-else>{{ t('暂无可用优惠券') }}</text>
							<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
						</view>
					</view>
				</scroll-view>
				<view class="skupop__btn" @click="paysuccess">{{ t('确认支付') }} £{{ totalAmount || totalPrice }}</view>
			</view>
		</uni-popup>

		<!-- 优惠券 -->
		<uni-popup ref="coupop" type="bottom" :is-mask-click="true">
			<view class="coupop">
				<text class="coupop__tit">{{ t('选择优惠券') }}</text>
				<view
					class="coupon"
					:class="{ active: couid === item.id }"
					v-for="(item, index) in Couponlist"
					:key="index"
					@click="selectCoupon(item)"
				>
					<text class="coupon__amount">£{{ item.amount }}</text>
					<view class="coupon__meta">
						<text class="coupon__name">{{ item.name }}</text>
						<text class="coupon__cond">{{ t('满') }} £{{ item.use_amount }} {{ t('可用') }}</text>
					</view>
				</view>
				<view class="empty-sm" v-if="!Couponlist.length">{{ t('暂无可用优惠券') }}</view>
				<view class="skupop__btn" @click="closecoupon">{{ t('确定') }}</view>
			</view>
		</uni-popup>
		<GuestAuthSheet ref="guestAuth" />
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import {
		getShopCart,
		delShopCart,
		getDefaultAddr,
		cartSelect,
		createCartOrder,
		startPay,
		opShopCart,
		getCouponList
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
				isEdit: false,
				shoppingCart: [],
				address: null,
				postList: [],
				totalAmount: 0,
				Couponlist: [],
				couid: '',
				couitem: {},
				isGuest: false
			}
		},
		computed: {
			allSelState() {
				if (!this.shoppingCart.length) return false
				let all = true
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (!this.isEdit && !gitem.isBuySelect) all = false
						if (this.isEdit && !gitem.isDelSelect) all = false
					})
				})
				return all
			},
			totalPrice() {
				let total = 0
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (gitem.isBuySelect) total += Number(gitem.price) * Number(gitem.count)
					})
				})
				return total.toFixed(2)
			},
			totalSelCount() {
				let buyCount = 0
				let delCount = 0
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (gitem.isBuySelect) buyCount += Number(gitem.count)
						if (gitem.isDelSelect) delCount += 1
					})
				})
				return this.isEdit ? delCount : buyCount
			}
		},
		onShow() {
			this.isGuest = isGuestSession()
			if (!uni.getStorageSync('PawFamToken')) {
				this.$nextTick(() => {
					const sheet = this.$refs.guestAuth
					if (!sheet || sheet.isOpen()) return
					sheet.open({
						loginRedirect: '/pages/mall/cart',
						onCancel: () => {
							if (!uni.getStorageSync('PawFamToken')) uni.navigateBack()
						},
						onGuest: () => {
							this.isGuest = isGuestSession()
							this.getaddress()
							this.getList()
						}
					})
				})
				return
			}
			const picked = uni.getStorageSync('addressDefault')
			if (picked && picked.id) {
				this.address = picked
				uni.removeStorageSync('addressDefault')
			} else {
				this.getaddress()
			}
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getList() {
				uni.showLoading({ title: this.t('加载中') })
				getShopCart().then((res) => {
					uni.hideLoading()
					this.shoppingCart = []
					const rows = res.data || []
					rows.forEach((store) => {
						const goodsList = (store.list || []).map((g) => ({
							id: g.id,
							goodsName: this.localizedName(g),
							image: g.main_img,
							price: g.price,
							attrList: g.spec_info,
							count: g.num,
							isDelSelect: false,
							isBuySelect: false
						}))
						this.shoppingCart.push({
							id: store.merchant ? store.merchant.uid : 0,
							storeName: store.merchant ? store.merchant.shop_name : 'PawFam',
							isDelSelect: false,
							isBuySelect: false,
							goodsList
						})
					})
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			getaddress() {
				getDefaultAddr().then((res) => {
					if (res.code === 200) this.address = res.data || null
				}).catch(() => {})
			},
			goaddress() {
				uni.navigateTo({ url: '/pages/mine/address?type=order' })
			},
			storeSelBtn(storeIndex) {
				const store = this.shoppingCart[storeIndex]
				if (!this.isEdit) {
					store.isBuySelect = !store.isBuySelect
					store.goodsList.forEach((item) => {
						item.isBuySelect = store.isBuySelect
					})
				} else {
					store.isDelSelect = !store.isDelSelect
					store.goodsList.forEach((item) => {
						item.isDelSelect = store.isDelSelect
					})
				}
			},
			goodsSelBtn(storeIndex, goodsIndex) {
				const store = this.shoppingCart[storeIndex]
				const goods = store.goodsList[goodsIndex]
				if (!this.isEdit) {
					goods.isBuySelect = !goods.isBuySelect
					store.isBuySelect = store.goodsList.every((item) => item.isBuySelect)
				} else {
					goods.isDelSelect = !goods.isDelSelect
					store.isDelSelect = store.goodsList.every((item) => item.isDelSelect)
				}
			},
			allSelBtn() {
				const toState = !this.allSelState
				this.shoppingCart.forEach((sitem) => {
					if (!this.isEdit) {
						sitem.isBuySelect = toState
						sitem.goodsList.forEach((g) => {
							g.isBuySelect = toState
						})
					} else {
						sitem.isDelSelect = toState
						sitem.goodsList.forEach((g) => {
							g.isDelSelect = toState
						})
					}
				})
			},
			countChange(storeIndex, goodsIndex, type) {
				const goods = this.shoppingCart[storeIndex].goodsList[goodsIndex]
				const old = goods.count
				if (type === 2 && goods.count <= 1) return
				if (type === 1) goods.count++
				else goods.count--
				opShopCart({
					id: goods.id,
					type
				}).then((res) => {
					if (res.code !== 200) {
						goods.count = old
						uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
				}).catch(() => {
					goods.count = old
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			delcart() {
				const ids = []
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (gitem.isDelSelect) ids.push(gitem.id)
					})
				})
				if (!ids.length) return uni.showToast({ icon: 'none', title: this.t('请选择商品') })
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定删除所选商品吗？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						delShopCart({ ids: ids.join(',') }).then((res) => {
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('删除失败') })
							}
							uni.showToast({ icon: 'none', title: this.t('已删除') })
							this.isEdit = false
							this.getList()
						})
					}
				})
			},
			goPay() {
				if (!this.totalSelCount) return uni.showToast({ icon: 'none', title: this.t('请选择商品') })
				this.$refs.skupop && this.$refs.skupop.open()
				this.getpostList()
			},
			getpostList() {
				const ids = []
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (gitem.isBuySelect) ids.push(gitem.id)
					})
				})
				if (ids.length && this.address && this.address.id) {
					cartSelect({
						cart_ids: ids.join(','),
						addr_id: this.address.id
					}).then((res) => {
						if (res.code !== 200) {
							return uni.showToast({ icon: 'none', title: res.msg || this.t('计算失败') })
						}
						this.postList = res.data?.list || []
						this.totalAmount = res.data?.totalAmount || 0
					}).catch(() => {})
				}
				this.getCouList()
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
			paysuccess() {
				const ids = []
				this.shoppingCart.forEach((sitem) => {
					sitem.goodsList.forEach((gitem) => {
						if (gitem.isBuySelect) ids.push(gitem.id)
					})
				})
				if (!ids.length) return uni.showToast({ icon: 'none', title: this.t('请选择商品') })
				if (!this.address || !this.address.id) {
					return uni.showToast({ icon: 'none', title: this.t('请选择收货地址') })
				}
				uni.showLoading({ title: this.t('下单中') })
				createCartOrder({
					cart_ids: ids.join(','),
					addr_id: this.address.id,
					coupon_id: this.isGuest ? '' : (this.couid || '')
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('下单失败') })
					}
					this.getpay(res.data?.order_id || res.data?.orderId)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			getpay(orderId) {
				if (!orderId) {
					uni.showToast({ icon: 'none', title: this.t('下单成功') })
					this.$refs.skupop && this.$refs.skupop.close()
					this.getList()
					return
				}
				uni.showLoading({ title: this.t('拉起支付') })
				startPay({
					type: 1,
					order_id: orderId,
					platform: getPayPlatform()
				}).then((res) => {
					uni.hideLoading()
					this.$refs.skupop && this.$refs.skupop.close()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('支付发起失败') })
					}
					if (res.data) {
						launchStripePay(res.data, {
							orderId: orderId || res.data.orderId || res.data.order_id,
							biz: ''
						})
					} else {
						uni.showToast({ icon: 'none', title: this.t('订单已创建') })
					}
					this.getList()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('支付发起失败') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.cart {
		min-height: 100vh;
		background: $paw-bg;
		padding: 16rpx $page-padding-x calc(160rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.nav-edit {
		font-size: 28rpx;
		color: $paw-brand-dark;
		font-weight: 500;
		padding: 0 8rpx;
	}

	.empty {
		text-align: center;
		padding: 160rpx 0;
		color: $paw-text-muted;
		font-size: 28rpx;
	}

	.list {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 24rpx;
		margin-bottom: 24rpx;
	}

	.store {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-bottom: 20rpx;

		&__name {
			display: flex;
			align-items: center;
			gap: 10rpx;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;

			image {
				width: 32rpx;
				height: 32rpx;
			}
		}
	}

	.goods {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 16rpx 0;
		border-top: 1rpx solid #f0f0f0;

		&__check {
			flex-shrink: 0;
		}

		&__cover {
			width: 160rpx;
			height: 160rpx;
			border-radius: 16rpx;
			background: #eef3f7;
			flex-shrink: 0;
		}

		&__right {
			flex: 1;
			min-width: 0;
		}

		&__tit {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.35;
			overflow: hidden;
			text-overflow: ellipsis;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
		}

		&__attr {
			display: block;
			margin-top: 8rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__bottom {
			margin-top: 16rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
		}

		&__price {
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__count {
			font-size: 26rpx;
			color: $paw-text-muted;
		}
	}

	.stepper {
		display: flex;
		align-items: center;
		gap: 8rpx;

		&__btn {
			width: 48rpx;
			height: 48rpx;
			line-height: 48rpx;
			text-align: center;
			border-radius: 10rpx;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-size: 28rpx;
			font-weight: 600;
		}

		&__val {
			min-width: 48rpx;
			text-align: center;
			font-size: 26rpx;
			color: $paw-text;
		}
	}

	.btnbox {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16rpx 28rpx calc(16rpx + env(safe-area-inset-bottom));
		background: $paw-white;
		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);
		box-sizing: border-box;
		z-index: 20;

		&__left {
			display: flex;
			align-items: center;
			gap: 10rpx;
			font-size: 26rpx;
			color: $paw-text;
		}

		&__right {
			display: flex;
			align-items: center;
			gap: 16rpx;
		}

		&__price {
			text-align: right;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__label {
			display: block;
			font-size: 20rpx;
			font-weight: 400;
			color: $paw-text-muted;
		}

		&__btn {
			min-width: 200rpx;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			padding: 0 28rpx;
			border-radius: 40rpx;
			color: #fff;
			font-size: 28rpx;
			font-weight: 600;
			background: $paw-gradient-brand;

			&--danger {
				background: $paw-danger;
			}
		}
	}

	.skupop,
	.coupop {
		background: $paw-white;
		border-radius: 32rpx 32rpx 0 0;
		padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.skupop__tit,
	.coupop__tit {
		display: block;
		text-align: center;
		font-size: 32rpx;
		font-weight: 600;
		color: $paw-text;
		margin-bottom: 20rpx;
	}

	.skupop__scroll {
		max-height: 55vh;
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

	.post-box {
		padding: 20rpx 0;
		border-bottom: 1rpx solid #ebebeb;

		&__merchant {
			display: flex;
			align-items: center;
			gap: 10rpx;
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
			margin-bottom: 12rpx;

			image {
				width: 28rpx;
				height: 28rpx;
			}
		}

		&__row {
			display: flex;
			justify-content: space-between;
			font-size: 26rpx;
			color: $paw-text-secondary;
			line-height: 44rpx;
		}
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 0;
		font-size: 26rpx;
		color: $paw-text;

		&__right {
			display: flex;
			align-items: center;
			gap: 8rpx;
			color: $paw-text-secondary;
		}
	}

	.skupop__btn {
		margin-top: 20rpx;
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
			display: block;
			font-size: 26rpx;
			color: $paw-text;
		}

		&__cond {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}
	}

	.empty-sm {
		text-align: center;
		padding: 40rpx 0;
		color: $paw-text-muted;
	}
</style>

<template>
	<view class="order-list">
		<GlassNavbar ref="navbar" :title="t('商城订单')" />

		<view class="tabbox">
			<view
				class="tab"
				v-for="(item, index) in tabs"
				:key="item.type"
				@click="tabindex = index"
			>
				<text :class="{ active: tabindex === index }">{{ t(item.name) }}</text>
			</view>
		</view>

		<view class="card" v-for="(item, index) in list" :key="item.order_id || index">
			<view class="store">
				<view class="store__left">
					<image src="/static/icon/store.png" mode="aspectFit"></image>
					<text>{{ item.shop_name || t('商城') }}</text>
				</view>
				<text class="store__status">{{ t(tabs[tabindex].name) }}</text>
			</view>

			<view v-for="(itm, idx) in item.orders" :key="itm.order_id || idx">
				<view class="goods">
					<image class="goods__img" :src="itm.main_img" mode="aspectFill"></image>
					<view class="goods__body">
						<text class="goods__tit">{{ localizedName(itm) }}</text>
						<text class="goods__sku" v-if="itm.spec_info">{{ itm.spec_info }}</text>
						<view class="goods__row">
							<text class="goods__price">£{{ itm.amount }}</text>
							<text class="goods__num">× {{ itm.num }}</text>
						</view>
						<view class="goods__actions" v-if="itm.status == 4">
							<view class="btn btn--ghost" @click="openrate(itm.order_id)">{{ t('立即评价') }}</view>
						</view>
					</view>
				</view>

				<view class="line">
					<text>{{ t('商品类型：') }}</text>
					<text v-if="itm.order_type == 0">{{ t('普通商品') }}</text>
					<text v-else>{{ t('团购商品') }}（{{ itm.group_status == 0 ? t('未成团') : t('已成团') }}）</text>
				</view>
				<view class="line" v-if="itm.order_id" @click="copytext(itm.order_id)">
					<text>{{ t('订单号：') }}</text>
					<text>{{ itm.order_id }}</text>
				</view>
				<view class="line" v-if="itm.express_name">
					<text>{{ t('快递公司：') }}</text>
					<text>{{ itm.express_name }}</text>
				</view>
				<view class="line" v-if="itm.express_order" @click="copytext(itm.express_order)">
					<text>{{ t('快递单号：') }}</text>
					<text>{{ itm.express_order }}</text>
				</view>
			</view>

			<view class="summary">
				<view class="line" v-if="item.send_time">
					<text>{{ t('下单时间：') }}</text>
					<text>{{ item.send_time }}</text>
				</view>
				<view class="line" v-if="item.postage">
					<text>{{ t('邮费：') }}</text>
					<text>£{{ item.postage }}</text>
				</view>
				<view class="line" v-if="item.amount">
					<text>{{ t('合计：') }}</text>
					<text>£{{ item.amount }}</text>
				</view>
			</view>

			<view class="actions" v-if="item.status == 0">
				<view class="btn" @click="getpay(item.pay_order_id)">{{ t('立即支付') }}</view>
				<view class="btn btn--ghost" @click="confirmCancel(item.order_id)">{{ t('取消') }}</view>
			</view>
			<view class="actions" v-if="item.status == 1">
				<view class="btn btn--ghost" @click="confirmRefund(item)">{{ t('退款') }}</view>
			</view>
			<view class="actions" v-if="item.status == 3">
				<view class="btn btn--ghost" @click="applyAfterSale(item)">{{ t('申请售后') }}</view>
				<view class="btn" @click="confirmEnd(item)">{{ t('确认收货') }}</view>
			</view>
			<view class="actions" v-if="item.status == 4">
				<view class="btn btn--ghost" @click="applyAfterSale(item)">{{ t('申请售后') }}</view>
			</view>
		</view>

		<image v-if="!list.length" class="kong" src="/static/image/kong.png" mode="widthFix"></image>

		<uni-popup ref="compop" type="bottom">
			<view class="compop">
				<view class="compop__tit">{{ t('添加评论') }}</view>
				<view class="compop__row">
					<text class="compop__label">{{ t('评分') }}</text>
					<view class="stars">
						<uni-icons
							v-for="n in 5"
							:key="n"
							:type="n <= formdata.score ? 'star-filled' : 'star'"
							:color="n <= formdata.score ? '#1EB3FF' : '#CFCFCF'"
							size="28"
							@click="formdata.score = n"
						></uni-icons>
					</view>
				</view>
				<view class="compop__row compop__row--top">
					<text class="compop__label">{{ t('图片') }}</text>
					<view class="grid">
						<view class="imgbox" v-for="(img, index) in formdata.img" :key="index">
							<image class="img" :src="img" mode="aspectFill"></image>
							<image class="del" src="/static/image/del2.png" @click="deleteimg(index)"></image>
						</view>
						<view
							v-if="formdata.img.length < 9"
							class="img-add"
							@click="uploadImgs"
						>
							<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>
						</view>
					</view>
				</view>
				<view class="compop__row compop__row--top">
					<text class="compop__label">{{ t('评价') }}</text>
					<textarea :placeholder="t('请输入评价内容')" maxlength="-1" v-model="formdata.content"></textarea>
				</view>
				<view class="compop__btn" @click="comsuccess">{{ t('确定') }}</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import {
		orderList,
		cancelOrder,
		endOrder,
		refundOrder,
		getServiceLink,
		startPay,
		sponsorComment
	} from '@/services/utils/request.js'
	import { launchStripePay, getPayPlatform } from '@/utils/pay.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				tabs: [
					{ name: '待付款', type: 0 },
					{ name: '已支付', type: 1 },
					{ name: '已发货', type: 3 },
					{ name: '已收货', type: 4 },
					{ name: '已取消', type: 2 }
				],
				tabindex: 0,
				list: [],
				formdata: {
					order_id: '',
					score: 5,
					content: '',
					img: []
				},
				_listLoading: false,
				refunding: false
			}
		},
		watch: {
			tabindex() {
				if (this._skipTabFetch) {
					this._skipTabFetch = false
					return
				}
				this.getlist(true)
			}
		},
		onShow() {
			// 从支付页返回时强制拉列表，避免订单状态滞后
			this.getlist(true)
		},
		onPullDownRefresh() {
			this.getlist(true).finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getlist(force) {
				if (this._listLoading && !force) return Promise.resolve()
				this._listLoading = true
				uni.showLoading({ title: this.t('加载中'), mask: true })
				return orderList({
					status: this.tabs[this.tabindex].type
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return false
					}
					this.list = res.data || []
					return true
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常，请重试') })
					return false
				}).finally(() => {
					this._listLoading = false
				})
			},
			confirmCancel(id) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定取消该订单？'),
					success: (res) => {
						if (res.confirm) this.getdelOrder(id)
					}
				})
			},
			getdelOrder(id) {
				uni.showLoading({ title: this.t('处理中') })
				cancelOrder({ id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('取消失败') })
					}
					this.getlist(true)
					uni.showModal({
						title: this.t('提示'),
						content: this.t('取消成功，是否继续购买？'),
						success: (modalRes) => {
							if (modalRes.confirm) {
								uni.navigateTo({ url: '/pages/mall/index' })
							}
						}
					})
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			confirmRefund(item) {
				if (this.refunding) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定退款？款项将原路退回'),
					success: (res) => {
						if (res.confirm) this.submitRefund(item)
					}
				})
			},
			openCancelledTab() {
				const index = this.tabs.findIndex((tab) => tab.type === 2)
				if (index >= 0 && index !== this.tabindex) {
					this.list = []
					this._skipTabFetch = true
					this.tabindex = index
				}
				return this.getlist(true)
			},
			submitRefund(item) {
				if (this.refunding) return
				this.refunding = true
				uni.showLoading({ title: this.t('处理中') })
				refundOrder({ order_id: item.order_id }).then((res) => {
					if (res.code !== 200) {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: res.msg || this.t('退款失败') })
						return false
					}
					return this.openCancelledTab()
				}).then((ok) => {
					if (!ok) return
					uni.hideLoading()
					uni.showToast({ icon: 'success', title: this.t('退款已提交，款项将原路退回') })
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				}).finally(() => {
					this.refunding = false
				})
			},
			applyAfterSale(item) {
				const orderNo = (item.orders || []).map((row) => row.order_id).filter(Boolean).join('、') || item.order_id
				uni.showLoading({ title: this.t('加载中'), mask: true })
				getServiceLink().then((res) => {
					uni.hideLoading()
					const url = res && res.data && res.data.url ? String(res.data.url).trim() : ''
					if (!res || res.code !== 200 || !/^https?:\/\//i.test(url)) {
						return uni.showToast({ icon: 'none', title: this.t('客服链接未配置') })
					}
					if (orderNo) {
						uni.setClipboardData({
							data: String(orderNo),
							showToast: false
						})
					}
					this.openServiceLink(url)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			openServiceLink(url) {
				// #ifdef APP-PLUS
				plus.runtime.openURL(url)
				// #endif
				// #ifdef H5
				const opened = window.open(url, '_blank')
				if (!opened) window.location.href = url
				// #endif
			},
			confirmEnd(item) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认已收到商品？'),
					success: (res) => {
						if (res.confirm) this.getendOrder(item)
					}
				})
			},
			getendOrder(item) {
				uni.showLoading({ title: this.t('处理中') })
				endOrder({
					order_id: item.order_id
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已确认收货') })
					this.getlist(true)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			openrate(id) {
				this.formdata = {
					order_id: id,
					score: 5,
					content: '',
					img: []
				}
				this.$refs.compop.open()
			},
			uploadImgs() {
				const count = 9 - this.formdata.img.length
				uni.chooseImage({
					count,
					success: (chooseImageRes) => {
						const paths = chooseImageRes.tempFilePaths || []
						paths.forEach((item) => this.uploadFile(item))
					}
				})
			},
			uploadFile(filePath) {
				uni.showLoading({ title: this.t('上传中') })
				uni.uploadFile({
					url: config.baseurl + '/api/upload',
					filePath,
					name: 'file',
					header: getRequestHeaders(),
					success: (uploadFileRes) => {
						uni.hideLoading()
						let ret
						try {
							ret = JSON.parse(uploadFileRes.data)
						} catch (e) {
							return uni.showToast({ icon: 'none', title: this.t('上传失败') })
						}
						if (ret.code !== 200) {
							return uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
						}
						this.formdata.img.push(ret.data.imgUrl)
					},
					fail: () => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('上传失败') })
					}
				})
			},
			deleteimg(index) {
				this.formdata.img.splice(index, 1)
			},
			comsuccess() {
				if (!this.formdata.content && !this.formdata.img.length) {
					return uni.showToast({ icon: 'none', title: this.t('请填写评价内容') })
				}
				uni.showLoading({ title: this.t('提交中') })
				sponsorComment({
					order_id: this.formdata.order_id,
					score: this.formdata.score,
					content: this.formdata.content,
					img: this.formdata.img.join(',')
				}).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('提交失败') })
					}
					this.$refs.compop.close()
					uni.showToast({ icon: 'success', title: this.t('评价成功') })
					this.getlist(true)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			getpay(orderId) {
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
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			copytext(text) {
				uni.setClipboardData({
					data: String(text),
					success: () => {
						uni.showToast({ icon: 'none', title: this.t('已复制') })
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.order-list {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: 40rpx;
		box-sizing: border-box;
	}

	.tabbox {
		display: flex;
		background: #fff;
		position: sticky;
		top: calc(var(--status-bar-height) + 44px);
		z-index: 10;
	}

	.tab {
		flex: 1;
		text-align: center;

		text {
			display: inline-block;
			font-size: 24rpx;
			font-weight: 500;
			color: $paw-text-secondary;
			line-height: 80rpx;
			position: relative;
		}

		.active {
			color: $paw-brand-dark;
			font-weight: 700;

			&::after {
				content: '';
				position: absolute;
				left: 50%;
				bottom: 8rpx;
				transform: translateX(-50%);
				width: 36rpx;
				height: 6rpx;
				border-radius: 6rpx;
				background: $paw-brand;
			}
		}
	}

	.card {
		margin: 24rpx 30rpx 0;
		background: #fff;
		border-radius: 28rpx;
		padding: 0 24rpx 8rpx;
		box-shadow: 0 10rpx 40rpx rgba(30, 179, 255, 0.08);
	}

	.store {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 0;

		&__left {
			display: flex;
			align-items: center;

			image {
				width: 40rpx;
				height: 40rpx;
				margin-right: 16rpx;
			}

			text {
				font-size: 30rpx;
				color: $paw-text;
				font-weight: 600;
			}
		}

		&__status {
			font-size: 26rpx;
			color: $paw-brand;
		}
	}

	.goods {
		display: flex;
		padding: 12rpx 0 20rpx;

		&__img {
			width: 200rpx;
			height: 200rpx;
			border-radius: 24rpx;
			background: #f2f6f9;
			flex-shrink: 0;
		}

		&__body {
			flex: 1;
			padding-left: 24rpx;
			display: flex;
			flex-direction: column;
		}

		&__tit {
			font-size: 26rpx;
			color: $paw-text;
			line-height: 38rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
		}

		&__sku {
			margin-top: 12rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
		}

		&__row {
			margin-top: auto;
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding-top: 16rpx;
		}

		&__price {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}

		&__num {
			font-size: 26rpx;
			color: $paw-text-secondary;
		}

		&__actions {
			display: flex;
			justify-content: flex-end;
			padding-top: 16rpx;
		}
	}

	.summary {
		border-top: 1px solid #f0f3f6;
		padding-top: 16rpx;
	}

	.line {
		display: flex;
		justify-content: space-between;
		font-size: 24rpx;
		color: $paw-text-secondary;
		line-height: 40rpx;
		padding-bottom: 12rpx;
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		padding: 16rpx 0 24rpx;
		border-top: 1px solid #f0f3f6;
		gap: 16rpx;
	}

	.btn {
		background: $paw-brand;
		color: #fff;
		font-size: 26rpx;
		line-height: 1;
		padding: 16rpx 28rpx;
		border-radius: 12rpx;

		&--ghost {
			background: #fff;
			color: $paw-brand-dark;
			border: 2rpx solid $paw-brand;
		}
	}

	.kong {
		display: block;
		width: 358rpx;
		margin: 120rpx auto 0;
	}

	.compop {
		background: #fff;
		border-radius: 32rpx 32rpx 0 0;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));

		&__tit {
			font-size: 32rpx;
			color: $paw-text;
			padding: 36rpx 0 20rpx;
			text-align: center;
			font-weight: 600;
		}

		&__row {
			display: flex;
			align-items: center;
			padding: 20rpx 40rpx;

			&--top {
				align-items: flex-start;
			}

			textarea {
				flex: 1;
				height: 200rpx;
				background: #f5f8fa;
				border-radius: 20rpx;
				padding: 20rpx;
				box-sizing: border-box;
				font-size: 26rpx;
			}
		}

		&__label {
			width: 100rpx;
			font-size: 28rpx;
			color: $paw-text;
			padding-top: 8rpx;
		}

		&__btn {
			margin: 24rpx auto 0;
			width: 600rpx;
			height: 80rpx;
			border-radius: 40rpx;
			background: $paw-brand;
			color: #fff;
			font-size: 32rpx;
			line-height: 80rpx;
			text-align: center;
		}
	}

	.stars {
		display: flex;
		gap: 8rpx;
	}

	.grid {
		flex: 1;
		display: flex;
		flex-wrap: wrap;

		.img {
			width: 160rpx;
			height: 160rpx;
			border-radius: 12rpx;
			margin: 0 16rpx 12rpx 0;
		}

		.img-add {
			width: 160rpx;
			height: 160rpx;
			margin: 0 16rpx 12rpx 0;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 12rpx;
			background: rgba(30, 179, 255, 0.16);
			border: 1rpx solid rgba(30, 179, 255, 0.22);
			backdrop-filter: blur(12px);
			-webkit-backdrop-filter: blur(12px);
			box-shadow: 0 6rpx 16rpx rgba(30, 179, 255, 0.12);
			box-sizing: border-box;

			&:active {
				opacity: 0.85;
				transform: scale(0.96);
			}

			image {
				width: 56rpx;
				height: 56rpx;
			}
		}

		.imgbox {
			position: relative;

			.del {
				width: 40rpx;
				height: 40rpx;
				position: absolute;
				top: -10rpx;
				right: 0;
			}
		}
	}
</style>

<template>
	<view class="address-page">
		<GlassNavbar ref="navbar" :title="t('地址管理')" />

		<view
			class="address"
			v-for="(item, index) in list"
			:key="item.id || index"
			@click="toback(item)"
		>
			<view class="address__left">
				<view class="address__region">
					<text class="address__tag" v-if="item.is_default == 1">{{ t('默认') }}</text>
					{{ item.province }} {{ item.city }} {{ item.region }}
				</view>
				<view class="address__detail">{{ item.addr_info }}</view>
				<view class="address__name">{{ item.uname }} {{ item.phone }}</view>
				<view class="address__name" v-if="item.email">{{ item.email }}</view>
			</view>
			<view class="address__right" @click.stop>
				<uni-icons type="compose" size="22" color="#1EB3FF" @click="editadd(item)"></uni-icons>
				<uni-icons type="trash-filled" size="22" color="#1EB3FF" @click="deladd(item.id)"></uni-icons>
			</view>
		</view>

		<image class="kong" v-if="!list.length" src="/static/image/kong.png" mode="widthFix"></image>

		<view class="bottombox">
			<view class="btn" @click="changeadd">{{ t('添加地址') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { delUserAddr, myAddrList } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				list: [],
				type: ''
			}
		},
		onLoad(option) {
			this.type = option.type || ''
		},
		onShow() {
			if (uni.getStorageSync('PawFamToken')) this.getlist()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getlist() {
				uni.showLoading({ title: this.t('加载中') })
				myAddrList().then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return
					}
					this.list = res.data || []
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			editadd(item) {
				uni.setStorageSync('addressEdit', item)
				uni.navigateTo({ url: '/pages/mine/addressDetail?type=edit' })
			},
			changeadd() {
				uni.navigateTo({ url: '/pages/mine/addressDetail' })
			},
			deladd(id) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定删除该地址吗？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('删除中') })
						delUserAddr({ addr_id: id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								uni.showToast({ icon: 'none', title: res.msg || this.t('删除失败') })
								return
							}
							this.getlist()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			toback(item) {
				if (this.type === 'order') {
					uni.setStorageSync('addressDefault', item)
					uni.navigateBack()
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.address-page {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 240rpx;
		box-sizing: border-box;
	}

	.address {
		display: flex;
		align-items: center;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 24rpx;
	}

	.address__left {
		flex: 1;
		min-width: 0;
	}

	.address__region {
		font-size: 26rpx;
		color: $paw-text-muted;
		line-height: 40rpx;
	}

	.address__tag {
		display: inline-block;
		background: $paw-brand;
		color: #fff;
		font-size: 22rpx;
		padding: 4rpx 16rpx;
		border-radius: 20rpx;
		margin-right: 12rpx;
	}

	.address__detail {
		font-size: 30rpx;
		color: $paw-text;
		font-weight: 500;
		padding: 16rpx 0 8rpx;
		line-height: 42rpx;
	}

	.address__name {
		font-size: 26rpx;
		color: $paw-text-secondary;
		line-height: 40rpx;
	}

	.address__right {
		height: 120rpx;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-left: 20rpx;
	}

	.kong {
		width: 60%;
		display: block;
		margin: 120rpx auto 0;
	}

	.bottombox {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 24rpx 40rpx calc(24rpx + env(safe-area-inset-bottom));
		background: linear-gradient(180deg, rgba(247, 251, 255, 0) 0%, $paw-bg 30%);
		box-sizing: border-box;
	}

	.btn {
		height: 92rpx;
		line-height: 92rpx;
		text-align: center;
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: $paw-radius-lg;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-btn;
	}
</style>

<template>
	<view class="mall">
		<GlassNavbar ref="navbar" :title="t('团购商品')" />

		<view class="grid">
			<view class="goods" v-for="(item, index) in list" :key="item.id || index" @click="gomalldetail(item.id)">
				<image :src="item.mainImg" mode="aspectFill"></image>
				<view class="goods__tit">{{ localizedName(item) }}</view>
				<view class="goods__price"><text>£</text>{{ item.price }}</view>
			</view>
			<image v-if="!list.length" class="kong" src="/static/image/kong.png" mode="widthFix"></image>
		</view>
		<AppLoading />
	</view>
</template>

<script>
	import { getShopList } from '@/services/utils/request.js'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AppLoading from '@/components/AppLoading/AppLoading.vue'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, AppLoading },
		mixins: [i18n],
		data() {
			return {
				list: [],
				page: 1,
				loadingMore: false
			}
		},
		onLoad() {
			this.getlist()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		onReachBottom() {
			this.loadMore()
		},
		methods: {
			getlist() {
				this.page = 1
				uni.showLoading({ title: this.t('加载中') })
				getShopList({
					page: 1,
					shop_type: 1,
					size: 50,
					brand: '',
					brand_en: '',
					cate: '',
					price_sort: 1,
					shop_id: '',
					shop_name: '',
					is_group: 1
				}).then((res) => {
					uni.hideLoading()
					this.list = (res && res.data) || []
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			loadMore() {
				if (this.loadingMore) return
				this.loadingMore = true
				this.page++
				uni.showLoading({ title: this.t('加载中') })
				getShopList({
					page: this.page,
					shop_type: 1,
					size: 50,
					brand: '',
					brand_en: '',
					cate: '',
					price_sort: 1,
					shop_id: '',
					shop_name: '',
					is_group: 1
				}).then((res) => {
					uni.hideLoading()
					this.loadingMore = false
					const rows = (res && res.data) || []
					if (rows.length) this.list = this.list.concat(rows)
					else this.page--
				}).catch(() => {
					uni.hideLoading()
					this.loadingMore = false
					this.page--
				})
			},
			gomalldetail(id) {
				uni.navigateTo({ url: '/pages/mall/goodsDetail?id=' + id })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.mall {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: 40rpx;
	}

	.grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding: 24rpx 28rpx 0;
	}

	.goods {
		width: 330rpx;
		margin-bottom: 28rpx;
		background: $paw-white;
		border-radius: 28rpx;
		overflow: hidden;
		box-shadow: $paw-shadow-card;
		padding-bottom: 20rpx;

		image {
			width: 330rpx;
			height: 330rpx;
			display: block;
		}

		&__tit {
			min-height: 60rpx;
			padding: 12rpx 20rpx 0;
			color: $paw-text;
			font-size: 24rpx;
			font-weight: 600;
			line-height: 32rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
		}

		&__price {
			padding: 8rpx 20rpx 0;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-brand-dark;

			text {
				font-size: 24rpx;
				margin-right: 4rpx;
			}
		}
	}

	.kong {
		width: 60%;
		margin: 80rpx auto 0;
		display: block;
	}
</style>

<template>
	<view class="mall">
		<view class="navbox">
			<view class="navbox__top">
				<uni-icons type="left" size="20" color="#1A2B3A" @click="navigateBack"></uni-icons>
				<view class="search">
					<input :placeholder="t('搜索商品')" v-model="keyword" confirm-type="search" @confirm="getlist" />
					<text @click="getlist">{{ t('搜索') }}</text>
				</view>
				<view class="cart" @click="gocart">
					<uni-icons type="cart" size="24" color="#1A2B3A"></uni-icons>
				</view>
			</view>
			<view class="screen">
				<view class="screen__item" @click="toggleSort">
					<text>{{ t('价格排序') }}</text>
					<view class="ico ico--sort" :class="{ 'ico--asc': sort, 'ico--desc': !sort }"></view>
				</view>
				<view class="screen__settings" @click="mallshow = !mallshow">
					<uni-icons type="settings-filled" color="#1EB3FF" size="22"></uni-icons>
				</view>
			</view>
			<view class="navbox__bag" :style="{ opacity: opacity }"></view>
		</view>

		<view class="banner-wrap">
			<swiper class="swiper" circular :autoplay="true">
				<swiper-item @click="goGroup">
					<view class="banner">
						<image
							:src="'/static/image/group_banner' + (localeState.lang === 'zhCN' ? '' : '_en') + '.png'"
							mode="aspectFill"
						></image>
					</view>
				</swiper-item>
			</swiper>
		</view>

		<view class="grid">
			<view class="goods" v-for="(item, index) in list" :key="item.id || index" @click="gomalldetail(item.id)">
				<image :src="item.mainImg" mode="aspectFill"></image>
				<view class="goods__tit">{{ localizedName(item) }}</view>
				<view class="goods__price"><text>£</text>{{ item.price }}</view>
			</view>
			<image v-if="!list.length" class="kong" src="/static/image/kong.png" mode="widthFix"></image>
		</view>

		<uni-popup ref="mallpop" type="top" @change="onPopChange">
			<view class="mallpop">
				<view class="mallpop__tit">{{ t('选择店铺') }}</view>
				<view class="mallpop__grid">
					<view class="tag" :class="{ active: shop_id === '' }" @click="pickShop('')">{{ t('全部') }}</view>
					<view class="tag" :class="{ active: shop_id === 0 }" @click="pickShop(0)">PawFam</view>
					<view
						class="tag"
						:class="{ active: shop_id == item.uid }"
						v-for="(item, index) in mallList"
						:key="index"
						@click="pickShop(item.uid)"
					>{{ item.shop_name }}</view>
				</view>
				<view class="mallpop__tit">{{ t('选择分类') }}</view>
				<view class="mallpop__grid">
					<view class="tag" :class="{ active: cate === '' }" @click="pickCate('')">{{ t('全部') }}</view>
					<view
						class="tag"
						:class="{ active: cate == item.id }"
						v-for="(item, index) in catelist"
						:key="index"
						@click="pickCate(item.id)"
					>{{ localizedName(item) }}</view>
				</view>
			</view>
		</uni-popup>
		<GuestAuthSheet ref="guestAuth" />
		<AppLoading />
	</view>
</template>

<script>
	import { getShopList, getCateList, getShopUser } from '@/services/utils/request.js'
	import AppLoading from '@/components/AppLoading/AppLoading.vue'
	import i18n from '@/locale/mixin.js'
	import GuestAuthSheet from '@/components/GuestAuthSheet/GuestAuthSheet.vue'

	export default {
		components: { AppLoading, GuestAuthSheet },
		mixins: [i18n],
		data() {
			return {
				list: [],
				cate: '',
				catelist: [],
				sort: true,
				page: 1,
				mallList: [],
				shop_id: '',
				mallshow: false,
				keyword: '',
				opacity: 0,
				loadingMore: false
			}
		},
		watch: {
			mallshow(val) {
				if (val) this.$refs.mallpop && this.$refs.mallpop.open()
				else this.$refs.mallpop && this.$refs.mallpop.close()
			}
		},
		onLoad() {
			this.getCateList()
			this.getMallList()
			this.getlist()
		},
		onReachBottom() {
			this.loadMore()
		},
		onPageScroll(e) {
			this.opacity = Math.min(1, e.scrollTop / 130)
		},
		methods: {
			navigateBack() {
				uni.navigateBack()
			},
			gocart() {
				if (!uni.getStorageSync('PawFamToken')) {
					this.$refs.guestAuth && this.$refs.guestAuth.open({ redirect: '/pages/mall/cart' })
					return
				}
				uni.navigateTo({ url: '/pages/mall/cart' })
			},
			toggleSort() {
				this.sort = !this.sort
				this.getlist()
			},
			onPopChange(e) {
				if (!e.show) this.mallshow = false
			},
			pickShop(id) {
				this.shop_id = id
				this.getlist()
			},
			pickCate(id) {
				this.cate = id
				this.getlist()
			},
			getMallList() {
				getShopUser().then((res) => {
					if (res.code === 200) this.mallList = res.data || []
				}).catch(() => {})
			},
			getCateList() {
				getCateList({
					cate: 0,
					shop_type: 1
				}).then((res) => {
					if (res.code === 200) this.catelist = res.data || []
				}).catch(() => {})
			},
			getlist() {
				this.mallshow = false
				this.page = 1
				uni.showLoading({ title: this.t('加载中') })
				getShopList({
					page: 1,
					shop_type: 1,
					size: 50,
					brand: '',
					brand_en: '',
					cate: this.cate,
					price_sort: this.sort ? 1 : 2,
					shop_id: this.shop_id,
					shop_name: this.keyword,
					is_group: 0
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
					size: 50,
					brand: '',
					brand_en: '',
					cate: this.cate,
					price_sort: this.sort ? 1 : 2,
					shop_id: this.shop_id,
					shop_name: this.keyword,
					is_group: 0,
					shop_type: 1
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
			goGroup() {
				uni.navigateTo({ url: '/pages/mall/group' })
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

	.navbox {
		position: sticky;
		top: 0;
		z-index: 100;
		padding-top: var(--status-bar-height);
		box-sizing: border-box;

		&__bag {
			z-index: -1;
			background: rgba(232, 247, 255, 0.96);
			position: absolute;
			inset: 0;
			box-shadow: 0 2px 12px rgba(30, 179, 255, 0.08);
		}

		&__top {
			display: flex;
			align-items: center;
			padding: 0 28rpx;
			height: 100rpx;
			gap: 16rpx;
		}
	}

	.search {
		flex: 1;
		display: flex;
		align-items: center;
		height: 64rpx;
		background: $paw-white;
		border-radius: 40rpx;
		border: 2rpx solid $paw-border-brand;
		padding-left: 28rpx;

		input {
			flex: 1;
			height: 64rpx;
			font-size: 28rpx;
			color: $paw-text;
		}

		text {
			padding: 0 24rpx;
			font-size: 26rpx;
			color: $paw-brand-dark;
			font-weight: 600;
		}
	}

	.cart {
		width: 48rpx;
		height: 48rpx;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.screen {
		display: flex;
		align-items: center;
		height: 80rpx;
		padding: 0 28rpx;

		&__item {
			display: flex;
			align-items: center;
			margin-right: 36rpx;

			text {
				color: $paw-text;
				font-size: 26rpx;
				font-weight: 600;
			}
		}

		&__settings {
			flex: 1;
			text-align: right;
		}
	}

	.ico {
		position: relative;
		width: 28rpx;
		height: 28rpx;
		margin-left: 10rpx;
		flex-shrink: 0;

		&--sort {
			&::before,
			&::after {
				content: '';
				position: absolute;
				left: 50%;
				width: 0;
				height: 0;
				border-left: 8rpx solid transparent;
				border-right: 8rpx solid transparent;
				transform: translateX(-50%);
			}

			&::before {
				top: 2rpx;
				border-bottom: 10rpx solid $paw-text-muted;
			}

			&::after {
				bottom: 2rpx;
				border-top: 10rpx solid $paw-text-muted;
			}

			&.ico--asc::before {
				border-bottom-color: $paw-brand;
			}

			&.ico--desc::after {
				border-top-color: $paw-brand;
			}
		}
	}

	.banner-wrap {
		margin-top: 8rpx;
	}

	.swiper {
		height: 300rpx;
	}

	.banner {
		margin: 0 28rpx;
		height: 300rpx;
		border-radius: 20rpx;
		overflow: hidden;
		background: $paw-brand-tint;

		image {
			width: 100%;
			height: 100%;
		}
	}

	.grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding: 32rpx 28rpx 0;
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

	.mallpop {
		width: 750rpx;
		padding: calc(var(--status-bar-height) + 200rpx) 32rpx 40rpx;
		background: linear-gradient(180deg, $paw-brand-tint 0%, #fff 55%);
		box-sizing: border-box;
		border-radius: 0 0 40rpx 40rpx;

		&__tit {
			color: $paw-text;
			font-size: 28rpx;
			font-weight: 600;
			margin: 12rpx 0 16rpx;
		}

		&__grid {
			display: flex;
			flex-wrap: wrap;
			gap: 16rpx;
			margin-bottom: 20rpx;
		}
	}

	.tag {
		padding: 12rpx 24rpx;
		border-radius: 999rpx;
		background: rgba(30, 179, 255, 0.1);
		color: $paw-text;
		font-size: 24rpx;

		&.active {
			background: $paw-gradient-brand;
			color: #fff;
			font-weight: 600;
		}
	}
</style>

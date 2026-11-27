<template>

	<view class="page">

		<GlassNavbar ref="navbar" :title="t('关注')" />



		<!-- <view class="search">

			<view class="search__zone" @click="pickZone">+{{ zone }}</view>

			<input

				class="search__input"

				v-model="keyword"

				type="number"

				:placeholder="t('搜索用户手机号')"

				confirm-type="search"

				@confirm="doSearch"

			/>

			<view class="search__btn" @click="doSearch">

				<uni-icons type="search" size="18" color="#FFFFFF"></uni-icons>

			</view>

		</view> -->



		<view class="list">

			<view class="row" v-for="(item, index) in list" :key="item.id || index" @click="goUserHome(item.id)">

				<image class="row__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

				<text class="row__name">{{ item.name || 'PawFam' }}</text>

				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>

			</view>

			<view class="empty" v-if="!loading && !list.length">{{ t('暂无关注') }}</view>

		</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import { attentionMember, searchAttention } from '@/services/utils/request.js'

	import i18n from '@/locale/mixin.js'



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				list: [],

				page: 1,

				noMore: false,

				loading: false,

				keyword: '',

				zone: '86',

				searching: false

			}

		},

		onLoad() {

			this.getList(false)

		},

		onReachBottom() {

			if (this.searching || this.loading || this.noMore) return

			this.page += 1

			this.getList(true)

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			pickZone() {

				uni.showActionSheet({

					itemList: ['+86', '+44'],

					success: (res) => {

						this.zone = res.tapIndex === 1 ? '44' : '86'

					}

				})

			},

			getList(append) {

				this.loading = true

				this.searching = false

				if (!append) uni.showLoading({ title: this.t('加载中') })

				attentionMember({

					page: this.page,

					size: 20

				}).then((res) => {

					if (!append) uni.hideLoading()

					this.loading = false

					const rows = Array.isArray(res.data) ? res.data : []

					if (!rows.length) this.noMore = true

					this.list = append ? this.list.concat(rows) : rows

				}).catch(() => {

					if (!append) uni.hideLoading()

					this.loading = false

					if (!append) this.list = []

				})

			},

			doSearch() {

				const phone = (this.keyword || '').trim()

				if (!phone) {

					this.page = 1

					this.noMore = false

					this.getList(false)

					return

				}

				this.searching = true

				uni.showLoading({ title: this.t('搜索中') })

				searchAttention({

					phone,

					prefix: this.zone

				}).then((res) => {

					uni.hideLoading()

					this.list = Array.isArray(res.data) ? res.data : []

					this.noMore = true

				}).catch(() => {

					uni.hideLoading()

					this.list = []

				})

			},

			goUserHome(id) {

				if (!id) return

				uni.navigateTo({ url: '/pages/user/userHome?id=' + id })

			}

		}

	}

</script>



<style lang="scss" scoped>

	.page {

		min-height: 100vh;

		background: $paw-bg;

		padding: 12rpx $page-padding-x 40rpx;

		box-sizing: border-box;

	}



	.search {

		display: flex;

		align-items: center;

		height: 72rpx;

		margin-bottom: 20rpx;

		padding: 0 8rpx 0 8rpx;

		background: $paw-white;

		border-radius: $paw-radius-pill;

		box-shadow: $paw-shadow-card;

		border: 1rpx solid rgba(30, 179, 255, 0.06);



		&__zone {

			padding: 0 16rpx 0 20rpx;

			font-size: $paw-font-md;

			font-weight: $paw-weight-semibold;

			color: $paw-brand-dark;

			border-right: 1rpx solid rgba(0, 0, 0, 0.08);

			line-height: 40rpx;

		}



		&__input {

			flex: 1;

			height: 72rpx;

			padding: 0 16rpx;

			font-size: $paw-font-base;

		}



		&__btn {

			width: 56rpx;

			height: 56rpx;

			margin-right: 4rpx;

			border-radius: 50%;

			background: $paw-gradient-brand;

			display: flex;

			align-items: center;

			justify-content: center;

		}

	}



	.row {

		display: flex;

		align-items: center;

		margin-bottom: 16rpx;

		padding: 20rpx 24rpx;

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;

		border: 1rpx solid rgba(30, 179, 255, 0.06);



		&__avatar {

			width: 88rpx;

			height: 88rpx;

			border-radius: 50%;

			background: #eee;

			flex-shrink: 0;

			border: 2rpx solid rgba(30, 179, 255, 0.12);

		}



		&__name {

			flex: 1;

			margin: 0 20rpx;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;

			overflow: hidden;

			text-overflow: ellipsis;

			white-space: nowrap;

		}

	}



	.empty {

		padding: 120rpx 0;

		text-align: center;

		font-size: 28rpx;

		color: $paw-text-muted;

	}

</style>


<template>

	<view class="page">

		<GlassNavbar ref="navbar" :title="t('粉丝')" />



		<view class="list">

			<view class="row" v-for="(item, index) in list" :key="item.id || index" @click="goUserHome(item.id)">

				<image class="row__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

				<text class="row__name">{{ item.name || 'PawFam' }}</text>

				<!-- <view class="row__btn" @click.stop="toggleFollow(item)">关注</view> -->

			</view>

			<view class="empty" v-if="!loading && !list.length">{{ t('暂无粉丝') }}</view>

		</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import { fansList, attention } from '@/services/utils/request.js'

	import i18n from '@/locale/mixin.js'



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				list: [],

				page: 1,

				noMore: false,

				loading: false

			}

		},

		onLoad() {

			this.getList(false)

		},

		onReachBottom() {

			if (this.loading || this.noMore) return

			this.page += 1

			this.getList(true)

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			getList(append) {

				this.loading = true

				if (!append) uni.showLoading({ title: this.t('加载中') })

				fansList({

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

			goUserHome(id) {

				if (!id) return

				uni.navigateTo({ url: '/pages/user/userHome?id=' + id })

			},

			toggleFollow(item) {

				if (!item || !item.id) return

				if (!uni.getStorageSync('PawFamToken')) {

					uni.navigateTo({ url: '/pages/login/login' })

					return

				}

				uni.showLoading({ title: this.t('提交中'), mask: true })

				attention({ to_uid: item.id }).then((res) => {

					uni.hideLoading()

					if (res.code !== 200) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })

					}

					uni.showToast({ icon: 'success', title: this.t('已关注') })

				}).catch(() => uni.hideLoading())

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



		&__btn {

			flex-shrink: 0;

			min-width: 112rpx;

			height: 48rpx;

			padding: 0 22rpx;

			line-height: 48rpx;

			text-align: center;

			box-sizing: border-box;

			border-radius: $paw-radius-pill;

			background: $paw-gradient-brand;

			color: $paw-white;

			font-size: $paw-font-md;

			font-weight: $paw-weight-semibold;

			box-shadow: 0 4rpx 12rpx rgba(30, 179, 255, 0.22);

		}

	}



	.empty {

		padding: 120rpx 0;

		text-align: center;

		font-size: 28rpx;

		color: $paw-text-muted;

	}

</style>


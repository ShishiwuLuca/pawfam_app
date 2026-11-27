<template>

	<view class="page">

		<GlassNavbar ref="navbar" :title="t('赞过')" />



		<view class="list">

			<view class="item" v-for="(item, index) in list" :key="item.articleId || index" @click="goDetail(item)">

				<view class="item__icon">

					<uni-icons type="heart-filled" size="22" color="#F72701"></uni-icons>

				</view>

				<view class="item__meta">

					<text class="item__title">{{ item.title || t('推文') }}</text>

					<text class="item__time">{{ formatTime(item.addTime) }}</text>

				</view>

				<image class="item__cover" :src="item.coverImage || '/static/logo.png'" mode="aspectFill"></image>

			</view>

			<view class="empty" v-if="!loading && !list.length">{{ t('暂无赞过的内容') }}</view>

		</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import { likeArticleList } from '@/services/utils/request.js'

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

			formatTime(val) {

				if (!val) return ''

				const s = String(val)

				return s.length >= 10 ? s.substring(0, 10) : s

			},

			getList(append) {

				this.loading = true

				if (!append) uni.showLoading({ title: this.t('加载中') })

				likeArticleList({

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

			goDetail(item) {

				if (!item || !item.articleId) return

				uni.navigateTo({ url: '/pages/community/articleDetail?id=' + item.articleId })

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



	.item {

		display: flex;

		align-items: center;

		margin-bottom: 20rpx;

		padding: 20rpx 24rpx;

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;

		border: 1rpx solid rgba(30, 179, 255, 0.06);



		&__icon {

			width: 64rpx;

			height: 64rpx;

			border-radius: 50%;

			background: rgba(247, 39, 1, 0.08);

			display: flex;

			align-items: center;

			justify-content: center;

			flex-shrink: 0;

		}



		&__meta {

			flex: 1;

			min-width: 0;

			margin: 0 20rpx;

		}



		&__title {

			display: block;

			font-size: 28rpx;

			font-weight: 600;

			color: $paw-text;

			overflow: hidden;

			text-overflow: ellipsis;

			white-space: nowrap;

		}



		&__time {

			display: block;

			margin-top: 8rpx;

			font-size: 22rpx;

			color: $paw-text-muted;

		}



		&__cover {

			width: 96rpx;

			height: 96rpx;

			border-radius: 16rpx;

			background: #eee;

			flex-shrink: 0;

		}

	}



	.empty {

		padding: 120rpx 0;

		text-align: center;

		font-size: 28rpx;

		color: $paw-text-muted;

	}

</style>


<template>
	<view class="ranking">
		<GlassNavbar ref="navbar" :title="t('邀请排行')" />

		<view class="list list--head">
			<view class="item">{{ t('邀请排名') }}</view>
			<view class="item">{{ t('用户') }}</view>
			<view class="item">{{ t('邀请人数') }}</view>
		</view>
		<scroll-view class="scroll" scroll-y>
			<view class="list" v-for="(item, index) in list" :key="index">
				<view class="item left">
					<image v-if="index < 3" :src="'/static/icon/ranking_' + (index + 1) + '.png'" mode="aspectFit"></image>
					<text v-else>{{ index + 1 }}</text>
				</view>
				<view class="item user">
					<image :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
					<text>{{ item.name || '-' }}</text>
				</view>
				<view class="item right">{{ item.total || 0 }}</view>
			</view>
			<view class="empty" v-if="!list.length">{{ t('暂无排行数据') }}</view>
		</scroll-view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { ranking } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return { list: [] }
		},
		onLoad() {
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getList() {
				uni.showLoading({ title: this.t('加载中') })
				ranking().then((res) => {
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
			}
		}
	}
</script>

<style lang="scss" scoped>
	.ranking {
		min-height: 100vh;
		background: $paw-bg;
		padding: 0 $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.scroll {
		height: 80vh;
	}

	.list {
		display: flex;
		align-items: center;
		height: 88rpx;
		background: $paw-white;
		border-radius: $paw-radius-lg;
		margin-bottom: 12rpx;
		box-shadow: $paw-shadow-card;

		&--head {
			margin-top: 8rpx;
			background: $paw-brand-tint;
			box-shadow: none;
			font-weight: $paw-weight-semibold;
		}

		.item {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 26rpx;
			color: $paw-text;
			min-width: 0;
		}

		.left image {
			width: 40rpx;
			height: 40rpx;
		}

		.user {
			image {
				width: 40rpx;
				height: 40rpx;
				border-radius: 50%;
				margin-right: 12rpx;
				flex-shrink: 0;
			}

			text {
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
		}
	}

	.empty {
		text-align: center;
		padding: 80rpx 0;
		color: $paw-text-muted;
		font-size: 28rpx;
	}
</style>

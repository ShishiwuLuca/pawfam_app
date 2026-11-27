<template>
	<view class="user-home">
		<GlassNavbar ref="navbar" :title="t('用户主页')" />

		<view class="profile">
			<image class="profile__avatar" :src="detail.userImg || '/static/logo.png'" mode="aspectFill"></image>
			<view class="profile__meta">
				<text class="profile__name">{{ detail.userName || 'PawFam' }}</text>
				<text class="profile__hint">{{ feedHint }}</text>
			</view>
			<view
				v-if="!isSelf"
				class="profile__btn"
				:class="{ 'profile__btn--ghost': detail.isSub == 1 }"
				@click="toggleFollow"
			>
				{{ detail.isSub == 1 ? t('已关注') : t('关注') }}
			</view>
		</view>

		<view class="section">
			<text class="section__tit">{{ t('TA的动态') }}</text>
		</view>

		<view class="feed">
			<view class="post" v-for="(item, index) in list" :key="item.id || index" @click="goPost(item)">
				<view class="post__hd">
					<text class="post__time">{{ item.createTime || '' }}</text>
					<view class="post__pets" v-if="item.pets && item.pets.length">
						<image
							v-for="(pet, pidx) in item.pets.slice(0, 3)"
							:key="pidx"
							class="post__pet"
							:src="pet.img || '/static/logo.png'"
							mode="aspectFill"
						></image>
					</view>
				</view>

				<view class="post__body">
					<text class="post__title">{{ item.title }}</text>
					<view
						class="post__imgs"
						v-if="postImages(item).length"
						:class="'count-' + Math.min(postImages(item).length, 3)"
					>
						<image
							class="post__img"
							v-for="(img, iidx) in postImages(item).slice(0, 9)"
							:key="iidx"
							:src="img"
							mode="aspectFill"
							@click.stop="previewImages(postImages(item), iidx)"
						></image>
					</view>
				</view>

				<view class="post__ft">
					<view class="post__action">
						<uni-icons type="chatbubble" size="18" color="#8A8A8A"></uni-icons>
						<text>{{ item.comment || 0 }}</text>
					</view>
					<view class="post__action">
						<uni-icons
							:type="item.isLike == 1 ? 'heart-filled' : 'heart'"
							size="18"
							:color="item.isLike == 1 ? '#F72701' : '#8A8A8A'"
						></uni-icons>
						<text :class="{ liked: item.isLike == 1 }">{{ item.like || 0 }}</text>
					</view>
				</view>
			</view>
			<view class="empty" v-if="!loading && !list.length">{{ t('暂无动态') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { othersHome, communityDynamics, attention } from '@/services/utils/request.js'
	import { getCachedUser } from '@/stores/session.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				id: '',
				detail: {},
				list: [],
				loading: false
			}
		},
		computed: {
			isSelf() {
				const uid = (getCachedUser() || {}).uid
				return uid && this.id && String(uid) === String(this.id)
			},
			feedHint() {
				if (this.list.length) {
					return this.t('共 {n} 条动态').replace('{n}', String(this.list.length))
				}
				return this.t('还没有发布动态')
			}
		},
		onLoad(option) {
			this.id = option.id || ''
			if (!this.id) {
				uni.showToast({ icon: 'none', title: this.t('用户不存在') })
				return
			}
			this.getDetail()
			this.getList()
		},
		onShow() {
			if (!uni.getStorageSync('user_home_need_refresh')) return
			uni.removeStorageSync('user_home_need_refresh')
			if (!this.id) return
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			normalizeImages(images) {
				if (!images) return []
				if (Array.isArray(images)) return images.filter(Boolean)
				if (typeof images === 'string') {
					return images.split(',').map((s) => s.trim()).filter(Boolean)
				}
				return []
			},
			postImages(item) {
				return this.normalizeImages(item && item.images)
			},
			previewImages(urls, current) {
				uni.previewImage({ urls, current: urls[current] || urls[0] })
			},
			ensureLogin() {
				if (uni.getStorageSync('PawFamToken')) return true
				uni.navigateTo({ url: '/pages/login/login' })
				return false
			},
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				othersHome({ uid: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					this.detail = res.data || {}
				}).catch(() => uni.hideLoading())
			},
			getList() {
				this.loading = true
				communityDynamics({
					page: 1,
					size: 100,
					uid: this.id
				}).then((res) => {
					this.loading = false
					this.list = Array.isArray(res.data) ? res.data : []
				}).catch(() => {
					this.loading = false
					this.list = []
				})
			},
			toggleFollow() {
				if (!this.ensureLogin()) return
				uni.showLoading({ title: this.t('提交中'), mask: true })
				attention({ to_uid: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.detail.isSub == 1 ? this.t('已取消关注') : this.t('关注成功') })
					this.getDetail()
				}).catch(() => uni.hideLoading())
			},
			goPost(item) {
				if (!item || !item.id) return
				uni.navigateTo({ url: '/pages/community/postDetail?id=' + item.id })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.user-home {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: 60rpx;
		box-sizing: border-box;
	}

	.profile {
		margin: 12rpx $page-padding-x 0;
		padding: 20rpx 24rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		border: 1rpx solid rgba(30, 179, 255, 0.06);
		display: flex;
		align-items: center;
		gap: 20rpx;

		&__avatar {
			width: 88rpx;
			height: 88rpx;
			border-radius: 50%;
			background: #eee;
			flex-shrink: 0;
			border: 2rpx solid rgba(30, 179, 255, 0.14);
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__name {
			display: block;
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__hint {
			display: block;
			margin-top: 6rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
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

			&--ghost {
				background: $paw-brand-tint;
				color: $paw-brand-dark;
				box-shadow: none;
				border: 2rpx solid rgba(30, 179, 255, 0.28);
				line-height: 44rpx;
			}
		}
	}

	.section {
		padding: 24rpx $page-padding-x 8rpx;

		&__tit {
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
		}
	}

	.feed {
		padding-bottom: 20rpx;
	}

	.post {
		margin: 0 $page-padding-x 24rpx;
		padding: 0;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		overflow: hidden;
		border: 1rpx solid rgba(30, 179, 255, 0.06);

		&__hd {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 24rpx 28rpx 0;
		}

		&__time {
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__pets {
			display: flex;
			flex-shrink: 0;
		}

		&__pet {
			width: 44rpx;
			height: 44rpx;
			border-radius: 12rpx;
			margin-left: -10rpx;
			border: 2rpx solid #fff;
			background: #eee;
		}

		&__body {
			padding: 20rpx 28rpx 8rpx;
		}

		&__title {
			display: block;
			font-size: 30rpx;
			color: $paw-text;
			line-height: 1.55;
			word-break: break-word;
		}

		&__imgs {
			display: flex;
			flex-wrap: wrap;
			margin-top: 20rpx;
			gap: 10rpx;

			&.count-1 .post__img {
				width: 100%;
				height: 360rpx;
			}

			&.count-2 .post__img {
				width: calc(50% - 5rpx);
				height: 260rpx;
			}

			&.count-3 .post__img {
				width: calc(33.33% - 7rpx);
				height: 210rpx;
			}
		}

		&__img {
			border-radius: 18rpx;
			background: #f2f2f2;
		}

		&__ft {
			display: flex;
			align-items: center;
			margin-top: 8rpx;
			padding: 8rpx 12rpx 12rpx;
			border-top: 1rpx solid rgba(30, 179, 255, 0.08);
		}

		&__action {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 10rpx;
			height: 72rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;

			.liked {
				color: #f72701;
			}
		}
	}

	.empty {
		padding: 100rpx 40rpx;
		text-align: center;
		font-size: 28rpx;
		color: $paw-text-muted;
	}
</style>

<template>
	<view class="detail">
		<GlassNavbar ref="navbar" :title="t('动态详情')" />

		<view class="post" v-if="Detail.id">
			<view class="post__user">
				<view class="post__user-main" @click="goUserHome(Detail.uid)">
					<image class="post__avatar" :src="Detail.img || '/static/logo.png'" mode="aspectFill"></image>
					<view class="post__meta">
						<text class="post__name">{{ Detail.name || 'PawFam' }}</text>
						<text class="post__time">{{ Detail.createTime || '' }}</text>
					</view>
				</view>
				<view class="post__pets" v-if="Detail.pets && Detail.pets.length">
					<image
						v-for="(pet, idx) in Detail.pets.slice(0, 3)"
						:key="idx"
						class="post__pet"
						:src="pet.img || '/static/logo.png'"
						mode="aspectFill"
					></image>
				</view>
				<uni-icons
					v-if="userinfo.uid == Detail.uid"
					type="trash"
					size="20"
					color="#acacac"
					@click="confirmAction(2)"
				></uni-icons>
				<uni-icons
					v-else-if="Detail.isReport == 0"
					type="info"
					size="20"
					color="#acacac"
					@click="confirmAction(1)"
				></uni-icons>
				<text class="post__reported" v-else>{{ t('已举报') }}</text>
			</view>

			<text class="post__title">{{ Detail.title }}</text>
			<view class="post__imgs" v-if="imageslist.length">
				<image
					class="post__img"
					v-for="(img, index) in imageslist"
					:key="index"
					:src="img"
					mode="widthFix"
					@click="preview(index)"
				></image>
			</view>

			<view class="post__actions">
				<view class="post__action" @click="openComment()">
					<uni-icons type="chatbubble" size="18" color="#8A8A8A"></uni-icons>
					<text>{{ Detail.comment || 0 }}</text>
				</view>
				<view class="post__action" @click="toggleLike">
					<uni-icons
						:type="Detail.isLike == 1 ? 'heart-filled' : 'heart'"
						size="18"
						:color="Detail.isLike == 1 ? '#F72701' : '#8A8A8A'"
					></uni-icons>
					<text :class="{ liked: Detail.isLike == 1 }">{{ Detail.like || 0 }}</text>
				</view>
			</view>
		</view>

		<view class="comments">
			<text class="comments__tit">{{ t('评论') }}</text>
			<view class="comment" v-for="(item, index) in pinglunlist" :key="item.id || index">
				<image class="comment__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<view class="comment__body">
					<view class="comment__head">
						<text class="comment__name">{{ item.name }}</text>
						<text class="comment__time">{{ (item.createTime || '').substring(0, 16) }}</text>
						<uni-icons
							v-if="userinfo.uid == item.commentUid"
							type="trash"
							size="18"
							color="#acacac"
							@click="confirmAction(3, item)"
						></uni-icons>
					</view>
					<text class="comment__content" @click="openComment(item)">{{ item.content }}</text>
					<view
						class="comment__reply"
						v-for="(reply, ridx) in (item.reply || [])"
						:key="ridx"
						@click="openComment(reply)"
					>
						<text class="comment__reply-name">{{ reply.replyUserName }}</text>
						<text> {{ t('回复') }} </text>
						<text class="comment__reply-name">{{ reply.userName }}</text>
						<text>：{{ reply.content }}</text>
					</view>
				</view>
			</view>
			<view class="empty" v-if="!pinglunlist.length">{{ t('暂无评论') }}</view>
		</view>

		<CommentPopup ref="commentPop" @confirm="submitComment" />
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import CommentPopup from '@/components/CommentPopup/CommentPopup.vue'
	import {
		communityReview,
		giveLike,
		announceDetail,
		reportAnnounce,
		delAnnounce,
		comment,
		delComment,
		commentReply
	} from '@/services/utils/request.js'
	import { getCachedUser, fetchUser } from '@/stores/session.js'
	import i18n from '@/locale/mixin.js'
	import { blockGuestAction } from '@/utils/guest.js'

	export default {
		components: { GlassNavbar, CommentPopup },
		mixins: [i18n],
		data() {
			return {
				id: '',
				Detail: {},
				imageslist: [],
				pinglunlist: [],
				page: 1,
				userinfo: getCachedUser(),
				commentId: '',
				pinglunId: '',
				announceId: '',
				noMore: false
			}
		},
		onLoad(option) {
			this.id = option.id || ''
			this.getDetail()
			this.getComments()
			fetchUser().then((u) => {
				this.userinfo = u || {}
			})
		},
		onReachBottom() {
			if (this.noMore) return
			this.page += 1
			this.getComments(true)
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			normalizeImages(images) {
				if (!images) return []
				if (Array.isArray(images)) return images.filter(Boolean)
				if (typeof images === 'string') return images.split(',').map((s) => s.trim()).filter(Boolean)
				return []
			},
			ensureLogin() {
				if (!uni.getStorageSync('PawFamToken')) {
					uni.navigateTo({ url: '/pages/login/login' })
					return false
				}
				if (blockGuestAction()) return false
				return true
			},
			goUserHome(uid) {
				if (!uid) return
				uni.navigateTo({ url: '/pages/user/userHome?id=' + uid })
			},
			preview(index) {
				uni.previewImage({ urls: this.imageslist, current: this.imageslist[index] })
			},
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				announceDetail({ announce_id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					this.Detail = res.data || {}
					this.imageslist = this.normalizeImages(this.Detail.images)
				}).catch(() => uni.hideLoading())
			},
			getComments(append) {
				communityReview({
					page: this.page,
					size: 20,
					announce_id: this.id
				}).then((res) => {
					const rows = (res.data && res.data.list) || []
					if (!rows.length) this.noMore = true
					this.pinglunlist = append ? this.pinglunlist.concat(rows) : rows
				})
			},
			openComment(item) {
				if (!this.ensureLogin()) return
				this.commentId = item && item.id ? item.id : ''
				this.$refs.commentPop && this.$refs.commentPop.open({
					title: this.commentId ? this.t('回复评论') : this.t('发表评论')
				})
			},
			submitComment(content) {
				this.$refs.commentPop && this.$refs.commentPop.setSubmitting(true)
				uni.showLoading({ title: this.t('提交中'), mask: true })
				const req = this.commentId
					? commentReply({ id: this.commentId, content })
					: comment({ id: this.id, content })
				req.then((res) => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('评论失败') })
					}
					this.Detail.comment = Number(this.Detail.comment || 0) + 1
					this.page = 1
					this.noMore = false
					this.getComments()
					this.commentId = ''
					this.$refs.commentPop && this.$refs.commentPop.close()
				}).catch(() => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
				})
			},
			toggleLike() {
				if (!this.ensureLogin()) return
				if (this._likeLock || !this.Detail) return

				const prevLike = this.Detail.isLike == 1 ? 1 : 0
				const prevCount = Number(this.Detail.like || 0)
				const nextLike = prevLike === 1 ? 0 : 1
				const nextCount = nextLike === 1 ? prevCount + 1 : Math.max(0, prevCount - 1)

				this._likeLock = true
				this.Detail.isLike = nextLike
				this.Detail.like = nextCount

				giveLike({ id: this.id }).then((res) => {
					this._likeLock = false
					if (res.code === 200) return
					this.Detail.isLike = prevLike
					this.Detail.like = prevCount
					uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
				}).catch(() => {
					this._likeLock = false
					this.Detail.isLike = prevLike
					this.Detail.like = prevCount
					uni.showToast({ icon: 'none', title: this.t('网络异常，请重试') })
				})
			},
			confirmAction(type, item) {
				if (!this.ensureLogin()) return
				const map = {
					1: this.t('确定要举报该动态吗？'),
					2: this.t('确定要删除该动态吗？'),
					3: this.t('确定要删除该评论吗？')
				}
				if (type === 3 && item) {
					this.announceId = item.announceId
					this.pinglunId = item.id
				}
				uni.showModal({
					title: this.t('提示'),
					content: map[type],
					success: (res) => {
						if (!res.confirm) return
						if (type === 1) this.doReport()
						else if (type === 2) this.doDeletePost()
						else if (type === 3) this.doDeleteComment()
					}
				})
			},
			doReport() {
				reportAnnounce({ id: this.id }).then((res) => {
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('举报失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已提交') })
					this.getDetail()
				})
			},
			doDeletePost() {
				delAnnounce({ id: this.id }).then((res) => {
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('删除失败') })
					}
					uni.setStorageSync('user_home_need_refresh', 1)
					uni.setStorageSync('community_need_refresh', 1)
					uni.showToast({ icon: 'success', title: this.t('已删除') })
					setTimeout(() => uni.navigateBack(), 500)
				})
			},
			doDeleteComment() {
				delComment({
					id: this.pinglunId,
					announce_id: this.announceId || this.id
				}).then((res) => {
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('删除失败') })
					}
					this.Detail.comment = Math.max(0, Number(this.Detail.comment || 0) - 1)
					this.page = 1
					this.noMore = false
					this.getComments()
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 16rpx $page-padding-x 60rpx;
		box-sizing: border-box;
	}

	.post {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;

		&__user {
			display: flex;
			align-items: center;
		}

		&__user-main {
			flex: 1;
			min-width: 0;
			display: flex;
			align-items: center;
		}

		&__avatar {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			background: #eee;
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			margin-left: 20rpx;
			min-width: 0;
		}

		&__name {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__time {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__pets {
			display: flex;
			margin-right: 12rpx;
		}

		&__pet {
			width: 48rpx;
			height: 48rpx;
			border-radius: 12rpx;
			margin-left: -12rpx;
			border: 2rpx solid #fff;
		}

		&__reported {
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__title {
			display: block;
			margin-top: 24rpx;
			font-size: 30rpx;
			color: $paw-text;
			line-height: 1.55;
			word-break: break-word;
		}

		&__imgs {
			margin-top: 20rpx;
		}

		&__img {
			width: 100%;
			border-radius: 16rpx;
			margin-bottom: 12rpx;
			background: #f2f2f2;
		}

		&__actions {
			display: flex;
			margin-top: 16rpx;
		}

		&__action {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 10rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;

			.liked {
				color: #f72701;
			}
		}
	}

	.comments {
		margin-top: 24rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;

		&__tit {
			display: block;
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
			margin-bottom: 16rpx;
		}
	}

	.comment {
		display: flex;
		padding: 20rpx 0;
		border-bottom: 1rpx solid rgba(30, 179, 255, 0.08);

		&:last-child {
			border-bottom: none;
		}

		&__avatar {
			width: 64rpx;
			height: 64rpx;
			border-radius: 50%;
			background: #eee;
			flex-shrink: 0;
		}

		&__body {
			flex: 1;
			margin-left: 16rpx;
			min-width: 0;
		}

		&__head {
			display: flex;
			align-items: center;
			gap: 12rpx;
		}

		&__name {
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__time {
			flex: 1;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__content {
			display: block;
			margin-top: 8rpx;
			font-size: 28rpx;
			color: $paw-text;
			line-height: 1.45;
		}

		&__reply {
			margin-top: 10rpx;
			padding: 12rpx 16rpx;
			background: $paw-brand-tint-2;
			border-radius: 12rpx;
			font-size: 24rpx;
			color: $paw-text-secondary;
			line-height: 1.4;
		}

		&__reply-name {
			color: $paw-brand-dark;
			font-weight: 500;
		}
	}

	.empty {
		padding: 40rpx 0;
		text-align: center;
		font-size: 26rpx;
		color: $paw-text-muted;
	}
</style>

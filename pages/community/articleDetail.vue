<template>
	<view class="article-detail">
		<GlassNavbar ref="navbar" :title="t('推文详情')" />

		<view class="head" v-if="detail.title">
			<text class="head__tit">{{ detail.title }}</text>
			<view class="head__tips">
				<text>{{ detail.view || 0 }} {{ t('阅读') }} | {{ detail.like || 0 }} {{ t('赞') }}</text>
				<text>{{ detail.add_time || detail.createTime || '' }}</text>
			</view>
		</view>

		<!-- #ifdef H5 -->
		<!-- <view class="content" v-if="detail.content" v-html="safeArticleHtml"></view> -->
		<!-- #endif -->
		<!-- #ifndef H5 -->
		<!-- <rich-text class="content" v-if="detail.content" :nodes="safeArticleNodes"></rich-text> -->
		<!-- #endif -->

		<image
			class="img"
			v-for="(item, index) in imgList"
			:key="index"
			:src="item"
			mode="widthFix"
			@click="preview(index)"
		></image>

		<view class="actions" v-if="detail.id || detail.title">
			<view class="actions__item" @click="openComment">
				<uni-icons type="chatbubble" size="18" color="#8A8A8A"></uni-icons>
				<text>{{ pingluncount }}</text>
			</view>
			<view class="actions__item" @click="toggleLike">
				<uni-icons
					:type="detail.is_like == 1 ? 'heart-filled' : 'heart'"
					size="18"
					:color="detail.is_like == 1 ? '#F72701' : '#8A8A8A'"
				></uni-icons>
				<text :class="{ liked: detail.is_like == 1 }">{{ detail.like || 0 }}</text>
			</view>
			<view class="actions__item" @click="shareLink">
				<uni-icons type="paperplane" size="18" color="#8A8A8A"></uni-icons>
				<text>{{ t('分享') }}</text>
			</view>
		</view>

		<view class="comments">
			<text class="comments__tit">{{ t('评论') }}</text>
			<view class="comment" v-for="(item, index) in pinglunlist" :key="item.id || index">
				<image class="comment__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<view class="comment__body">
					<view class="comment__head">
						<text class="comment__name">{{ item.name }}</text>
						<text class="comment__time">{{ item.createTime || '' }}</text>
						<uni-icons
							v-if="userinfo.uid == item.commentUid"
							type="trash"
							size="18"
							color="#acacac"
							@click="deleteComment(item.id)"
						></uni-icons>
					</view>
					<text class="comment__content">{{ item.content }}</text>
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
		articleDetail,
		articleLike,
		cancelArticleLike,
		commentArticleList,
		commentArticle,
		delCommentArticle
	} from '@/services/utils/request.js'
	import { getCachedUser, fetchUser } from '@/stores/session.js'
	import config from '@/services/utils/config.js'
	import i18n from '@/locale/mixin.js'
	import { blockGuestAction } from '@/utils/guest.js'

	export default {
		components: { GlassNavbar, CommentPopup },
		mixins: [i18n],
		data() {
			return {
				id: '',
				detail: {},
				imgList: [],
				pinglunlist: [],
				pingluncount: 0,
				page: 1,
				userinfo: getCachedUser(),
				noMore: false
			}
		},
		computed: {
			/** 推文 HTML：去掉 script / 事件属性，降低 XSS 面 */
			safeArticleHtml() {
				const raw = this.detail && this.detail.content
				if (!raw || typeof raw !== 'string') return ''
				return raw
					.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
					.replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '')
					.replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
					.replace(/javascript:/gi, '')
			},
			safeArticleNodes() {
				return this.safeArticleHtml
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
			isLoggedIn() {
				return !!uni.getStorageSync('PawFamToken')
			},
			ensureLogin() {
				if (this.isLoggedIn() && blockGuestAction()) return false
				if (this.isLoggedIn()) return true
				uni.showModal({
					title: this.t('提示'),
					content: this.t('请先登录'),
					confirmText: this.t('去登录'),
					cancelText: this.t('取消'),
					success: (r) => {
						if (r.confirm) {
							uni.navigateTo({ url: '/pages/login/login' })
						}
					}
				})
				return false
			},
			preview(index) {
				uni.previewImage({ urls: this.imgList, current: this.imgList[index] })
			},
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				articleDetail({ id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					this.detail = res.data || {}
					const info = this.detail.img_info || this.detail.imgInfo || ''
					this.imgList = typeof info === 'string'
						? info.split(',').map((s) => s.trim()).filter(Boolean)
						: []
				}).catch(() => uni.hideLoading())
			},
			getComments(append) {
				commentArticleList({
					article_id: this.id,
					page: this.page,
					size: 30
				}).then((res) => {
					if (!res || res.code !== 200) return
					const data = res.data || {}
					const rows = data.list || []
					if (!rows.length) this.noMore = true
					this.pingluncount = data.count != null ? data.count : (append ? this.pingluncount : rows.length)
					this.pinglunlist = append ? this.pinglunlist.concat(rows) : rows
					if (!append && data.count == null) this.pingluncount = rows.length
				}).catch(() => {})
			},
			openComment() {
				if (!this.ensureLogin()) return
				this.$refs.commentPop && this.$refs.commentPop.open({ title: this.t('发表评论') })
			},
			submitComment(content) {
				if (!this.ensureLogin()) return
				this.$refs.commentPop && this.$refs.commentPop.setSubmitting(true)
				uni.showLoading({ title: this.t('提交中'), mask: true })
				commentArticle({
					article_id: this.id,
					content
				}).then((res) => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('评论失败') })
					}
					this.page = 1
					this.noMore = false
					this.getComments()
					this.$refs.commentPop && this.$refs.commentPop.close()
				}).catch(() => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
				})
			},
			deleteComment(commentId) {
				if (!this.ensureLogin()) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定删除该评论吗？'),
					success: (modal) => {
						if (!modal.confirm) return
						delCommentArticle({
							id: commentId,
							article_id: this.id
						}).then((res) => {
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('删除失败') })
							}
							this.page = 1
							this.noMore = false
							this.getComments()
						})
					}
				})
			},
			toggleLike() {
				if (!this.ensureLogin()) return
				const liked = this.detail.is_like == 1
				const req = liked
					? cancelArticleLike({ id: this.id })
					: articleLike({ id: this.id })
				req.then((res) => {
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
					if (liked) {
						this.detail.is_like = 0
						this.detail.like = Math.max(0, Number(this.detail.like || 0) - 1)
					} else {
						this.detail.is_like = 1
						this.detail.like = Number(this.detail.like || 0) + 1
					}
				})
			},
			shareLink() {
				if (!this.id) {
					return uni.showToast({ icon: 'none', title: this.t('分享失败') })
				}
				const path = `/pages/community/articleDetail?id=${encodeURIComponent(this.id)}`
				const base = (config.h5BaseUrl || 'https://h5.petplusunova.com').replace(/\/$/, '')
				let shareUrl = `${base}/#${path}`
				// #ifdef H5
				if (typeof window !== 'undefined' && window.location) {
					shareUrl = `${window.location.origin}${window.location.pathname}#${path}`
				}
				// #endif
				const title = (this.detail && this.detail.title) || this.t('推文详情')
				const copyFallback = () => {
					uni.setClipboardData({
						data: `${title}\n${shareUrl}`,
						success: () => uni.showToast({ icon: 'none', title: this.t('链接已复制') })
					})
				}
				// #ifdef APP-PLUS
				uni.shareWithSystem({
					type: 'text',
					summary: title,
					href: shareUrl,
					success: () => {},
					fail: () => copyFallback()
				})
				// #endif
				// #ifndef APP-PLUS
				copyFallback()
				// #endif
			}
		}
	}
</script>

<style lang="scss" scoped>
	.article-detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 16rpx $page-padding-x 60rpx;
		box-sizing: border-box;
	}

	.head {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 32rpx 28rpx;

		&__tit {
			display: block;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.4;
		}

		&__tips {
			margin-top: 16rpx;
			display: flex;
			justify-content: space-between;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}

	.content {
		margin-top: 24rpx;
		padding: 28rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		font-size: 28rpx;
		color: $paw-text;
		line-height: 1.7;
		word-break: break-word;
	}

	.img {
		display: block;
		width: 100%;
		margin-top: 20rpx;
		border-radius: 16rpx;
		background: #f2f2f2;
	}

	.actions {
		margin-top: 24rpx;
		display: flex;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 24rpx 0;

		&__item {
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
			margin-bottom: 12rpx;
			color: $paw-text;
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
	}

	.empty {
		padding: 40rpx 0;
		text-align: center;
		color: $paw-text-muted;
		font-size: 26rpx;
	}
</style>

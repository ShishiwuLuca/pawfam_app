<template>
	<view class="community">
		<view class="tabs" :class="{ 'tabs--scrolled': opacity > 0.15 }">
			<view class="tabs__bag" :style="{ opacity: Math.max(opacity, 0.72) }"></view>
			<view class="tabs__inner">
				<view
					class="tabs__item"
					:class="{ active: tabindex === item.key }"
					v-for="item in tabs"
					:key="item.key"
					@click="switchTab(item.key)"
				>
					<text class="tabs__text">{{ item.name }}</text>
					<view class="tabs__indicator" v-if="tabindex === item.key"></view>
				</view>
				<view class="tabs__add" v-if="tabindex === 1" @click="goPublish">
					<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>
				</view>
			</view>
		</view>
		<view class="tabs-spacer"></view>

		<!-- 社区 / 关注 -->
		<view class="feed" v-if="tabindex === 1 || tabindex === 3">
			<view class="post" v-for="(item, index) in shequlist" :key="item.id || index" @click="goShequDetail(item)">
				<view class="post__hd">
					<image class="post__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
					<view class="post__meta">
						<view class="post__name-row">
							<text class="post__name">{{ item.name || 'PawFam' }}</text>
							<text class="post__tag" v-if="item.isReport == 1">{{ t('已举报') }}</text>
						</view>
						<text class="post__time">{{ item.createTime || '' }}</text>
					</view>
					<view class="post__pets" v-if="item.pets && item.pets.length">
						<image
							v-for="(pet, pidx) in item.pets.slice(0, 3)"
							:key="pidx"
							class="post__pet"
							:src="pet.img || '/static/logo.png'"
							mode="aspectFill"
						></image>
					</view>
					<view class="post__more" @click.stop="openPostMore(item, index)">
						<uni-icons type="more-filled" size="20" color="#A8A8A8"></uni-icons>
					</view>
				</view>

				<view class="post__body">
					<text class="post__title">{{ item.title }}</text>
					<view class="post__imgs" v-if="postImages(item).length" :class="'count-' + Math.min(postImages(item).length, 3)">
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
					<view class="post__action" @click.stop="openComment(item.id, index)">
						<uni-icons type="chatbubble" size="18" color="#8A8A8A"></uni-icons>
						<text>{{ item.comment || 0 }}</text>
					</view>
					<view class="post__action" @click.stop="toggleLike(item, index)">
						<uni-icons
							:type="item.isLike == 1 ? 'heart-filled' : 'heart'"
							size="18"
							:color="item.isLike == 1 ? '#F72701' : '#8A8A8A'"
						></uni-icons>
						<text :class="{ liked: item.isLike == 1 }">{{ item.like || 0 }}</text>
					</view>
					<view
						class="post__action post__action--report"
						v-if="!isOwnPost(item)"
						@click.stop="openPostMore(item, index)"
					>
						<uni-icons
							:type="item.isReport == 1 ? 'info-filled' : 'info'"
							size="18"
							:color="item.isReport == 1 ? '#1EB3FF' : '#8A8A8A'"
						></uni-icons>
						<text :class="{ reported: item.isReport == 1 }">{{ item.isReport == 1 ? t('已举报') : t('举报') }}</text>
					</view>
				</view>
			</view>
			<view class="empty" v-if="!loading && !shequlist.length">
				{{ tabindex === 3 ? t('暂无关注动态') : t('暂无社区动态') }}
			</view>
		</view>

		<!-- 推文 -->
		<view class="articles" v-if="tabindex === 2">
			<view class="search">
				<input
					class="search__input"
					:placeholder="t('搜索推文')"
					v-model="tuiwenSearch"
					confirm-type="search"
					@confirm="searchArticles"
				/>
				<view class="search__btn" @click="searchArticles">
					<image src="/static/icon/search.png" mode="aspectFit"></image>
				</view>
			</view>
			<view
				class="article"
				v-for="(item, index) in articleListData"
				:key="item.id || index"
				@click="goArticleDetail(item)"
			>
				<view class="article__cover-wrap">
					<image
						class="article__cover"
						:src="item.coverImage || item.cover_image || '/static/logo.png'"
						mode="aspectFill"
					></image>
				</view>
				<view class="article__body">
					<text class="article__tit">{{ item.title }}</text>
					<view class="article__ft">
						<view class="article__stats">
							<view class="article__stat">
								<uni-icons type="eye" size="14" color="#1EB3FF"></uni-icons>
								<text>{{ item.view || 0 }}</text>
							</view>
							<view class="article__stat">
								<uni-icons type="heart" size="14" color="#1EB3FF"></uni-icons>
								<text>{{ item.like || 0 }}</text>
							</view>
						</view>
						<uni-icons type="right" size="14" color="#C5C5C5"></uni-icons>
					</view>
				</view>
			</view>
			<view class="empty" v-if="!loading && !articleListData.length">{{ t('暂无推文') }}</view>
		</view>

		<tabBar currentPage="community"></tabBar>

		<!-- 放在 tabBar 之后，避免被底栏遮挡 -->
		<CommentPopup ref="commentPop" @confirm="submitComment" />
	</view>
</template>

<script>
	import tabBar from '@/components/zwy-tabBar/tabBar.vue'
	import CommentPopup from '@/components/CommentPopup/CommentPopup.vue'
	import {
		announceList,
		attentionList,
		articleList,
		giveLike,
		comment,
		reportAnnounce
	} from '@/services/utils/request.js'
	import { getCachedUser } from '@/stores/session.js'
	import i18n from '@/locale/mixin.js'
	import { blockGuestAction } from '@/utils/guest.js'

	export default {
		components: { tabBar, CommentPopup },
		mixins: [i18n],
		data() {
			return {
				opacity: 0,
				tabindex: 1,
				shequlist: [],
				articleListData: [],
				page: 1,
				tuiwenSearch: '',
				nowId: '',
				nowIndex: 0,
				loading: false,
				noMore: false,
				tabCache: {
					1: { list: [], page: 1, noMore: false, loaded: false },
					2: { list: [], page: 1, noMore: false, loaded: false },
					3: { list: [], page: 1, noMore: false, loaded: false }
				}
			}
		},
		computed: {
			tabs() {
				return [
					{ key: 1, name: this.t('社区') },
					{ key: 3, name: this.t('关注') },
					{ key: 2, name: this.t('推文') }
				]
			}
		},
		onLoad() {
			this.hydrateCacheFromStorage()
			const saved = uni.getStorageSync('community_tab')
			if (saved === 1 || saved === 2 || saved === 3) this.tabindex = Number(saved)
			// 底栏 reLaunch 会重建页面：有缓存则直接展示，不再重复请求
			this.restoreTab(this.tabindex)
			const cache = this.tabCache[this.tabindex]
			if (cache && cache.loaded) return
			this.loadList(false, true)
		},
		onShow() {
			if (!uni.getStorageSync('community_need_refresh')) return
			uni.removeStorageSync('community_need_refresh')
			this.tabCache[1].loaded = false
			if (this.tabindex !== 1) {
				this.switchTab(1)
			} else {
				this.restoreTab(1)
				this.loadList(false, true)
			}
		},
		onPullDownRefresh() {
			this.loadList(false, true).finally(() => uni.stopPullDownRefresh())
		},
		onReachBottom() {
			this.loadMore()
		},
		onPageScroll(e) {
			this.opacity = Math.min(1, e.scrollTop / 130)
		},
		methods: {
			hydrateCacheFromStorage() {
				try {
					const raw = uni.getStorageSync('community_tab_cache')
					if (!raw || typeof raw !== 'object') return
					;[1, 2, 3].forEach((key) => {
						const item = raw[key]
						if (!item || typeof item !== 'object') return
						this.tabCache[key] = {
							list: Array.isArray(item.list) ? item.list : [],
							page: item.page || 1,
							noMore: !!item.noMore,
							loaded: !!item.loaded
						}
					})
				} catch (e) {}
			},
			writeStorageCache() {
				try {
					const pack = {}
					;[1, 2, 3].forEach((key) => {
						const c = this.tabCache[key] || {}
						pack[key] = {
							list: Array.isArray(c.list) ? c.list.slice(0, 30) : [],
							page: c.page || 1,
							noMore: !!c.noMore,
							loaded: !!c.loaded
						}
					})
					uni.setStorageSync('community_tab_cache', pack)
				} catch (e) {}
			},
			persistCurrentTab() {
				const key = this.tabindex
				const cache = this.tabCache[key]
				if (!cache) return
				cache.list = key === 2 ? this.articleListData.slice() : this.shequlist.slice()
				cache.page = this.page
				cache.noMore = this.noMore
				this.writeStorageCache()
			},
			restoreTab(key) {
				const cache = this.tabCache[key] || { list: [], page: 1, noMore: false }
				this.page = cache.page || 1
				this.noMore = !!cache.noMore
				if (key === 2) {
					this.articleListData = Array.isArray(cache.list) ? cache.list.slice() : []
				} else {
					this.shequlist = Array.isArray(cache.list) ? cache.list.slice() : []
				}
			},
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
			ensureLogin() {
				if (!uni.getStorageSync('PawFamToken')) {
					uni.navigateTo({ url: '/pages/login/login' })
					return false
				}
				if (blockGuestAction()) return false
				return true
			},
			isOwnPost(item) {
				const uid = (getCachedUser() || {}).uid
				return uid && item && String(item.uid) === String(uid)
			},
			openPostMore(item, index) {
				if (!this.ensureLogin()) return
				if (this.isOwnPost(item)) {
					uni.showActionSheet({
						itemList: [this.t('查看详情')],
						success: (res) => {
							if (res.tapIndex === 0) this.goShequDetail(item)
						}
					})
					return
				}
				if (item.isReport == 1) {
					uni.showToast({ icon: 'none', title: this.t('已举报过该动态') })
					return
				}
				uni.showActionSheet({
					itemList: [this.t('举报该动态')],
					success: (res) => {
						if (res.tapIndex === 0) this.confirmReport(item, index)
					}
				})
			},
			confirmReport(item, index) {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定要举报该动态吗？'),
					success: (modal) => {
						if (!modal.confirm) return
						this.doReport(item, index)
					}
				})
			},
			doReport(item, index) {
				uni.showLoading({ title: this.t('提交中'), mask: true })
				reportAnnounce({ id: item.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('举报失败') })
					}
					const row = this.shequlist[index]
					if (row) row.isReport = 1
					this.persistCurrentTab()
					uni.showToast({ icon: 'success', title: this.t('已提交举报') })
				}).catch(() => {
					uni.hideLoading()
				})
			},
			switchTab(key) {
				if (this.tabindex === key) return
				this.persistCurrentTab()
				this.tabindex = key
				uni.setStorageSync('community_tab', key)
				this.restoreTab(key)
				if (!this.tabCache[key].loaded) {
					this.loadList(false, true)
				}
			},
			previewImages(urls, current) {
				uni.previewImage({ urls, current: urls[current] || urls[0] })
			},
			loadList(silent, force) {
				const key = this.tabindex
				if (!force && this.tabCache[key] && this.tabCache[key].loaded) {
					return Promise.resolve()
				}
				this.page = 1
				this.noMore = false
				let req
				if (key === 1) req = this.fetchAnnounce(false, silent)
				else if (key === 3) req = this.fetchAttention(false, silent)
				else if (key === 2) req = this.fetchArticles(false, silent)
				else req = Promise.resolve()
				return Promise.resolve(req).then(() => {
					if (this.tabCache[key]) this.tabCache[key].loaded = true
					this.persistCurrentTab()
				})
			},
			loadMore() {
				if (this.loading || this.noMore) return
				this.page += 1
				const key = this.tabindex
				let req
				if (key === 1) req = this.fetchAnnounce(true)
				else if (key === 3) req = this.fetchAttention(true)
				else if (key === 2) req = this.fetchArticles(true)
				return Promise.resolve(req).then(() => this.persistCurrentTab())
			},
			fetchAnnounce(append, silent) {
				this.loading = true
				if (!silent && !append) uni.showLoading({ title: this.t('加载中') })
				return announceList({
					page: this.page,
					size: 10,
					search: '',
					uid: uni.getStorageSync('PawFamUID') || ''
				}).then((res) => {
					if (!silent) uni.hideLoading()
					this.loading = false
					const rows = Array.isArray(res.data) ? res.data : []
					if (!rows.length) this.noMore = true
					this.shequlist = append ? this.shequlist.concat(rows) : rows
				}).catch(() => {
					if (!silent) uni.hideLoading()
					this.loading = false
					// 失败时保留已展示的缓存，不清空
				})
			},
			fetchAttention(append, silent) {
				if (!uni.getStorageSync('PawFamToken')) {
					this.shequlist = []
					this.tabCache[3].loaded = true
					this.writeStorageCache()
					uni.showToast({ icon: 'none', title: this.t('请先登录') })
					return Promise.resolve()
				}
				this.loading = true
				if (!silent && !append) uni.showLoading({ title: this.t('加载中') })
				return attentionList({
					page: this.page,
					size: 10
				}).then((res) => {
					if (!silent) uni.hideLoading()
					this.loading = false
					const rows = Array.isArray(res.data) ? res.data : []
					if (!rows.length) this.noMore = true
					this.shequlist = append ? this.shequlist.concat(rows) : rows
				}).catch(() => {
					if (!silent) uni.hideLoading()
					this.loading = false
				})
			},
			fetchArticles(append, silent) {
				this.loading = true
				if (!silent && !append) uni.showLoading({ title: this.t('加载中') })
				return articleList({
					page: this.page,
					size: 10,
					type: 1,
					title: this.tuiwenSearch,
					lang: 0
				}).then((res) => {
					if (!silent) uni.hideLoading()
					this.loading = false
					const rows = Array.isArray(res.data) ? res.data : []
					if (!rows.length) this.noMore = true
					this.articleListData = append ? this.articleListData.concat(rows) : rows
				}).catch(() => {
					if (!silent) uni.hideLoading()
					this.loading = false
				})
			},
			searchArticles() {
				this.tabCache[2].loaded = false
				this.loadList(false, true)
			},
			goShequDetail(item) {
				uni.navigateTo({ url: '/pages/community/postDetail?id=' + item.id })
			},
			goArticleDetail(item) {
				uni.navigateTo({ url: '/pages/community/articleDetail?id=' + item.id })
			},
			goPublish() {
				if (!this.ensureLogin()) return
				uni.navigateTo({ url: '/pages/community/publish' })
			},
			openComment(id, index) {
				if (!this.ensureLogin()) return
				this.nowId = id
				this.nowIndex = index
				this.$refs.commentPop && this.$refs.commentPop.open({ title: this.t('发表评论') })
			},
			submitComment(content) {
				this.$refs.commentPop && this.$refs.commentPop.setSubmitting(true)
				uni.showLoading({ title: this.t('提交中'), mask: true })
				comment({
					id: this.nowId,
					content
				}).then((res) => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('评论失败') })
					}
					const row = this.shequlist[this.nowIndex]
					if (row) row.comment = Number(row.comment || 0) + 1
					this.persistCurrentTab()
					uni.showToast({ icon: 'success', title: this.t('评论成功') })
					this.$refs.commentPop && this.$refs.commentPop.close()
					this.nowId = ''
				}).catch(() => {
					uni.hideLoading()
					this.$refs.commentPop && this.$refs.commentPop.setSubmitting(false)
				})
			},
			toggleLike(item, index) {
				if (!this.ensureLogin()) return
				const row = this.shequlist[index]
				if (!row || row._likeLock) return

				const prevLike = row.isLike == 1 ? 1 : 0
				const prevCount = Number(row.like || 0)
				const nextLike = prevLike === 1 ? 0 : 1
				const nextCount = nextLike === 1 ? prevCount + 1 : Math.max(0, prevCount - 1)

				row._likeLock = true
				row.isLike = nextLike
				row.like = nextCount
				this.persistCurrentTab()

				giveLike({ id: item.id }).then((res) => {
					row._likeLock = false
					if (res.code === 200) return
					row.isLike = prevLike
					row.like = prevCount
					this.persistCurrentTab()
					uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
				}).catch(() => {
					row._likeLock = false
					row.isLike = prevLike
					row.like = prevCount
					this.persistCurrentTab()
					uni.showToast({ icon: 'none', title: this.t('网络异常，请重试') })
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.community {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;
		@include paw-page-tabbar-pad;
	}

	.tabs {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 99;
		padding: calc(var(--status-bar-height) + 12rpx) $page-padding-x 0;
		box-sizing: border-box;

		&--scrolled {
			.tabs__bag {
				box-shadow: 0 8rpx 28rpx rgba(30, 179, 255, 0.08);
			}
		}

		&__bag {
			position: absolute;
			inset: 0;
			z-index: 0;
			background: rgba(255, 255, 255, 0.86);
			backdrop-filter: blur(20px);
			-webkit-backdrop-filter: blur(20px);
			border-bottom: 1rpx solid rgba(30, 179, 255, 0.08);
			transition: box-shadow 0.2s ease;
		}

		&__inner {
			position: relative;
			z-index: 1;
			display: flex;
			align-items: flex-end;
			gap: 8rpx;
			height: 80rpx;
		}

		&__add {
			margin-left: auto;
			margin-bottom: 8rpx;
			width: 72rpx;
			height: 72rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 20rpx;
			background: rgba(30, 179, 255, 0.16);
			border: 1rpx solid rgba(30, 179, 255, 0.22);
			backdrop-filter: blur(12px);
			-webkit-backdrop-filter: blur(12px);
			box-shadow: 0 6rpx 16rpx rgba(30, 179, 255, 0.12);

			&:active {
				opacity: 0.85;
				transform: scale(0.96);
			}

			image {
				width: 36rpx;
				height: 36rpx;
			}
		}

		&__item {
			position: relative;
			min-width: 112rpx;
			height: 80rpx;
			padding: 0 20rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			box-sizing: border-box;
		}

		&__text {
			font-size: 30rpx;
			font-weight: 500;
			color: $paw-text-muted;
			line-height: 1.2;
			transition: color 0.2s ease, font-weight 0.2s ease, transform 0.2s ease;
		}

		&__indicator {
			position: absolute;
			left: 50%;
			bottom: 10rpx;
			width: 36rpx;
			height: 6rpx;
			margin-left: -18rpx;
			border-radius: 999rpx;
			background: $paw-gradient-brand-h;
		}

		&__item.active {
			.tabs__text {
				color: $paw-text;
				font-weight: 700;
				font-size: 34rpx;
				transform: translateY(-2rpx);
			}
		}
	}

	.tabs-spacer {
		height: calc(var(--status-bar-height) + 104rpx);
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
			padding: 28rpx 28rpx 0;
		}

		&__avatar {
			width: 76rpx;
			height: 76rpx;
			border-radius: 50%;
			background: #ececec;
			flex-shrink: 0;
			border: 2rpx solid rgba(30, 179, 255, 0.12);
		}

		&__meta {
			flex: 1;
			margin-left: 20rpx;
			min-width: 0;
		}

		&__name-row {
			display: flex;
			align-items: center;
			gap: 12rpx;
			min-width: 0;
		}

		&__name {
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			max-width: 280rpx;
		}

		&__tag {
			flex-shrink: 0;
			font-size: 20rpx;
			line-height: 1;
			padding: 6rpx 12rpx;
			border-radius: 999rpx;
			color: $paw-brand-dark;
			background: $paw-brand-tint;
		}

		&__time {
			display: block;
			margin-top: 6rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__pets {
			display: flex;
			margin-right: 4rpx;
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

		&__more {
			width: 56rpx;
			height: 56rpx;
			margin-left: 4rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			flex-shrink: 0;
			border-radius: 50%;

			&:active {
				background: rgba(0, 0, 0, 0.04);
			}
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
			border-radius: 16rpx;

			&:active {
				background: rgba(30, 179, 255, 0.06);
			}

			.liked {
				color: #f72701;
			}

			.reported {
				color: $paw-brand-dark;
			}

			&--report {
				flex: 1.1;
			}
		}
	}

	.search {
		display: flex;
		align-items: center;
		margin: 0 $page-padding-x 24rpx;
		height: 72rpx;
		padding: 0 8rpx 0 28rpx;
		background: $paw-white;
		border-radius: $paw-radius-pill;
		box-shadow: $paw-shadow-card;

		&__input {
			flex: 1;
			height: 72rpx;
			font-size: 28rpx;
		}

		&__btn {
			width: 64rpx;
			height: 64rpx;
			display: flex;
			align-items: center;
			justify-content: center;

			image {
				width: 36rpx;
				height: 36rpx;
			}
		}
	}

	.article {
		display: flex;
		align-items: stretch;
		margin: 0 $page-padding-x 20rpx;
		padding: 20rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		border: 1rpx solid rgba(30, 179, 255, 0.06);
		overflow: hidden;

		&:active {
			transform: scale(0.985);
			background: $paw-brand-tint-2;
		}

		&__cover-wrap {
			width: 176rpx;
			height: 176rpx;
			border-radius: 20rpx;
			overflow: hidden;
			flex-shrink: 0;
			background: linear-gradient(145deg, $paw-brand-tint 0%, #e8eef3 100%);
		}

		&__cover {
			width: 100%;
			height: 100%;
			display: block;
		}

		&__body {
			flex: 1;
			margin-left: 22rpx;
			min-width: 0;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			padding: 4rpx 0;
		}

		&__tit {
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.45;
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			overflow: hidden;
			word-break: break-word;
		}

		&__ft {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-top: 16rpx;
		}

		&__stats {
			display: flex;
			align-items: center;
			gap: 12rpx;
		}

		&__stat {
			display: flex;
			align-items: center;
			gap: 6rpx;
			padding: 6rpx 14rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand-tint;
			font-size: 22rpx;
			color: $paw-brand-dark;
			line-height: 1;
		}
	}

	.empty {
		padding: 120rpx 40rpx;
		text-align: center;
		font-size: 28rpx;
		color: $paw-text-muted;
	}
</style>

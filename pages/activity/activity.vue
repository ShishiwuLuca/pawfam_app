<template>
	<view class="activity">
		<!-- 顶栏 Tab -->
		<view class="top-tabs" :class="{ 'top-tabs--scrolled': navScrolled }">
			<view class="top-tabs__bag"></view>
			<scroll-view
				class="top-tabs__scroll"
				scroll-x
				:scroll-left="tabScrollLeft"
				scroll-with-animation
				:show-scrollbar="false"
				enable-flex
			>
				<view class="top-tabs__inner">
					<view
						class="top-tabs__item"
						:id="'act-tab-' + item.key"
						:class="{ 'top-tabs__item--active': topTab === item.key }"
						v-for="item in topTabs"
						:key="item.key"
						@click="switchTopTab(item.key)"
					>
						<text class="top-tabs__text">{{ item.name }}</text>
						<view class="top-tabs__line" v-if="topTab === item.key"></view>
					</view>
				</view>
			</scroll-view>
		</view>
		<view class="top-tabs-spacer"></view>

		<!-- 发现活动 -->
		<view v-if="topTab === 'discover'" class="discover">
			<!-- 城市 + 搜索
			<view class="toolbar">
				<view class="city" @click="onCityTap">
					<uni-icons type="location-filled" size="16" color="#1EB3FF"></uni-icons>
					<text class="city__name">{{ city }}</text>
					<uni-icons type="bottom" size="12" color="#A8A8A8"></uni-icons>
				</view>
				<view class="search">
					<uni-icons type="search" size="16" color="#A8A8A8"></uni-icons>
					<input
						class="search__input"
						v-model="keyword"
						placeholder="搜索活动或地点"
						confirm-type="search"
						@confirm="onSearch"
					/>
				</view>
			</view>
			-->

			<!-- 精选大卡 -->
			<view class="hero" @click="goDetail(featured)">
				<image class="hero__img" :src="featured.cover" mode="aspectFill"></image>
				<view class="hero__mask"></view>
				<view class="hero__badge">{{ t('官方活动') }}</view>
				<view class="hero__like" @click.stop="toggleLike(featured)">
					<uni-icons
						:type="featured.liked ? 'heart-filled' : 'heart'"
						size="16"
						:color="featured.liked ? '#FF4D6A' : '#fff'"
					></uni-icons>
					<text>{{ featured.likes }}</text>
				</view>
				<view class="hero__body">
					<text class="hero__title">{{ t(featured.title) }}</text>
					<view class="hero__row">
						<uni-icons type="calendar" size="14" color="rgba(255,255,255,0.9)"></uni-icons>
						<text>{{ formatTime(featured.time) }}</text>
					</view>
					<view class="hero__row">
						<uni-icons type="location" size="14" color="rgba(255,255,255,0.9)"></uni-icons>
						<text>{{ featured.place }}</text>
					</view>
					<view class="hero__foot">
						<view class="avatars">
							<image
								v-for="(av, i) in featured.avatars"
								:key="i"
								class="avatars__item"
								:src="av"
								mode="aspectFill"
							></image>
						</view>
						<text class="hero__join">{{ featured.joined }}/{{ featured.capacity }} {{ t('参加') }}</text>
					</view>
				</view>
			</view>

			<!-- 即将到来 -->
			<view class="section">
				<view class="section__hd">
					<text class="section__title">{{ t('即将到来的活动') }}</text>
					<!-- <view class="section__more" @click="onMore('upcoming')">
						<text>{{ t('查看更多') }}</text>
						<uni-icons type="right" size="12" color="#A8A8A8"></uni-icons>
					</view> -->
				</view>
				<view
					class="list-card"
					v-for="item in upcoming"
					:key="item.id"
					@click="goDetail(item)"
				>
					<view class="list-card__main">
						<view class="list-card__cover-wrap">
							<image class="list-card__cover" :src="item.cover" mode="aspectFill"></image>
							<view class="list-card__badge">{{ t('官方活动') }}</view>
						</view>
						<view class="list-card__body">
							<text class="list-card__title">{{ t(item.title) }}</text>
							<view class="list-card__row">
								<uni-icons class="list-card__icon" type="calendar" size="13" color="#A8A8A8"></uni-icons>
								<text class="list-card__meta">{{ formatTime(item.time) }}</text>
							</view>
							<view class="list-card__row">
								<uni-icons class="list-card__icon" type="location" size="13" color="#A8A8A8"></uni-icons>
								<text class="list-card__meta">{{ item.place }}</text>
							</view>
						</view>
					</view>
					<view class="list-card__divider"></view>
					<view class="list-card__foot">
						<view class="avatars avatars--sm">
							<image
								v-for="(av, i) in item.avatars"
								:key="i"
								class="avatars__item"
								:src="av"
								mode="aspectFill"
							></image>
						</view>
						<text class="list-card__join">{{ item.joined }}/{{ item.capacity }} {{ t('参加') }}</text>
					</view>
				</view>
			</view>

			<!-- 过往回顾 -->
			<view class="section">
				<view class="section__hd">
					<text class="section__title">{{ t('过往活动回顾') }}</text>
					<!-- <view class="section__more" @click="onMore('past')">
						<text>{{ t('查看更多') }}</text>
						<uni-icons type="right" size="12" color="#A8A8A8"></uni-icons>
					</view> -->
				</view>
				<view class="past-grid">
					<view
						class="past-card"
						v-for="item in past"
						:key="item.id"
						@click="goDetail(item)"
					>
						<image class="past-card__img" :src="item.cover" mode="aspectFill"></image>
						<view class="past-card__like">
							<uni-icons type="heart-filled" size="12" color="#fff"></uni-icons>
							<text>{{ item.likes }}</text>
						</view>
					</view>
				</view>
			</view>

			<view class="page-bottom"></view>
		</view>

		<!-- 活动分享 -->
		<view v-else-if="topTab === 'share'" class="share">
			<!-- 发帖入口
			<view class="share-composer" @click="onShareCompose">
				<image class="share-composer__avatar" :src="myAvatar" mode="aspectFill"></image>
				<view class="share-composer__input">
					<text class="share-composer__ph">既然来了探讨一番吧</text>
					<view class="share-composer__cam" @click.stop="onShareCompose">
						<uni-icons type="camera" size="20" color="#A8A8A8"></uni-icons>
					</view>
				</view>
			</view>
			-->

			<view
				class="share-card"
				v-for="item in sharePosts"
				:key="item.id"
				@click="onSharePost(item)"
			>
				<view class="share-card__hd">
					<image class="share-card__avatar" :src="item.avatar" mode="aspectFill"></image>
					<view class="share-card__meta">
						<text class="share-card__name">{{ item.name }}</text>
						<text class="share-card__time">{{ item.time }}</text>
					</view>
				</view>
				<text class="share-card__title">{{ t(item.title) }}</text>
				<view
					class="share-gallery"
					:class="'share-gallery--' + Math.min(item.images.length, 3)"
					v-if="item.images && item.images.length"
				>
					<image
						class="share-gallery__main"
						:src="item.images[0]"
						mode="aspectFill"
						@click.stop="previewShare(item.images, 0)"
					></image>
					<view class="share-gallery__side" v-if="item.images.length > 1">
						<image
							class="share-gallery__sm"
							:src="item.images[1]"
							mode="aspectFill"
							@click.stop="previewShare(item.images, 1)"
						></image>
						<image
							v-if="item.images[2]"
							class="share-gallery__sm"
							:src="item.images[2]"
							mode="aspectFill"
							@click.stop="previewShare(item.images, 2)"
						></image>
					</view>
				</view>
				<view class="share-card__ft">
					<view class="share-card__likes" @click.stop="toggleShareLike(item)">
						<uni-icons
							:type="item.liked ? 'hand-up-filled' : 'hand-up'"
							size="18"
							:color="item.liked ? '#1EB3FF' : '#8A8A8A'"
						></uni-icons>
						<view class="share-card__like-avs">
							<image
								v-for="(av, i) in item.likeAvatars"
								:key="i"
								class="share-card__like-av"
								:src="av"
								mode="aspectFill"
							></image>
						</view>
						<text>{{ item.likeCount }} {{ t('人点赞') }}</text>
					</view>
					<!-- <view class="share-card__comments" @click.stop="onShareComment(item)">
						<uni-icons type="chatbubble" size="16" color="#8A8A8A"></uni-icons>
						<text>{{ item.commentCount }}</text>
					</view> -->
				</view>
			</view>

			<view class="page-bottom"></view>
		</view>

		<!-- 我的行程表 -->
		<view v-else-if="topTab === 'schedule'" class="schedule">
			<view v-if="loggedIn">
				<view class="schedule-filter" @click="onScheduleFilter">
					<text>{{ scheduleFilterLabel }}</text>
					<uni-icons type="bottom" size="12" color="#1A2B3A"></uni-icons>
				</view>

				<view class="schedule-sec" v-if="showScheduleUpcoming">
					<text class="schedule-sec__tit">{{ t('即将参加') }}</text>
					<view
						class="schedule-card schedule-card--upcoming"
						v-for="item in scheduleUpcoming"
						:key="item.id"
						@click="goDetail(item)"
					>
						<view class="schedule-card__date">
							<text class="schedule-card__date-m">{{ joinParts(item).month }}</text>
							<text class="schedule-card__date-d">{{ joinParts(item).day }}</text>
						</view>
						<image class="schedule-card__cover" :src="item.cover" mode="aspectFill"></image>
						<view class="schedule-card__body">
							<view class="schedule-card__hd">
								<text class="schedule-card__title">{{ t(item.title) }}</text>
								<text class="schedule-card__tag">{{ t('已报名') }}</text>
							</view>
							<view class="schedule-card__row">
								<uni-icons class="schedule-card__icon" type="calendar" size="12" color="#A8A8A8"></uni-icons>
								<text class="schedule-card__meta">{{ formatTime(item.time) }}</text>
							</view>
							<view class="schedule-card__row">
								<uni-icons class="schedule-card__icon" type="location" size="12" color="#A8A8A8"></uni-icons>
								<text class="schedule-card__meta">{{ item.place }}</text>
							</view>
						</view>
					</view>
				</view>

				<view class="schedule-sec" v-if="showSchedulePast">
					<text class="schedule-sec__tit">{{ t('已参加') }}</text>
					<view
						class="schedule-card schedule-card--past"
						v-for="item in schedulePast"
						:key="item.id"
						@click="goDetail(item)"
					>
						<image class="schedule-card__cover" :src="item.cover" mode="aspectFill"></image>
						<view class="schedule-card__body">
							<view class="schedule-card__hd">
								<text class="schedule-card__title">{{ t(item.title) }}</text>
								<text class="schedule-card__tag schedule-card__tag--done">{{ t('已参加') }}</text>
							</view>
							<view class="schedule-card__row">
								<uni-icons class="schedule-card__icon" type="calendar" size="12" color="#A8A8A8"></uni-icons>
								<text class="schedule-card__meta">{{ formatTime(item.time) }}</text>
							</view>
							<view class="schedule-card__row">
								<uni-icons class="schedule-card__icon" type="location" size="12" color="#A8A8A8"></uni-icons>
								<text class="schedule-card__meta">{{ item.place }}</text>
							</view>
						</view>
					</view>
				</view>

				<view class="schedule-empty" v-if="!showScheduleUpcoming && !showSchedulePast">
					<text>{{ t('暂无行程') }}</text>
				</view>
			</view>

			<view v-else class="schedule-login">
				<text class="schedule-login__tit">{{ t('登录后查看我的行程') }}</text>
				<text class="schedule-login__desc">{{ t('报名与已参加的活动都会出现在这里') }}</text>
				<view class="schedule-login__btn" @click="goLogin">{{ t('去登录') }}</view>
			</view>

			<view class="page-bottom"></view>
		</view>

		<!-- 推文（自社区页复制） -->
		<view v-else-if="topTab === 'articles'" class="articles">
			<view class="articles-search">
				<input
					class="articles-search__input"
					:placeholder="t('搜索推文')"
					v-model="tuiwenSearch"
					confirm-type="search"
					@confirm="searchArticles"
				/>
				<view class="articles-search__btn" @click="searchArticles">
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
			<view class="articles-empty" v-if="!articleLoading && !articleListData.length">{{ t('暂无推文') }}</view>
			<view class="page-bottom"></view>
		</view>

		<tabBar currentPage="activity"></tabBar>
	</view>
</template>

<script>
	import tabBar from '@/components/zwy-tabBar/tabBar.vue'
	import i18n from '@/locale/mixin.js'
	import { getCachedUser } from '@/stores/session.js'
	import { articleList } from '@/services/utils/request.js'
	import { getAcceptLanguage } from '@/locale/index.js'
	import { getActivityPageMock, localizeActivityTime, localizeJoinParts } from './mock.js'
	import {
		applyActivityLikeState,
		applyActivityListLikes,
		applyShareLikeState,
		applyShareListLikes,
		persistActivityLike,
		persistShareLike
	} from './likes.js'

	function buildPageData() {
		const pageMock = getActivityPageMock()
		return {
			featured: applyActivityLikeState({ ...pageMock.featured }),
			upcoming: applyActivityListLikes(pageMock.upcoming),
			past: applyActivityListLikes(pageMock.past),
			scheduleUpcoming: pageMock.scheduleUpcoming,
			schedulePast: pageMock.schedulePast,
			sharePosts: applyShareListLikes(pageMock.sharePosts)
		}
	}

	const pageData = buildPageData()

	export default {
		components: { tabBar },
		mixins: [i18n],
		data() {
			return {
				topTab: 'discover',
				city: 'London',
				keyword: '',
				navScrolled: false,
				featured: pageData.featured,
				upcoming: pageData.upcoming,
				past: pageData.past,
				scheduleFilter: 'all',
				scheduleUpcoming: pageData.scheduleUpcoming,
				schedulePast: pageData.schedulePast,
				sharePosts: pageData.sharePosts,
				myAvatar: '/static/logo.png',
				loggedIn: false,
				articleListData: [],
				tuiwenSearch: '',
				articlePage: 1,
				articleNoMore: false,
				articleLoading: false,
				articleLoaded: false,
				tabScrollLeft: 0
			}
		},
		computed: {
			topTabs() {
				return [
					{ key: 'discover', name: this.t('发现活动') },
					{ key: 'schedule', name: this.t('我的行程表') },
					{ key: 'share', name: this.t('活动分享') },
					{ key: 'articles', name: this.t('推文') }
				]
			},
			scheduleFilterLabel() {
				const map = {
					all: this.t('全部行程'),
					upcoming: this.t('即将参加'),
					past: this.t('已参加')
				}
				return map[this.scheduleFilter] || this.t('全部行程')
			},
			showScheduleUpcoming() {
				return this.scheduleFilter !== 'past' && this.scheduleUpcoming.length > 0
			},
			showSchedulePast() {
				return this.scheduleFilter !== 'upcoming' && this.schedulePast.length > 0
			}
		},
		onReady() {
			this.$nextTick(() => this.centerActiveTab())
		},
		onShow() {
			this.loggedIn = !!uni.getStorageSync('PawFamToken')
			const user = getCachedUser()
			if (user && user.img) this.myAvatar = user.img
			// 从详情返回时同步本地点赞
			this.syncLikesFromStorage()
		},
		onReachBottom() {
			if (this.topTab === 'articles') this.loadMoreArticles()
		},
		onPageScroll(e) {
			this.navScrolled = (e && e.scrollTop) > 12
		},
		methods: {
			switchTopTab(key) {
				if (this.topTab === key) return
				this.topTab = key
				this.$nextTick(() => this.centerActiveTab())
				if (key === 'articles' && !this.articleLoaded) {
					this.fetchArticles(false)
				}
			},
			/** 与 taskOrder 相同：选中 Tab 滚到可视区中心 */
			centerActiveTab() {
				const query = uni.createSelectorQuery().in(this)
				query.select('.top-tabs__scroll').boundingClientRect()
				query.select('#act-tab-' + this.topTab).boundingClientRect()
				query.select('.top-tabs__scroll').scrollOffset()
				query.exec((res) => {
					const wrap = res && res[0]
					const item = res && res[1]
					const offset = res && res[2]
					if (!wrap || !item || !offset) return
					const delta = item.left + item.width / 2 - (wrap.left + wrap.width / 2)
					const next = Math.max(0, (offset.scrollLeft || 0) + delta)
					this.tabScrollLeft = next === this.tabScrollLeft ? next + 0.1 : next
					this.$nextTick(() => {
						this.tabScrollLeft = next
					})
				})
			},
			fetchArticles(append) {
				if (this.articleLoading) return Promise.resolve()
				if (!append) {
					this.articlePage = 1
					this.articleNoMore = false
				}
				this.articleLoading = true
				if (!append) uni.showLoading({ title: this.t('加载中') })
				return articleList({
					page: this.articlePage,
					size: 10,
					type: 1,
					title: this.tuiwenSearch,
					lang: getAcceptLanguage()
				}).then((res) => {
					if (!append) uni.hideLoading()
					this.articleLoading = false
					const rows = Array.isArray(res.data) ? res.data : []
					if (!rows.length) this.articleNoMore = true
					this.articleListData = append ? this.articleListData.concat(rows) : rows
					this.articleLoaded = true
				}).catch(() => {
					if (!append) uni.hideLoading()
					this.articleLoading = false
				})
			},
			searchArticles() {
				this.articleLoaded = false
				this.fetchArticles(false)
			},
			loadMoreArticles() {
				if (this.articleLoading || this.articleNoMore) return
				this.articlePage += 1
				this.fetchArticles(true)
			},
			goArticleDetail(item) {
				if (!item || !item.id) return
				uni.navigateTo({ url: '/pages/community/articleDetail?id=' + item.id })
			},
			formatTime(timeStr) {
				void this.localeState.lang
				return localizeActivityTime(timeStr)
			},
			joinParts(item) {
				void this.localeState.lang
				return localizeJoinParts(item && item.time)
			},
			goLogin() {
				uni.navigateTo({ url: '/pages/login/login' })
			},
			onCityTap() {
				uni.showToast({ icon: 'none', title: this.t('城市选择即将开放') })
			},
			onSearch() {
				uni.showToast({
					icon: 'none',
					title: this.keyword ? this.t('搜索：') + this.keyword : this.t('请输入关键词')
				})
			},
			onMore(type) {
				uni.showToast({ icon: 'none', title: this.t('更多列表即将开放') })
			},
			onScheduleFilter() {
				uni.showActionSheet({
					itemList: [this.t('全部行程'), this.t('即将参加'), this.t('已参加')],
					success: (res) => {
						const keys = ['all', 'upcoming', 'past']
						this.scheduleFilter = keys[res.tapIndex] || 'all'
					}
				})
			},
			goDetail(item) {
				if (!item) return
				const status = item.status === 'past' ? 'past' : 'upcoming'
				try {
					uni.setStorageSync('activity_detail', {
						...item,
						status,
						official: true
					})
				} catch (e) {}
				uni.navigateTo({
					url:
						'/pages/activity/detail?id=' +
						encodeURIComponent(item.id || '') +
						'&status=' +
						status
				})
			},
			syncLikesFromStorage() {
				if (this.featured) applyActivityLikeState(this.featured)
				;(this.upcoming || []).forEach((item) => applyActivityLikeState(item))
				;(this.past || []).forEach((item) => applyActivityLikeState(item))
				;(this.sharePosts || []).forEach((item) => applyShareLikeState(item))
			},
			toggleLike(item) {
				if (!item) return
				item.liked = !item.liked
				const base = Number(item.likes)
				item.likes = (Number.isFinite(base) ? base : 0) + (item.liked ? 1 : -1)
				if (item.likes < 0) item.likes = 0
				persistActivityLike(item)
			},
			onShareCompose() {
				uni.showToast({ icon: 'none', title: this.t('发布分享即将开放') })
			},
			onSharePost(item) {
				uni.showToast({
					icon: 'none',
					title: (item && item.title ? this.t(item.title) : '') || this.t('分享详情即将开放')
				})
			},
			onShareComment(item) {
				uni.showToast({ icon: 'none', title: this.t('评论功能即将开放') })
			},
			toggleShareLike(item) {
				if (!item) return
				item.liked = !item.liked
				const base = Number(item.likeCount)
				item.likeCount = (Number.isFinite(base) ? base : 0) + (item.liked ? 1 : -1)
				if (item.likeCount < 0) item.likeCount = 0
				persistShareLike(item)
			},
			previewShare(images, index) {
				if (!images || !images.length) return
				uni.previewImage({
					urls: images,
					current: images[index] || images[0]
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.activity {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;
	}

	.top-tabs {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		z-index: 99;
		padding: calc(var(--status-bar-height) + 8rpx) $page-padding-x 0;
		box-sizing: border-box;

		&__bag {
			position: absolute;
			inset: 0;
			z-index: 0;
			background: rgba(255, 255, 255, 0.72);
			backdrop-filter: blur(20px);
			-webkit-backdrop-filter: blur(20px);
			border-bottom: 1rpx solid transparent;
			transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
		}

		&--scrolled &__bag {
			background: rgba(255, 255, 255, 0.9);
			border-bottom-color: rgba(30, 179, 255, 0.1);
			box-shadow: 0 8rpx 28rpx rgba(30, 179, 255, 0.08);
		}

		&__scroll {
			position: relative;
			z-index: 1;
			width: 100%;
			height: 80rpx;
			white-space: nowrap;
		}

		&__inner {
			display: inline-flex;
			flex-direction: row;
			align-items: flex-end;
			height: 80rpx;
			gap: 8rpx;
			padding-right: 8rpx;
			box-sizing: border-box;
		}

		&__item {
			position: relative;
			flex-shrink: 0;
			height: 80rpx;
			padding: 0 20rpx;
			display: inline-flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			box-sizing: border-box;

			&:active {
				opacity: 0.75;
			}

			&--active {
				.top-tabs__text {
					color: $paw-text;
					font-weight: 700;
					font-size: 32rpx;
					transform: translateY(-2rpx);
				}
			}
		}

		&__text {
			font-size: 28rpx;
			font-weight: 500;
			color: $paw-text-muted;
			line-height: 1.2;
			white-space: nowrap;
			transition: color 0.2s ease, font-weight 0.2s ease, font-size 0.2s ease, transform 0.2s ease;
		}

		&__line {
			position: absolute;
			left: 50%;
			bottom: 10rpx;
			width: 40rpx;
			height: 6rpx;
			margin-left: -20rpx;
			border-radius: 999rpx;
			background: $paw-brand;
			box-shadow: 0 4rpx 10rpx rgba(30, 179, 255, 0.35);
		}
	}

	.top-tabs-spacer {
		height: calc(var(--status-bar-height) + 96rpx);
	}

	.discover {
		box-sizing: border-box;
	}

	.toolbar {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 8rpx $page-padding-x 20rpx;
	}

	.city {
		display: flex;
		align-items: center;
		gap: 4rpx;
		flex-shrink: 0;
		padding: 12rpx 8rpx;

		&__name {
			font-size: 26rpx;
			color: $paw-text;
			font-weight: 600;
			max-width: 140rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.search {
		flex: 1;
		height: 68rpx;
		display: flex;
		align-items: center;
		gap: 10rpx;
		padding: 0 24rpx;
		border-radius: $paw-radius-pill;
		background: $paw-white;
		box-shadow: $paw-shadow-card;
		box-sizing: border-box;

		&__input {
			flex: 1;
			font-size: 24rpx;
			color: $paw-text;
			height: 68rpx;
		}
	}

	.hero {
		position: relative;
		margin: 0 $page-padding-x 28rpx;
		height: 360rpx;
		border-radius: 28rpx;
		overflow: hidden;
		box-shadow: 0 12rpx 32rpx rgba(26, 43, 58, 0.12);

		&__img {
			width: 100%;
			height: 100%;
		}

		&__mask {
			position: absolute;
			inset: 0;
			background: linear-gradient(
				180deg,
				rgba(0, 0, 0, 0.08) 0%,
				rgba(0, 0, 0, 0.15) 40%,
				rgba(0, 0, 0, 0.62) 100%
			);
		}

		&__badge {
			position: absolute;
			top: 20rpx;
			left: 20rpx;
			padding: 6rpx 16rpx;
			font-size: 20rpx;
			color: #fff;
			font-weight: 600;
			background: $paw-brand;
			border-radius: 10rpx;
		}

		&__like {
			position: absolute;
			top: 20rpx;
			right: 20rpx;
			display: flex;
			align-items: center;
			gap: 6rpx;
			padding: 8rpx 14rpx;
			border-radius: $paw-radius-pill;
			background: rgba(0, 0, 0, 0.28);
			backdrop-filter: blur(8px);

			text {
				font-size: 22rpx;
				color: #fff;
				font-weight: 600;
			}
		}

		&__body {
			position: absolute;
			left: 0;
			right: 0;
			bottom: 0;
			padding: 28rpx 28rpx 24rpx;
		}

		&__title {
			display: block;
			font-size: 36rpx;
			font-weight: 700;
			color: #fff;
			margin-bottom: 12rpx;
		}

		&__row {
			display: flex;
			align-items: center;
			gap: 8rpx;
			margin-top: 6rpx;

			text {
				font-size: 22rpx;
				color: rgba(255, 255, 255, 0.92);
			}
		}

		&__foot {
			display: flex;
			align-items: center;
			margin-top: 16rpx;
			gap: 12rpx;
		}

		&__join {
			font-size: 22rpx;
			color: rgba(255, 255, 255, 0.92);
		}
	}

	.avatars {
		display: flex;
		align-items: center;

		&__item {
			width: 40rpx;
			height: 40rpx;
			border-radius: 50%;
			border: 2rpx solid #fff;
			margin-left: -12rpx;
			background: #eee;
			box-sizing: border-box;

			&:first-child {
				margin-left: 0;
			}
		}

		&--sm &__item {
			width: 36rpx;
			height: 36rpx;
		}
	}

	.section {
		padding: 0 $page-padding-x 8rpx;

		&__hd {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 20rpx;
		}

		&__title {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__more {
			display: flex;
			align-items: center;
			gap: 2rpx;

			text {
				font-size: 22rpx;
				color: $paw-muted;
			}
		}
	}

	.list-card {
		display: flex;
		flex-direction: column;
		padding: 24rpx;
		margin-bottom: 20rpx;
		background: $paw-white;
		border-radius: 24rpx;
		border: 1rpx solid rgba(30, 179, 255, 0.06);
		box-shadow: $paw-shadow-card;
		box-sizing: border-box;

		&__main {
			display: flex;
			align-items: flex-start;
			gap: 20rpx;
		}

		&__cover-wrap {
			position: relative;
			width: 200rpx;
			height: 168rpx;
			flex-shrink: 0;
			border-radius: 16rpx;
			overflow: hidden;
			background: #f0f3f6;
		}

		&__cover {
			width: 100%;
			height: 100%;
		}

		&__badge {
			position: absolute;
			left: 0;
			bottom: 0;
			padding: 6rpx 14rpx;
			font-size: 18rpx;
			color: #fff;
			font-weight: 600;
			line-height: 1.2;
			background: $paw-brand;
			border-radius: 0 12rpx 0 0;
		}

		&__body {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			padding-top: 4rpx;
		}

		&__title {
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.35;
			margin-bottom: 14rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__row {
			display: flex;
			align-items: center;
			gap: 8rpx;
			margin-top: 8rpx;
		}

		&__icon {
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
			font-size: 22rpx;
			color: #999;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__divider {
			height: 1rpx;
			margin: 20rpx 0 16rpx;
			background: #eee;
		}

		&__foot {
			display: flex;
			align-items: center;
			gap: 12rpx;
		}

		&__join {
			font-size: 22rpx;
			color: #999;
		}
	}

	.past-grid {
		display: flex;
		gap: 16rpx;
	}

	.past-card {
		position: relative;
		flex: 1;
		height: 210rpx;
		border-radius: 20rpx;
		overflow: hidden;
		background: #e8eef3;

		&__img {
			width: 100%;
			height: 100%;
		}

		&__like {
			position: absolute;
			left: 12rpx;
			bottom: 12rpx;
			display: flex;
			align-items: center;
			gap: 4rpx;
			padding: 4rpx 12rpx;
			border-radius: $paw-radius-pill;
			background: rgba(0, 0, 0, 0.35);

			text {
				font-size: 20rpx;
				color: #fff;
				font-weight: 600;
			}
		}
	}

	.page-bottom {
		height: calc(160rpx + env(safe-area-inset-bottom));
	}

	.schedule {
		padding: 8rpx $page-padding-x 0;
		box-sizing: border-box;
	}

	.schedule-filter {
		display: inline-flex;
		align-items: center;
		gap: 6rpx;
		margin-bottom: 8rpx;
		padding: 8rpx 4rpx;

		text {
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&:active {
			opacity: 0.75;
		}
	}

	.schedule-sec {
		margin-top: 16rpx;

		&__tit {
			display: block;
			margin-bottom: 16rpx;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}
	}

	.schedule-card {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 16rpx;
		margin-bottom: 16rpx;
		background: $paw-white;
		border-radius: 24rpx;
		border: 1rpx solid rgba(30, 179, 255, 0.06);
		box-shadow: $paw-shadow-card;
		box-sizing: border-box;

		&--upcoming {
			padding: 12rpx 16rpx 12rpx 12rpx;
			gap: 14rpx;
		}

		&__date {
			width: 72rpx;
			align-self: stretch;
			flex-shrink: 0;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding: 12rpx 0;
			border-radius: 16rpx;
			background: rgba(30, 179, 255, 0.12);
			box-sizing: border-box;
		}

		&__date-m {
			font-size: 20rpx;
			font-weight: 600;
			color: $paw-brand;
			line-height: 1.2;
		}

		&__date-d {
			margin-top: 6rpx;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-brand;
			line-height: 1;
		}

		&__cover {
			width: 132rpx;
			height: 132rpx;
			flex-shrink: 0;
			border-radius: 16rpx;
			background: #eef3f7;
		}

		&__body {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			justify-content: center;
			gap: 10rpx;
			padding-right: 4rpx;
		}

		&__hd {
			display: flex;
			align-items: flex-start;
			gap: 8rpx;
		}

		&__title {
			flex: 1;
			min-width: 0;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.3;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__tag {
			flex-shrink: 0;
			margin-top: 4rpx;
			font-size: 22rpx;
			font-weight: 600;
			color: $paw-brand;

			&--done {
				color: #a8a8a8;
			}
		}

		&__row {
			display: flex;
			align-items: center;
			gap: 6rpx;
		}

		&__icon {
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
			font-size: 22rpx;
			color: #999;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.schedule-empty {
		padding: 120rpx 0;
		text-align: center;

		text {
			font-size: 26rpx;
			color: #a8a8a8;
		}
	}

	.schedule-login {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 160rpx 48rpx 80rpx;
		box-sizing: border-box;

		&__tit {
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__desc {
			margin-top: 12rpx;
			font-size: 24rpx;
			color: #a8a8a8;
			text-align: center;
		}

		&__btn {
			@include paw-btn-primary;
			margin-top: 40rpx;
			min-width: 280rpx;
			height: 80rpx;
			line-height: 80rpx;
			padding: 0 48rpx;
			border-radius: $paw-radius-pill;
			font-size: 28rpx;
			text-align: center;
		}
	}

	.placeholder {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 160rpx;

		&__img {
			width: 160rpx;
			height: 160rpx;
			opacity: 0.7;
		}

		&__tit {
			margin-top: 24rpx;
			font-size: 32rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__desc {
			margin-top: 12rpx;
			font-size: 24rpx;
			color: $paw-muted;
		}
	}

	.articles {
		padding: 8rpx 0 0;
		box-sizing: border-box;
	}

	.articles-search {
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

	.articles-empty {
		padding: 120rpx 40rpx;
		text-align: center;
		font-size: 28rpx;
		color: $paw-text-muted;
	}

	.share {
		padding: 8rpx $page-padding-x 0;
		box-sizing: border-box;
	}

	.share-composer {
		display: flex;
		align-items: center;
		gap: 16rpx;
		margin-bottom: 20rpx;

		&__avatar {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			flex-shrink: 0;
			background: #eef3f7;
		}

		&__input {
			flex: 1;
			min-width: 0;
			height: 72rpx;
			padding: 0 20rpx 0 28rpx;
			border-radius: $paw-radius-pill;
			background: $paw-white;
			border: 1rpx solid rgba(30, 179, 255, 0.08);
			box-shadow: $paw-shadow-card;
			display: flex;
			align-items: center;
			box-sizing: border-box;
		}

		&__ph {
			flex: 1;
			min-width: 0;
			font-size: 26rpx;
			color: #b0b8c0;
		}

		&__cam {
			flex-shrink: 0;
			width: 48rpx;
			height: 48rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

	.share-card {
		padding: 28rpx;
		margin-bottom: 20rpx;
		background: $paw-white;
		border-radius: 24rpx;
		border: 1rpx solid rgba(30, 179, 255, 0.06);
		box-shadow: $paw-shadow-card;
		box-sizing: border-box;

		&__hd {
			display: flex;
			align-items: center;
			gap: 16rpx;
		}

		&__avatar {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			flex-shrink: 0;
			background: #eef3f7;
		}

		&__meta {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			gap: 4rpx;
		}

		&__name {
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__time {
			font-size: 22rpx;
			color: #a8a8a8;
		}

		&__title {
			display: block;
			margin-top: 20rpx;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.4;
		}

		&__ft {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-top: 20rpx;
		}

		&__likes,
		&__comments {
			display: flex;
			align-items: center;
			gap: 10rpx;

			text {
				font-size: 22rpx;
				color: #8a8a8a;
			}
		}

		&__like-avs {
			display: flex;
			align-items: center;
			padding-left: 12rpx;
		}

		&__like-av {
			width: 36rpx;
			height: 36rpx;
			border-radius: 50%;
			border: 2rpx solid #fff;
			margin-left: -12rpx;
			background: #eef3f7;
			box-sizing: border-box;
		}
	}

	.share-gallery {
		display: flex;
		gap: 12rpx;
		margin-top: 20rpx;
		height: 360rpx;

		&--1 {
			height: 400rpx;

			.share-gallery__main {
				flex: 1;
			}
		}

		&--2 {
			.share-gallery__main {
				flex: 1;
			}

			.share-gallery__side {
				flex: 1;
			}
		}

		&__main {
			flex: 1.15;
			min-width: 0;
			height: 100%;
			border-radius: 16rpx;
			background: #eef3f7;
		}

		&__side {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			gap: 12rpx;
		}

		&__sm {
			flex: 1;
			min-height: 0;
			width: 100%;
			border-radius: 16rpx;
			background: #eef3f7;
		}
	}
</style>

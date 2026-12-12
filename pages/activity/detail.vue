<template>
	<view class="detail">
		<!-- 吸顶导航 -->
		<view class="nav" :class="{ 'nav--scrolled': navScrolled }">
			<view class="nav__bag"></view>
			<view class="nav__status" :style="{ height: statusBarHeight + 'px' }"></view>
			<view class="nav__inner" :style="{ height: barHeight + 'px' }">
				<view class="nav__btn" @click="goBack">
					<uni-icons type="left" size="20" :color="navIconColor"></uni-icons>
				</view>
				<view class="nav__actions">
					<view class="nav__btn" @click="onShare">
						<uni-icons type="paperplane" size="18" :color="navIconColor"></uni-icons>
					</view>
					<view class="nav__btn" @click="toggleLike">
						<uni-icons
							:type="detail.liked ? 'heart-filled' : 'heart'"
							size="18"
							:color="detail.liked ? '#FF4D6A' : navIconColor"
						></uni-icons>
					</view>
				</view>
			</view>
		</view>

		<!-- 顶部封面 -->
		<view class="banner">
			<image class="banner__img" :src="detail.cover" mode="aspectFill"></image>
		</view>

		<!-- 内容区 -->
		<view class="sheet">
			<view class="sheet__head">
				<view class="sheet__title-row">
					<text class="sheet__title">{{ displayTitle }}</text>
					<view class="sheet__badge sheet__badge--past" v-if="isPast">{{ t('已结束') }}</view>
					<view class="sheet__badge" v-else-if="detail.official">{{ t('官方活动') }}</view>
				</view>
				<text class="sheet__intro">{{ displayIntro }}</text>
			</view>

			<!-- 活动详情 -->
			<view class="card">
				<text class="card__tit">{{ t('活动详情') }}</text>
				<text class="card__desc">{{ displayDescription }}</text>
				<view class="card__row">
					<uni-icons class="card__icon" type="calendar" size="14" color="#A8A8A8"></uni-icons>
					<text class="card__meta">{{ formatTime(detail.time) }}</text>
				</view>
				<view class="card__row">
					<uni-icons class="card__icon" type="location" size="14" color="#A8A8A8"></uni-icons>
					<text class="card__meta">{{ detail.place }}</text>
				</view>
			</view>

			<!-- 参与人 -->
			<view class="card">
				<view class="card__hd">
					<view class="card__tit-wrap">
						<text class="card__tit">{{ t('活动参与人') }}</text>
						<text class="card__count">(</text>
						<text class="card__count card__count--brand">{{ detail.joined }}</text>
						<text class="card__count">/{{ detail.capacity }})</text>
					</view>
					<view class="card__more" @click="onMoreMembers">
						<text>{{ t('查看更多') }}</text>
						<uni-icons type="right" size="12" color="#A8A8A8"></uni-icons>
					</view>
				</view>
				<view class="members">
					<view class="members__item" v-for="(m, i) in visibleMembers" :key="i">
						<image class="members__avatar" :src="m.avatar" mode="aspectFill"></image>
						<text class="members__name">{{ m.name }}</text>
					</view>
					<view class="members__item" v-if="extraMemberCount > 0" @click="onMoreMembers">
						<view class="members__more">+{{ extraMemberCount }}</view>
						<text class="members__name">{{ t('更多') }}</text>
					</view>
				</view>
			</view>

			<!-- 收费项目 -->
			<view class="card fee">
				<view class="fee__base">
					<view class="fee__price-row">
						<text class="fee__price">${{ detail.price }}</text>
						<text class="fee__unit">{{ t('/ 宠物') }}</text>
					</view>
					<view class="fee__perk" v-for="(p, i) in detail.perks" :key="i">
						<view class="fee__perk-icon">
							<uni-icons type="checkmarkempty" size="14" color="#1EB3FF"></uni-icons>
						</view>
						<text>{{ t(p) }}</text>
					</view>
				</view>
				<view class="fee__extra">
					<text class="fee__extra-tit">{{ t('可选附加服务') }}</text>
					<view
						class="fee__opt"
						:class="{ 'fee__opt--disabled': isPast }"
						v-for="(opt, i) in extras"
						:key="opt.id"
						@click="toggleExtra(i)"
					>
						<view class="fee__check" :class="{ 'fee__check--on': opt.checked }">
							<uni-icons v-if="opt.checked" type="checkmarkempty" size="12" color="#fff"></uni-icons>
						</view>
						<text class="fee__opt-text">{{ t(opt.label) }} {{ opt.price }}/{{ t(opt.unit) }}</text>
					</view>
				</view>
			</view>

			<view class="deadline">
				<view class="deadline__icon">
					<uni-icons type="info" size="14" color="#A8A8A8"></uni-icons>
				</view>
				<text v-if="isPast">{{ t('活动已结束，仅可查看回顾内容') }}</text>
				<text v-else>{{ t('报名截止') }}:{{ formatDeadline(detail.time) }} {{ t('如有问题请联系客服') }}</text>
			</view>
			<view class="bottom-space"></view>
		</view>

		<!-- 底部 CTA -->
		<view class="cta">
			<view
				class="cta__btn"
				:class="{ 'cta__btn--disabled': isPast || joined }"
				@click="onJoin"
			>{{ ctaLabel }}</view>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import { blockGuestAction } from '@/utils/guest.js'
	import config from '@/services/utils/config.js'
	import { applyActivityLikeState, persistActivityLike, isActivityJoined, persistActivityJoined } from './likes.js'
	import { AVATARS, MEMBER_NAMES, pickAvatars, localizeActivityTime, localizeDeadlineFromTime } from './mock.js'

	/** 活动 id → 固定头像偏移，保证同一活动每次一致 */
	const AVATAR_OFFSET = {
		f1: 0,
		u1: 3,
		u2: 6,
		u3: 9,
		p1: 1,
		p2: 4,
		p3: 7
	}

	function avatarOffsetOf(id) {
		if (AVATAR_OFFSET[id] != null) return AVATAR_OFFSET[id]
		let n = 0
		String(id || '').split('').forEach((c) => {
			n += c.charCodeAt(0)
		})
		return n % AVATARS.length
	}

	function buildMembers(id, joined, cachedAvatars) {
		const count = Math.min(Math.max(joined || 4, 4), 12)
		const offset = avatarOffsetOf(id)
		const avatars =
			Array.isArray(cachedAvatars) && cachedAvatars.length
				? cachedAvatars.concat(pickAvatars(offset + cachedAvatars.length, Math.max(count - cachedAvatars.length, 0)))
				: pickAvatars(offset, count)
		return avatars.slice(0, count).map((avatar, i) => ({
			avatar,
			name: MEMBER_NAMES[i % MEMBER_NAMES.length]
		}))
	}

	export default {
		mixins: [i18n],
		data() {
			return {
				statusBarHeight: 20,
				barHeight: 44,
				navScrolled: false,
				detail: {
					id: '',
					status: 'upcoming',
					title: '',
					intro: '',
					time: '',
					place: '',
					joined: 0,
					capacity: 0,
					likes: 0,
					liked: false,
					official: true,
					cover: '/static/activity/featured-cover.png',
					price: '8.00',
					perks: [],
					members: []
				},
				extras: [
					{ id: 'photo', label: '专业摄影跟拍', price: '10.00', unit: '次', checked: false },
					{ id: 'badge', label: '定制纪念胸牌', price: '5.00', unit: '枚', checked: false }
				],
				joined: false
			}
		},
		computed: {
			isPast() {
				return this.detail.status === 'past'
			},
			ctaLabel() {
				if (this.isPast) return this.t('活动已结束')
				if (this.joined) return this.t('已报名')
				return this.t('立即报名')
			},
			navIconColor() {
				return this.navScrolled ? '#1A2B3A' : '#fff'
			},
			visibleMembers() {
				return (this.detail.members || []).slice(0, 4)
			},
			extraMemberCount() {
				const total = this.detail.joined || 0
				const shown = this.visibleMembers.length
				return Math.max(total - shown, 0)
			},
			displayTitle() {
				void this.localeState.lang
				return this.t(this.detail.title)
			},
			displayIntro() {
				void this.localeState.lang
				return this.t(this.detail.intro)
			},
			displayDescription() {
				void this.localeState.lang
				const tpl = this.t(
					'活动地点选在{place}，适合性格友好的狗狗参加。现场有互动游戏与零食补给，主办方会协助牵绳管理，请提前为爱宠做好基础社交准备。'
				)
				return tpl.replace('{place}', this.detail.place || 'Hyde Park')
			}
		},
		onLoad(option) {
			try {
				const sys = uni.getSystemInfoSync()
				// #ifdef H5
				this.statusBarHeight = 0
				// #endif
				// #ifndef H5
				this.statusBarHeight = sys.statusBarHeight || 20
				// #ifdef MP-WEIXIN
				const menu = typeof uni.getMenuButtonBoundingClientRect === 'function'
					? uni.getMenuButtonBoundingClientRect()
					: null
				if (menu && menu.height && menu.top) {
					this.barHeight = menu.height + (menu.top - this.statusBarHeight) * 2
				}
				// #endif
				// #endif
			} catch (e) {}
			this.loadDetail(option && option.id, option && option.status)
		},
		onPageScroll(e) {
			this.navScrolled = (e && e.scrollTop) > 12
		},
		methods: {
			formatTime(s) {
				void this.localeState.lang
				return localizeActivityTime(s)
			},
			formatDeadline(s) {
				void this.localeState.lang
				return localizeDeadlineFromTime(s)
			},
			loadDetail(id, statusFromQuery) {
				let cached = null
				try {
					cached = uni.getStorageSync('activity_detail')
				} catch (e) {}
				const base = cached && typeof cached === 'object' ? cached : {}
				const status =
					statusFromQuery === 'past' || base.status === 'past' || (id && String(id).indexOf('p') === 0)
						? 'past'
						: 'upcoming'
				const joined = base.joined != null ? base.joined : status === 'past' ? 18 : 12
				const capacity = base.capacity != null ? base.capacity : 20
				const title = base.title || (status === 'past' ? '过往活动回顾' : '周末狗狗公园聚会')
				const place = base.place || 'Hyde Park'
				const time = base.time || (status === 'past' ? '已结束' : '即将开始')
				this.detail = {
					id: base.id || id || 'u1',
					status,
					title,
					intro:
						base.intro ||
						(status === 'past'
							? '这是一场已经圆满结束的活动，一起来回顾当天的精彩瞬间吧！'
							: '一起在公园奔跑、玩耍，结识新朋友，让狗狗度过快乐的周末！'),
					time,
					place,
					joined,
					capacity,
					likes: base.likes != null ? base.likes : 128,
					liked: !!base.liked,
					official: base.official !== false,
					cover: base.cover || '/static/activity/featured-cover.png',
					price: base.price || '8.00',
					perks: base.perks || [
						'包含活动组织费用',
						'现场小零食和饮水',
						'纪念胸牌一枚'
					],
					members: buildMembers(base.id || id || 'u1', joined, base.avatars)
				}
				applyActivityLikeState(this.detail)
				this.joined = isActivityJoined(this.detail.id)
			},
			goBack() {
				uni.navigateBack({
					fail: () => uni.reLaunch({ url: '/pages/activity/activity' })
				})
			},
			onShare() {
				let url = ''
				// #ifdef H5
				if (typeof window !== 'undefined' && window.location && window.location.href) {
					url = window.location.href
				}
				// #endif
				if (!url) {
					const id = (this.detail && this.detail.id) || ''
					const base = (config.h5BaseUrl || 'https://h5.petplusunova.com').replace(/\/$/, '')
					url = `${base}/#/pages/activity/detail${id ? '?id=' + encodeURIComponent(id) : ''}`
				}
				uni.setClipboardData({
					data: url,
					success: () => uni.showToast({ icon: 'none', title: this.t('链接已复制') })
				})
			},
			toggleLike() {
				this.detail.liked = !this.detail.liked
				const base = Number(this.detail.likes)
				this.detail.likes = (Number.isFinite(base) ? base : 0) + (this.detail.liked ? 1 : -1)
				if (this.detail.likes < 0) this.detail.likes = 0
				persistActivityLike(this.detail)
				try {
					const cached = uni.getStorageSync('activity_detail')
					if (cached && typeof cached === 'object' && String(cached.id) === String(this.detail.id)) {
						cached.liked = this.detail.liked
						cached.likes = this.detail.likes
						uni.setStorageSync('activity_detail', cached)
					}
				} catch (e) {}
			},
			onMoreMembers() {
				uni.showToast({ icon: 'none', title: this.t('参与人列表即将开放') })
			},
			toggleExtra(index) {
				if (this.isPast) return
				const item = this.extras[index]
				if (!item) return
				item.checked = !item.checked
			},
			onJoin() {
				if (this.isPast) {
					uni.showToast({ icon: 'none', title: this.t('活动已结束，无法报名') })
					return
				}
				if (!uni.getStorageSync('PawFamToken')) {
					uni.navigateTo({ url: '/pages/login/login' })
					return
				}
				if (blockGuestAction()) return
				if (this.joined) {
					uni.showToast({ icon: 'none', title: this.t('已报名') })
					return
				}
				this.joined = true
				persistActivityJoined(this.detail.id, true)
				uni.showToast({ icon: 'none', title: this.t('已报名') })
			}
		}
	}
</script>

<style lang="scss" scoped>
	.detail {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;
	}

	.nav {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		z-index: 100;
		box-sizing: border-box;

		&__bag {
			position: absolute;
			inset: 0;
			z-index: 0;
			background: transparent;
			backdrop-filter: blur(0);
			-webkit-backdrop-filter: blur(0);
			border-bottom: 1rpx solid transparent;
			transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease,
				backdrop-filter 0.25s ease;
		}

		&--scrolled &__bag {
			background: rgba(255, 255, 255, 0.72);
			backdrop-filter: saturate(180%) blur(24px);
			-webkit-backdrop-filter: saturate(180%) blur(24px);
			border-bottom-color: rgba(30, 179, 255, 0.12);
			box-shadow: 0 10rpx 28rpx rgba(26, 43, 58, 0.06);
		}

		&__status {
			position: relative;
			z-index: 1;
			width: 100%;
		}

		&__inner {
			position: relative;
			z-index: 1;
			padding: 0 24rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			box-sizing: border-box;
		}

		&__actions {
			display: flex;
			align-items: center;
			gap: 16rpx;
		}

		&__btn {
			width: 64rpx;
			height: 64rpx;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(0, 0, 0, 0.28);
			backdrop-filter: blur(8px);
			transition: background 0.2s ease;

			&:active {
				opacity: 0.85;
			}
		}

		&--scrolled &__btn {
			background: rgba(26, 43, 58, 0.08);
		}
	}

	.banner {
		position: relative;
		height: 480rpx;
		background: #dce8f0;

		&__img {
			width: 100%;
			height: 100%;
		}
	}

	.sheet {
		position: relative;
		z-index: 1;
		margin-top: -36rpx;
		padding: 32rpx $page-padding-x 0;
		border-radius: 32rpx 32rpx 0 0;
		background: $paw-bg;
		box-sizing: border-box;

		&__head {
			margin-bottom: 24rpx;
		}

		&__title-row {
			display: flex;
			align-items: flex-start;
			gap: 12rpx;
		}

		&__title {
			flex: 1;
			min-width: 0;
			font-size: 36rpx;
			font-weight: 700;
			color: $paw-text;
			line-height: 1.35;
		}

		&__badge {
			flex-shrink: 0;
			margin-top: 6rpx;
			padding: 6rpx 14rpx;
			font-size: 20rpx;
			font-weight: 600;
			color: #fff;
			background: $paw-brand;
			border-radius: 10rpx;

			&--past {
				background: #A8A8A8;
			}
		}

		&__intro {
			display: block;
			margin-top: 16rpx;
			font-size: 24rpx;
			color: #888;
			line-height: 1.55;
		}
	}

	.card {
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
			justify-content: space-between;
			margin-bottom: 20rpx;
		}

		&__tit-wrap {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
		}

		&__tit {
			display: block;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 12rpx;
		}

		&__hd &__tit {
			margin-bottom: 0;
		}

		&__count {
			font-size: 26rpx;
			font-weight: 600;
			color: $paw-text;

			&--brand {
				color: $paw-brand;
			}
		}

		&__more {
			display: flex;
			align-items: center;
			gap: 2rpx;

			text {
				font-size: 22rpx;
				color: #a8a8a8;
			}
		}

		&__desc {
			display: block;
			font-size: 24rpx;
			color: #666;
			line-height: 1.6;
			margin-bottom: 20rpx;
		}

		&__row {
			display: flex;
			align-items: center;
			gap: 8rpx;
			margin-top: 10rpx;
		}

		&__icon {
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
			font-size: 24rpx;
			color: #888;
		}
	}

	.members {
		display: flex;
		align-items: flex-start;
		gap: 20rpx;

		&__item {
			width: 96rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
		}

		&__avatar,
		&__more {
			width: 80rpx;
			height: 80rpx;
			border-radius: 50%;
			background: #eef3f7;
		}

		&__more {
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 22rpx;
			font-weight: 600;
			color: #8a9aab;
		}

		&__name {
			margin-top: 8rpx;
			width: 100%;
			font-size: 20rpx;
			color: #888;
			text-align: center;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.fee {
		display: flex;
		gap: 16rpx;
		padding: 20rpx;

		&__base {
			flex: 1.15;
			min-width: 0;
			padding: 24rpx 20rpx;
			border-radius: 20rpx;
			background: rgba(30, 179, 255, 0.1);
			box-sizing: border-box;
		}

		&__price-row {
			display: flex;
			align-items: baseline;
			margin-bottom: 16rpx;
		}

		&__price {
			font-size: 40rpx;
			font-weight: 700;
			color: $paw-brand;
		}

		&__unit {
			margin-left: 6rpx;
			font-size: 22rpx;
			color: #666;
		}

		&__perk {
			display: flex;
			align-items: flex-start;
			gap: 8rpx;
			margin-top: 10rpx;

			text {
				flex: 1;
				min-width: 0;
				font-size: 20rpx;
				color: #555;
				line-height: 1.4;
			}
		}

		&__perk-icon {
			flex-shrink: 0;
			width: 28rpx;
			height: 28rpx;
			margin-top: 2rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		&__extra {
			flex: 1;
			min-width: 0;
			padding: 8rpx 4rpx;
			box-sizing: border-box;
		}

		&__extra-tit {
			display: block;
			font-size: 24rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 16rpx;
		}

		&__opt {
			display: flex;
			align-items: flex-start;
			gap: 10rpx;
			margin-bottom: 18rpx;

			&:active {
				opacity: 0.8;
			}

			&--disabled {
				opacity: 0.45;
				pointer-events: none;
			}
		}

		&__check {
			width: 28rpx;
			height: 28rpx;
			margin-top: 2rpx;
			border-radius: 6rpx;
			border: 2rpx solid rgba(30, 179, 255, 0.45);
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: center;
			flex-shrink: 0;

			&--on {
				background: $paw-brand;
				border-color: $paw-brand;
			}
		}

		&__opt-text {
			flex: 1;
			min-width: 0;
			font-size: 22rpx;
			color: #555;
			line-height: 1.4;
		}
	}

	.deadline {
		display: flex;
		align-items: flex-start;
		gap: 8rpx;
		padding: 8rpx 8rpx 0;

		&__icon {
			flex-shrink: 0;
			width: 28rpx;
			height: 28rpx;
			margin-top: 2rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		text {
			flex: 1;
			min-width: 0;
			font-size: 22rpx;
			color: #a8a8a8;
			line-height: 1.45;
		}
	}

	.bottom-space {
		height: calc(160rpx + env(safe-area-inset-bottom));
	}

	.cta {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 50;
		padding: 16rpx $page-padding-x;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
		background: linear-gradient(180deg, rgba(247, 251, 255, 0) 0%, rgba(247, 251, 255, 0.92) 28%, #f7fbff 100%);
		box-sizing: border-box;

		&__btn {
			@include paw-btn-primary;
			width: 100%;
			height: 96rpx;
			line-height: 96rpx;
			border-radius: $paw-radius-pill;
			font-size: 32rpx;

			&--disabled {
				background: #c8d0d8;
				color: #fff;
				box-shadow: none;
				pointer-events: none;
			}
		}
	}
</style>

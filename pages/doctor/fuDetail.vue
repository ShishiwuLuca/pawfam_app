<template>

	<view class="detail">

		<GlassNavbar ref="navbar" :title="t('保姆详情')" />



		<view class="banner" v-if="banner.length">

			<swiper class="banner__swiper" circular :autoplay="banner.length > 1" @change="onSwiperChange">

				<swiper-item v-for="(item, index) in banner" :key="index">

					<image :src="item" mode="aspectFill" @click="preview(index)"></image>

				</swiper-item>

			</swiper>

			<text class="banner__idx">{{ current + 1 }}/{{ banner.length }}</text>

		</view>

		<view class="banner banner--empty" v-else>

			<image src="/static/logo.png" mode="aspectFit"></image>

		</view>



		<view class="profile">

			<image class="profile__avatar" :src="detail.img || '/static/logo.png'" mode="aspectFill" @click="goUserHome"></image>

			<view class="profile__meta">

				<text class="profile__name">{{ detail.name || 'PawFam' }}</text>

				<text class="profile__title">{{ detail.title || '' }}</text>

				<text class="profile__score">★ {{ scoreText }} · {{ comCount }} {{ t('条评价') }}</text>

			</view>

		</view>



		<view class="tabs">

			<view class="tabs__item" :class="{ active: tabIndex === 0 }" @click="tabIndex = 0">{{ t('信息') }}</view>

			<view class="tabs__item" :class="{ active: tabIndex === 1 }" @click="tabIndex = 1">{{ t('评论') }}</view>

			<view class="tabs__item" :class="{ active: tabIndex === 2 }" @click="tabIndex = 2">{{ t('服务') }}</view>

		</view>



		<view class="panel" v-show="tabIndex === 0">

			<text class="panel__tit">{{ t('介绍') }}</text>

			<text class="panel__txt">{{ detail.about || t('暂无介绍') }}</text>

			<text class="panel__tit">{{ t('技能') }}</text>

			<view class="skill" v-for="(item, index) in skillList" :key="index">

				<uni-icons type="checkbox" size="18" color="#1EB3FF"></uni-icons>

				<text>{{ item }}</text>

			</view>

			<view class="empty" v-if="!skillList.length">{{ t('暂无技能标签') }}</view>

		</view>



		<view class="panel" v-show="tabIndex === 1">

			<view class="review" v-for="(item, index) in comList" :key="item.id || index">

				<image class="review__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

				<view class="review__body">

					<view class="review__row">

						<text class="review__name">{{ item.name || 'PawFam' }}</text>

						<text class="review__score">★ {{ Number(item.score || 0).toFixed(1) }}</text>

					</view>

					<text class="review__time">{{ item.addTime || '' }}</text>

					<text class="review__content">{{ item.content || '' }}</text>

				</view>

			</view>

			<view class="empty" v-if="!comList.length">{{ t('暂无评论') }}</view>

		</view>



		<view class="panel" v-show="tabIndex === 2">

			<view class="service" v-if="detail.board_status == '1'">

				<view class="service__head">

					<view>

						<text class="service__name">{{ t('寄宿') }}</text>

						<text class="service__sub">{{ t('在保姆家里') }}</text>

					</view>

					<view class="service__price-wrap">

						<text class="service__price">£{{ detail.board_price }}</text>

						<text class="service__sub">{{ t('每天') }}</text>

					</view>

				</view>

				<view class="service__extra" v-for="(item, index) in detail.boarding_service || []" :key="'b' + index">

					<text>{{ item.name }}</text>

					<text>+£{{ item.price }}/{{ t('天') }}</text>

				</view>

			</view>



			<view class="service" v-if="detail.walk_status == '1'">

				<view class="service__head">

					<view>

						<text class="service__name">{{ t('遛狗') }}</text>

						<text class="service__sub">{{ t('在你家附近') }}</text>

					</view>

					<view class="service__price-wrap">

						<text class="service__price">£{{ detail.walk_price }}</text>

						<text class="service__sub">{{ t('每天') }}</text>

					</view>

				</view>

				<view class="service__extra" v-for="(item, index) in detail.walking_service || []" :key="'w' + index">

					<text>{{ item.name }}</text>

					<text>+£{{ item.price }}/{{ t('天') }}</text>

				</view>

			</view>



			<view class="service" v-if="detail.wash_status == '1'">

				<view class="service__head">

					<view>

						<text class="service__name">{{ t('美容') }}</text>

						<text class="service__sub">{{ t('在保姆家里') }}</text>

					</view>

					<view class="service__price-wrap">

						<text class="service__price">£{{ detail.wash_price }}</text>

						<text class="service__sub">{{ t('每天') }}</text>

					</view>

				</view>

				<view class="service__extra" v-for="(item, index) in detail.wash_service || []" :key="'g' + index">

					<text>{{ item.name }}</text>

					<text>+£{{ item.price }}/{{ t('天') }}</text>

				</view>

			</view>



			<view class="empty" v-if="!hasService">{{ t('暂无服务') }}</view>

		</view>



		<view class="footer">

			<view class="footer__btn" @click="goOrder">{{ t('立即预约') }}</view>

		</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import { sitterCommentList, sitterInfo } from '@/services/utils/request.js'

	import i18n from '@/locale/mixin.js'



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				uid: '',

				type: '',

				current: 0,

				tabIndex: 0,

				detail: {},

				banner: [],

				skillList: [],

				comList: [],

				comCount: 0,

				serviceValue: 1

			}

		},

		computed: {

			scoreText() {

				const n = Number(this.detail.score)

				return Number.isFinite(n) ? n.toFixed(1) : '0.0'

			},

			hasService() {

				return this.detail.board_status == '1' || this.detail.walk_status == '1' || this.detail.wash_status == '1'

			}

		},

		onLoad(option) {

			this.uid = option.uid || ''

			this.type = option.type || ''

			if (this.type === 'boarding') this.serviceValue = 0

			else if (this.type === 'grooming') this.serviceValue = 2

			else this.serviceValue = 1

			this.getDetail()

			this.getcomList()

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		methods: {

			onSwiperChange(e) {

				this.current = e.detail.current

			},

			preview(index) {

				if (!this.banner.length) return

				uni.previewImage({ urls: this.banner, current: this.banner[index] })

			},

			goUserHome() {

				if (!this.uid) return

				uni.navigateTo({ url: '/pages/user/userHome?id=' + this.uid })

			},

			getcomList() {

				sitterCommentList({

					page: 1,

					size: 50,

					uid: this.uid

				}).then((res) => {

					if (res.code !== 200) return

					this.comList = (res.data && res.data.list) || []

					this.comCount = (res.data && res.data.count) || 0

				})

			},

			getDetail() {

				uni.showLoading({ title: this.t('加载中') })

				sitterInfo({ uid: this.uid }).then((res) => {

					uni.hideLoading()

					if (res.code !== 200) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })

					}

					const data = res.data || {}

					this.detail = data

					this.banner = data.imgs ? String(data.imgs).split(',').filter(Boolean) : []

					this.skillList = data.tag ? String(data.tag).split(',').filter(Boolean) : []

					if (data.board_status == '1' && this.type === 'boarding') this.serviceValue = 0

					if (data.walk_status == '1' && this.type === 'walking') this.serviceValue = 1

					if (data.wash_status == '1' && this.type === 'grooming') this.serviceValue = 2

				}).catch(() => {

					uni.hideLoading()

					uni.showToast({ icon: 'none', title: this.t('网络异常') })

				})

			},

			goOrder() {

				if (!this.uid) return

				uni.navigateTo({

					url: `/pages/doctor/fuOrder?type=${this.serviceValue}&uid=${this.uid}`

				})

			}

		}

	}

</script>



<style lang="scss" scoped>

	.detail {

		min-height: 100vh;

		background: $paw-bg;

		padding-bottom: 180rpx;

		box-sizing: border-box;

	}



	.banner {

		position: relative;

		width: 100%;

		height: 520rpx;

		background: #e8f4fc;



		&__swiper {

			width: 100%;

			height: 100%;



			image {

				width: 100%;

				height: 100%;

			}

		}



		&__idx {

			position: absolute;

			right: 24rpx;

			bottom: 24rpx;

			padding: 6rpx 16rpx;

			border-radius: 999rpx;

			background: rgba(0, 0, 0, 0.45);

			color: #fff;

			font-size: 22rpx;

		}



		&--empty {

			display: flex;

			align-items: center;

			justify-content: center;



			image {

				width: 160rpx;

				height: 160rpx;

			}

		}

	}



	.profile {

		display: flex;

		gap: 20rpx;

		margin: -56rpx 24rpx 0;

		padding: 24rpx;

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;

		position: relative;

		z-index: 2;



		&__avatar {

			width: 112rpx;

			height: 112rpx;

			border-radius: 28rpx;

			border: 4rpx solid #fff;

			background: $paw-brand-tint;

			flex-shrink: 0;

		}



		&__meta {

			flex: 1;

			min-width: 0;

		}



		&__name {

			display: block;

			font-size: 34rpx;

			font-weight: 700;

			color: $paw-text;

		}



		&__title {

			display: block;

			margin-top: 6rpx;

			font-size: 24rpx;

			color: $paw-text-secondary;

		}



		&__score {

			display: block;

			margin-top: 10rpx;

			font-size: 24rpx;

			color: $paw-brand-dark;

		}

	}



	.tabs {

		display: flex;

		margin: 24rpx;

		padding: 8rpx;

		background: $paw-white;

		border-radius: 999rpx;

		box-shadow: $paw-shadow-card;



		&__item {

			flex: 1;

			text-align: center;

			height: 64rpx;

			line-height: 64rpx;

			border-radius: 999rpx;

			font-size: 26rpx;

			color: $paw-text-secondary;



			&.active {

				background: $paw-gradient-brand;

				color: #fff;

				font-weight: 600;

			}

		}

	}



	.panel {

		margin: 0 24rpx 24rpx;

		padding: 28rpx;

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;



		&__tit {

			display: block;

			font-size: 28rpx;

			font-weight: 700;

			color: $paw-text;

			margin: 8rpx 0 12rpx;

		}



		&__txt {

			display: block;

			font-size: 26rpx;

			line-height: 1.6;

			color: $paw-text-secondary;

			margin-bottom: 20rpx;

			white-space: pre-wrap;

		}

	}



	.skill {

		display: flex;

		align-items: center;

		gap: 12rpx;

		padding: 12rpx 0;

		font-size: 26rpx;

		color: $paw-text;

	}



	.review {

		display: flex;

		gap: 16rpx;

		padding: 20rpx 0;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);



		&:last-child {

			border-bottom: none;

		}



		&__avatar {

			width: 72rpx;

			height: 72rpx;

			border-radius: 50%;

			flex-shrink: 0;

		}



		&__body {

			flex: 1;

			min-width: 0;

		}



		&__row {

			display: flex;

			justify-content: space-between;

			gap: 12rpx;

		}



		&__name {

			font-size: 26rpx;

			font-weight: 600;

			color: $paw-text;

		}



		&__score {

			font-size: 22rpx;

			color: $paw-brand-dark;

		}



		&__time {

			display: block;

			margin-top: 4rpx;

			font-size: 22rpx;

			color: #b0b0b0;

		}



		&__content {

			display: block;

			margin-top: 10rpx;

			font-size: 26rpx;

			color: $paw-text-secondary;

			line-height: 1.5;

		}

	}



	.service {

		padding: 20rpx 0;

		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);



		&:last-child {

			border-bottom: none;

		}



		&__head {

			display: flex;

			justify-content: space-between;

			align-items: flex-start;

		}



		&__name {

			display: block;

			font-size: 30rpx;

			font-weight: 700;

			color: $paw-text;

		}



		&__sub {

			display: block;

			margin-top: 6rpx;

			font-size: 22rpx;

			color: $paw-text-secondary;

			text-align: right;

		}



		&__price-wrap {

			text-align: right;

		}



		&__price {

			display: block;

			font-size: 32rpx;

			font-weight: 700;

			color: $paw-brand-dark;

		}



		&__extra {

			display: flex;

			justify-content: space-between;

			margin-top: 14rpx;

			font-size: 24rpx;

			color: $paw-text-secondary;

		}

	}



	.empty {

		padding: 40rpx 0;

		text-align: center;

		font-size: 26rpx;

		color: #b0b0b0;

	}



	.footer {

		position: fixed;

		left: 0;

		right: 0;

		bottom: 0;

		padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));

		background: rgba(255, 255, 255, 0.96);

		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);

		z-index: 20;



		&__btn {

			@include paw-btn-primary;

			width: 100%;

			border-radius: $paw-radius-pill;

		}

	}

</style>


<template>
	<view class="content">
		<view class="navbox" :class="{ 'navbox--scrolled': navScrolled }">
			<image class="icon" src="../../static/header-logo.png" mode="heightFix"></image>
			<view class="add" @click="goaddpet()">
				<image src="../../static/image/index-nav-add.png"></image>
			</view>
		</view>
		<!-- 无宠物：引导添加 -->
		<view class="empty-pet-card" v-if="petlist.length === 0" @click="goaddpet()">
			<view class="empty-pet-card__card">
				<view class="empty-pet-card__body">
					<view class="empty-pet-card__avatar">
						<image class="empty-pet-card__avatar-img" src="../../static/logo.png" mode="aspectFill"></image>
						<view class="empty-pet-card__add-badge">+</view>
					</view>
					<view class="empty-pet-card__info">
						<text class="empty-pet-card__title">{{ t('添加爱宠') }}</text>
						<text class="empty-pet-card__desc">{{ t('建立健康档案，开启智能养宠') }}</text>
						<view class="empty-pet-card__tags">
							<text class="empty-pet-card__tag">{{ t('健康监测') }}</text>
							<text class="empty-pet-card__tag">{{ t('AI 助手') }}</text>
							<text class="empty-pet-card__tag">{{ t('智能设备') }}</text>
						</view>
					</view>
				</view>
				<view class="empty-pet-card__cta">
					<text class="empty-pet-card__cta-text">{{ t('点击添加第一只宠物') }}</text>
					<view class="empty-pet-card__cta-btn">{{ t('去添加') }}</view>
				</view>
			</view>
		</view>
		<!-- 有宠物：卡片轮播
		<view class="pet-list-swiper" v-else>
			<swiper
				class="pet-list-swiper__inner"
				:style="petSwiperHeight ? { height: petSwiperHeight + 'px' } : {}"
				:current="petindex"
				@change="onPetSwiperChange"
				:indicator-dots="petlist.length > 1"
				indicator-color="#EAEAEA"
				indicator-active-color="#1EB3FF"
				:circular="petlist.length > 1"
			>
				<swiper-item v-for="item in petlist" :key="item.id">
					<view class="pet-list-swiper__item" @click="editPet(item)">
						<petCard :detail="item"></petCard>
					</view>
				</swiper-item>
			</swiper>
		</view>
		-->
		<!-- 有宠物：卡片列表 -->
		<view class="pet-list" v-else>
			<view class="pet-list__item" v-for="item in petlist" :key="item.id" @click="editPet(item)">
				<petCard :detail="item"></petCard>
			</view>
		</view>
		<view class="service-section">
			<!-- AI Tools -->
			<view class="section-block">
				<view class="section-title">{{ t('AI工具') }}</view>
				<view class="ai-tools-row">
					<view class="tool-card tool-card--ai" @click="navigator('/pages/ai/qa', 'Ai')">
						<view class="tool-card__badge">AI</view>
						<image class="tool-card__icon" src="../../static/index-news-icon/Diagnosis.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('问诊') }}</view>
							<view class="tool-card__desc">{{ t('AI分析') }}</view>
						</view>
					</view>
					<view class="tool-card tool-card--ai" @click="navigator('/pages/ai/recognize?type=1', 'Ai')">
						<view class="tool-card__badge">AI</view>
						<image class="tool-card__icon" src="../../static/index-news-icon/Species.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('品种') }}</view>
							<view class="tool-card__desc">{{ t('品种认定') }}</view>
						</view>
					</view>
					<view class="tool-card tool-card--ai" @click="navigator('/pages/ai/recognize?type=2', 'Ai')">
						<view class="tool-card__badge">AI</view>
						<image class="tool-card__icon" src="../../static/index-news-icon/Emotion.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('情绪') }}</view>
							<view class="tool-card__desc">{{ t('情绪检测') }}</view>
						</view>
					</view>
				</view>
			</view>
			<!-- Health Assistant -->
			<view class="section-block">
				<view class="section-title">{{ t('健康助手') }}</view>
				<view class="health-grid">
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=8', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Eye.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('眼睛识别') }}</view>
							<view class="tool-card__desc">{{ t('眼部健康') }}</view>
						</view>
					</view>
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=6', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Skin.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('皮肤识别') }}</view>
							<view class="tool-card__desc">{{ t('皮肤健康') }}</view>
						</view>
					</view>
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=4', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Stool.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('排泄物识别') }}</view>
							<view class="tool-card__desc">{{ t('消化健康') }}</view>
						</view>
					</view>
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=7', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Ear.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('耳道识别') }}</view>
							<view class="tool-card__desc">{{ t('耳朵健康') }}</view>
						</view>
					</view>
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=3', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Oral.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('口腔识别') }}</view>
							<view class="tool-card__desc">{{ t('牙齿健康') }}</view>
						</view>
					</view>
					<view class="tool-card" @click="navigator('/pages/ai/signs?id=5', 'Ai')">
						<image class="tool-card__icon" src="../../static/index-news-icon/Vomit.svg" mode="aspectFit"></image>
						<view class="tool-card__info">
							<view class="tool-card__name">{{ t('呕吐物识别') }}</view>
							<view class="tool-card__desc">{{ t('呕吐原因') }}</view>
						</view>
					</view>
				</view>
			</view>
			<!-- Smart Device Center -->
			<view class="section-block">
				<view class="section-title">{{ t('智能设备') }}</view>
				<view class="device-row">
					<view class="device-card" @click="openband()">
						<view class="device-card__img-wrap">
							<image class="device-card__img" src="../../static/index-news-icon/feeding.svg" mode="aspectFit"></image>
						</view>
						<view class="device-card__name">{{ t('智能喂食') }}</view>
						<view class="device-card__online">{{ t('设备管理') }}</view>
					</view>
					<view class="device-card" @click="openband()">
						<view class="device-card__img-wrap">
							<image class="device-card__img" src="../../static/index-news-icon/drinking.svg" mode="aspectFit"></image>
						</view>
						<view class="device-card__name">{{ t('智能饮水监控') }}</view>
						<view class="device-card__online">{{ t('设备管理') }}</view>
					</view>
					<view class="device-card" @click="openband()">
						<view class="device-card__img-wrap">
							<image class="device-card__img" src="../../static/index-news-icon/tracking.svg" mode="aspectFit"></image>
						</view>
						<view class="device-card__name">{{ t('智能定位') }}</view>
						<view class="device-card__online">{{ t('设备管理') }}</view>
					</view>
					<view class="device-card" @click="openband()">
						<view class="device-card__img-wrap">
							<image class="device-card__img" src="../../static/index-news-icon/toilet.svg" mode="aspectFit"></image>
						</view>
						<view class="device-card__name">{{ t('智能猫砂盆') }}</view>
						<view class="device-card__online">{{ t('设备管理') }}</view>
					</view>
				</view>
			</view>
			<!-- Service Center -->
			<view class="section-block">
				<view class="section-title">{{ t('服务') }}</view>
				<view class="service-row">
					<view class="service-item" @click="navigator('/pages/mall/index', 'Mall')">
						<view class="service-item__circle">
							<image class="service-item__icon" src="../../static/index-news-icon/shop.svg" mode="aspectFit"></image>
						</view>
						<view class="service-item__name">{{ t('商城') }}</view>
					</view>
					<!-- <view class="service-item" @click="navigator('/pages/doctor/dolist')">
						<view class="service-item__circle">
							<image class="service-item__icon" src="../../static/index-news-icon/vet.svg" mode="aspectFit"></image>
						</view>
						<view class="service-item__name">兽医</view>
					</view> -->
					<view class="service-item" @click="openCare('walking')">
						<view class="service-item__circle">
							<image class="service-item__icon" src="../../static/index-news-icon/walking.svg" mode="aspectFit"></image>
						</view>
						<view class="service-item__name">{{ t('遛狗') }}</view>
					</view>
					<view class="service-item" @click="openCare('boarding')">
						<view class="service-item__circle">
							<image class="service-item__icon" src="../../static/index-news-icon/boarding.svg" mode="aspectFit"></image>
						</view>
						<view class="service-item__name">{{ t('寄宿') }}</view>
					</view>
					<view class="service-item" @click="openCare('grooming')">
						<view class="service-item__circle">
							<image class="service-item__icon" src="../../static/index-news-icon/grooming.svg" mode="aspectFit"></image>
						</view>
						<view class="service-item__name">{{ t('美容') }}</view>
					</view>
				</view>
			</view>
		</view>
		<!-- 优惠劵弹窗 -->
		<!-- 优惠劵弹窗（暂屏蔽）
		<uni-popup ref="couponPop" type="center" :isMaskClick="false">
			<view class="couponPop">
				<image class="image" src="../../static/coupon.png" mode="widthFix"
					@click="navigator('/pages/mine/Coupon'),closePop()"></image>
				<image class="close" src="../../static/icon/close.png" @click="closePop()"></image>
			</view>
		</uni-popup>
		-->
		<!-- 活动弹窗 -->
		<uni-popup ref="indexPop" type="center" :isMaskClick="true">
			<view class="indexPop">
				<image class="bag" :src="indexPopInfo.title" mode="widthFix" @load="showClose = true"></image>
				<image v-if="showClose" class="close" src="../../static/icon/close.png" @click="$refs.indexPop.close()">
				</image>
			</view>
		</uni-popup>
		<!-- 设备绑定弹窗 -->
		<uni-popup ref="bandpop" type="center">
			<view class="device-popbox">
				<view class="title">{{poptitle}}</view>
				<view class="field-wrap">
					<AppInput v-model="keyword" :placeholder="t('请输入设备ID')" />
				</view>
				<view class="btnbox">
					<view class="btn btnclose" @click="closeBandPop">
						{{ t('取消') }}
					</view>
					<view class="btn" @click="confirmBandBind">
						{{ t('确定') }}
					</view>
				</view>
			</view>
		</uni-popup>
		<GuestAuthSheet ref="guestAuth" />
		<tabBar currentPage="index"></tabBar>
	</view>
</template>

<script>
	import {
		getIndexPop,
		bindClient
	} from "@/services/utils/request.js"
	import { getCachedPets, fetchPets } from '@/stores/session.js'
	import tabBar from '@/components/zwy-tabBar/tabBar.vue';
	import petCard from '@/components/petCard/petCard.vue'
	import i18n from '@/locale/mixin.js'
	import GuestAuthSheet from '@/components/GuestAuthSheet/GuestAuthSheet.vue'
	export default {
		components: {
			tabBar,
			petCard,
			GuestAuthSheet,
		},
		mixins: [i18n],
		data() {
			return {
				petlist: getCachedPets(),
				petindex: 0,
				petSwiperHeight: 0,
				indexPopInfo: {
					title: '',
					content: '',
				},
				showClose: false,
				keyword: '',
				poptitle: '',
				petid: '',
				navScrolled: false,
				_navLock: false
			}
		},
		onPageScroll(e) {
			this.navScrolled = e.scrollTop > 8
		},
		onShow() {
			var token = uni.getStorageSync('PawFamToken')
			if (token) {
				const cached = getCachedPets()
				if (cached.length) this.petlist = cached
				this.getpet({ silent: this.petlist.length > 0 })
			} else {
				this.petlist = []
			}
			this.$nextTick(() => {
				this.getNewsUser()
			})
		},
		onLoad() {
			var token = uni.getStorageSync('PawFamToken')
			if (token) {
				this.getPopBox()
			}
		},
		onPullDownRefresh() {
			this.getpet({ force: true, silent: true }).finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		methods: {
			getPopBox() {
				getIndexPop().then(res => {
					this.indexPopInfo = res.data
					if (res.data.title != 0) {
						this.$refs.indexPop.open()
					}
				})
			},
			closePop() {
				this.$refs.couponPop?.close()
				uni.setStorageSync('isNewLogin', false);
			},
			getNewsUser() {
				// couponPop 暂已屏蔽，无 ref 时直接跳过
				if (!this.$refs.couponPop) return
				var newsUser = uni.getStorageSync('isNewLogin')
				if (newsUser) {
					this.$refs.couponPop.open()
				}
			},
			getsports() {
				var token = uni.getStorageSync('PawFamToken')
				if (!token) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				if (this.petlist.length > 0) {
					const pet = this.petlist[this.petindex]
					uni.navigateTo({
						url: '/pages/index/sports?id=' + (pet.client_id || 0) + '&petid=' + pet.id
					})
				} else {
					uni.showToast({
						icon: 'none',
						title: this.t('请先添加宠物'),
					})
				}
			},
			editPet(item) {
				uni.setStorageSync('petdetail', item);
				uni.navigateTo({
					url: '/pages/pet/addPet?type=edit'
				})
			},
			onPetSwiperChange(e) {
				this.petindex = e.detail.current
				this.updatePetSwiperHeight()
			},
			updatePetSwiperHeight() {
				this.$nextTick(() => {
					setTimeout(() => {
						uni.createSelectorQuery().in(this)
							.selectAll('.pet-list-swiper__item .pet-card-root')
							.boundingClientRect((data) => {
								const rects = Array.isArray(data) ? data : (data ? [data] : [])
								if (!rects.length) return
								const maxHeight = Math.max(...rects.map(item => item.height || 0))
								if (maxHeight > 0) {
									const dotExtra = this.petlist.length > 1 ? 20 : 0
									this.petSwiperHeight = Math.ceil(maxHeight) + dotExtra
								}
							}).exec()
					}, 50)
				})
			},
			getpet(options = {}) {
				const silent = options.silent === true
				const force = options.force === true
				if (!silent) uni.showLoading()
				return fetchPets({ force }).then((list) => {
					this.petlist = Array.isArray(list) ? list : []
					if (this.petindex >= this.petlist.length) {
						this.petindex = 0
					}
					this.updatePetSwiperHeight()
					return this.petlist
				}).finally(() => {
					if (!silent) uni.hideLoading()
				})
			},
			goaddpet() {
				var token = uni.getStorageSync('PawFamToken')
				if (token) {
					uni.navigateTo({
						url: '/pages/pet/addPet?type=add'
					})
				} else {
					uni.navigateTo({
						url: '/pages/login/login'
					})
				}
			},
			openFmip() {
				this.comingSoon()
			},
			comingSoon() {
				uni.showToast({
					icon: 'none',
					title: this.t('功能即将开放')
				})
			},
			openband() {
				var token = uni.getStorageSync('PawFamToken')
				if (!token) {
					uni.navigateTo({
						url: '/pages/login/login'
					})
					return
				}
				if (this.petlist.length === 0) {
					uni.showToast({
						icon: 'none',
						title: this.t('请先添加宠物'),
					})
					return
				}
				this.petid = this.petlist[this.petindex].id
				this.poptitle = this.t('绑定设备')
				this.$refs.bandpop.open()
			},
			closeBandPop() {
				this.$refs.bandpop.close()
			},
			confirmBandBind() {
				if (!this.keyword) {
					return uni.showToast({
						icon: "none",
						title: this.t('请输入设备ID')
					});
				}
				bindClient({
					pet_id: this.petid,
					client_id: this.keyword
				}).then(res => {
					if (res.code !== 200) {
						return uni.showToast({
							title: res.msg,
							icon: 'none',
						});
					}
					this.keyword = ''
					this.getpet({ force: true, silent: true })
					this.$refs.bandpop.close()
				})
			},
			openCare(type) {
				const kind = type === 'boarding' || type === 'grooming' ? type : 'walking'
				this.openPage('/pages/doctor/demand?type=' + kind)
			},
			/** 统一安全跳转：防连点；失败不连打 navigateTo/redirectTo，避免 iOS 导航锁死 */
			openPage(url, opt = {}) {
				if (!url || this._navLock) return
				const needLogin = opt.needLogin !== false
				if (needLogin && !uni.getStorageSync('PawFamToken')) {
					uni.navigateTo({ url: '/pages/login/login' })
					return
				}
				this._navLock = true
				uni.navigateTo({
					url,
					complete: () => {
						setTimeout(() => {
							this._navLock = false
						}, 600)
					},
					fail: (err) => {
						console.warn('[index] openPage fail', url, err)
						uni.showToast({
							icon: 'none',
							title: this.t('页面打开失败')
						})
					}
				})
			},
			navigator(url, type) {
				if (url == 1) {
					uni.showToast({
						icon: 'none',
						title: this.t('暂未开放')
					})
					return
				}
				if (type == 'Ai' || type == 'Mall') {
					if (!uni.getStorageSync('PawFamToken')) {
						this.$refs.guestAuth && this.$refs.guestAuth.open({ redirect: url })
						return
					}
					this.openPage(url)
					return
				}
				this.openPage(url)
			},
		},
	}
</script>

<style lang="scss" scoped>
	$content-bg: $paw-bg-card;
	$color-primary: $paw-brand;
	$color-accent: $paw-brand-dark;
	$color-accent-strong: $paw-brand-strong;
	$color-dark: $paw-text;
	$color-text: $paw-text-strong;
	$color-text-secondary: $paw-text-secondary;
	$color-text-muted: $paw-text-muted;
	$color-border: $paw-border;
	.content {
		min-height: 100vh;
		background: #FFFFFF;
		box-sizing: border-box;
		padding-bottom: calc(160rpx + constant(safe-area-inset-bottom));
		padding-bottom: calc(160rpx + env(safe-area-inset-bottom));
		.navbox {
			position: sticky;
			top: 0;
			z-index: 100;
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 16rpx 32rpx;
			padding-top: calc(var(--status-bar-height) + 16rpx);
			background: rgba(255, 255, 255, 0.48);
			backdrop-filter: saturate(180%) blur(24px);
			-webkit-backdrop-filter: saturate(180%) blur(24px);
			border-bottom: 1rpx solid rgba(255, 255, 255, 0.35);
			box-shadow: 0 1rpx 0 rgba(30, 179, 255, 0.04);
			transition: background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
			&--scrolled {
				background: rgba(255, 255, 255, 0.78);
				border-bottom-color: rgba(30, 179, 255, 0.12);
				box-shadow: 0 10rpx 28rpx rgba(26, 43, 58, 0.06);
			}
			.icon {
				height: 64rpx;
				width: 240rpx;
			}
			.add {
				width: 80rpx;
				height: 80rpx;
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
					width: 40rpx;
					height: 40rpx;
				}
			}
		}
		.empty-pet-card {
			margin: 24rpx 32rpx 8rpx;
			&__card {
				padding: 28rpx 24rpx;
				border-radius: 28rpx;
				background: #FFFFFF url(@/static/index-news-icon/card-bag.png);
				background-size: 100% 100%;
				box-shadow: 0 8rpx 24rpx rgba(58, 40, 36, 0.06);
			}
			&__body {
				display: flex;
				flex-direction: row;
				align-items: center;
			}
			&__avatar {
				position: relative;
				flex-shrink: 0;
				width: 160rpx;
				height: 160rpx;
				padding: 6rpx;
				box-sizing: border-box;
				border-radius: 50%;
				background: linear-gradient(145deg, #1EB3FF 0%, #1EB3FF 45%, $color-accent 100%);
				box-shadow: 0 8rpx 20rpx rgba(30, 179, 255, 0.35);
			}
			&__avatar-img {
				width: 100%;
				height: 100%;
				border-radius: 50%;
				display: block;
				background: #fff;
			}
			&__add-badge {
				position: absolute;
				right: -2rpx;
				bottom: -2rpx;
				width: 48rpx;
				height: 48rpx;
				border-radius: 50%;
				background: $color-accent;
				color: #fff;
				font-size: 36rpx;
				font-weight: 600;
				line-height: 44rpx;
				text-align: center;
				border: 4rpx solid #fff;
				box-shadow: 0 4rpx 12rpx rgba(30, 179, 255, 0.35);
			}
			&__info {
				flex: 1;
				min-width: 0;
				margin-left: 24rpx;
				display: flex;
				flex-direction: column;
			}
			&__title {
				font-size: 36rpx;
				font-weight: 700;
				color: $color-text;
				line-height: 1.3;
			}
			&__desc {
				margin-top: 8rpx;
				font-size: 24rpx;
				font-weight: 400;
				color: $color-text-muted;
				line-height: 1.4;
			}
			&__tags {
				display: flex;
				flex-direction: row;
				flex-wrap: wrap;
				margin-top: 16rpx;
				margin-right: -10rpx;
				margin-bottom: -10rpx;
			}
			&__tag {
				margin-right: 10rpx;
				margin-bottom: 10rpx;
				padding: 6rpx 16rpx;
				border-radius: 12rpx;
				background: #FFFFFF;
				border: 1rpx solid $color-border;
				font-size: 20rpx;
				font-weight: 600;
				color: $color-text-secondary;
				line-height: 1.35;
			}
			&__cta {
				display: flex;
				flex-direction: row;
				align-items: center;
				justify-content: space-between;
				margin-top: 24rpx;
				padding: 18rpx 20rpx;
				border-radius: 20rpx;
				background: #FFFFFF;
				border: 1rpx solid $color-border;
			}
			&__cta-text {
				font-size: 24rpx;
				font-weight: 500;
				color: $color-text-secondary;
			}
			&__cta-btn {
				padding: 10rpx 28rpx;
				border-radius: 999rpx;
				background: linear-gradient(135deg, $color-accent 0%, $color-accent-strong 100%);
				color: #fff;
				font-size: 24rpx;
				font-weight: 600;
				line-height: 1.3;
			}
			&:active .empty-pet-card__cta-btn {
				opacity: 0.88;
			}
		}
		/* 卡片轮播样式保留
		.pet-list-swiper {
			padding: 0 8rpx;
			margin-bottom: 8rpx;
			&__item {
				box-sizing: border-box;
			}
			&__item ::v-deep .card {
				margin-bottom: 0;
				background: #FFFFFF url(@/static/index-news-icon/card-bag.png);
				background-size: 100% 100%;
				box-shadow: 0 8rpx 24rpx rgba(58, 40, 36, 0.06);
			}
			&__item ::v-deep .pet-card__avatar-ring {
				background: linear-gradient(145deg, #1EB3FF 0%, #1EB3FF 45%, $color-accent 100%);
				box-shadow: 0 8rpx 20rpx rgba(30, 179, 255, 0.35);
			}
			&__item ::v-deep .pet-card__meta-row {
				border-top-color: $color-border;
			}
			&__item ::v-deep .right .name text {
				color: $color-text;
			}
			&__item ::v-deep .right .type,
			&__item ::v-deep .right .grid.pet-card__tags .item {
				color: $color-text-secondary;
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .right .grid.pet-card__tags .item.year {
				color: #FFFFFF;
				background: linear-gradient(135deg, $color-accent 0%, $color-accent-strong 100%);
				border-color: transparent;
			}
			&__item ::v-deep .pet-card__tag-star-wrap {
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .Health {
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .Health .left {
				background: linear-gradient(90deg, $color-primary, $color-accent);
			}
			&__item ::v-deep .Health .center {
				background: linear-gradient(90deg, rgba(30, 179, 255, 0.95), rgba(10, 154, 230, 0.85));
			}
			&__item ::v-deep .Health .center .min,
			&__item ::v-deep .Health .center .max {
				color: $color-text-muted;
			}
			&__item ::v-deep .Health .numHeght {
				color: $color-accent;
			}
			&__item ::v-deep .Health .txt {
				color: $color-text-secondary;
			}
		}
		*/
		.pet-list {
			padding: 0 8rpx;
			margin-bottom: 8rpx;
			&__item {
				box-sizing: border-box;
			}
			&__item ::v-deep .card {
				margin-bottom: 20rpx;
				background: #FFFFFF url(@/static/index-news-icon/card-bag.png);
				background-size: 100% 100%;
				box-shadow: 0 8rpx 24rpx rgba(58, 40, 36, 0.06);
			}
			&__item:last-child ::v-deep .card {
				margin-bottom: 0;
			}
			&__item ::v-deep .pet-card__avatar-ring {
				background: linear-gradient(145deg, #1EB3FF 0%, #1EB3FF 45%, $color-accent 100%);
				box-shadow: 0 8rpx 20rpx rgba(30, 179, 255, 0.35);
			}
			&__item ::v-deep .pet-card__meta-row {
				border-top-color: $color-border;
			}
			&__item ::v-deep .right .name text {
				color: $color-text;
			}
			&__item ::v-deep .right .type,
			&__item ::v-deep .right .grid.pet-card__tags .item {
				color: $color-text-secondary;
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .right .grid.pet-card__tags .item.year {
				color: #FFFFFF;
				background: linear-gradient(135deg, $color-accent 0%, $color-accent-strong 100%);
				border-color: transparent;
			}
			&__item ::v-deep .pet-card__tag-star-wrap {
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .Health {
				background: #FFFFFF;
				border-color: $color-border;
			}
			&__item ::v-deep .Health .left {
				background: linear-gradient(90deg, $color-primary, $color-accent);
			}
			&__item ::v-deep .Health .center {
				background: linear-gradient(90deg, rgba(30, 179, 255, 0.95), rgba(10, 154, 230, 0.85));
			}
			&__item ::v-deep .Health .center .min,
			&__item ::v-deep .Health .center .max {
				color: $color-text-muted;
			}
			&__item ::v-deep .Health .numHeght {
				color: $color-accent;
			}
			&__item ::v-deep .Health .txt {
				color: $color-text-secondary;
			}
		}
		.service-section {
			padding: 8rpx 32rpx 40rpx;
			.section-block {
				margin-bottom: 32rpx;
				&:last-child {
					margin-bottom: 0;
				}
			}
			.section-title {
				margin-bottom: 20rpx;
				color: $color-dark;
				font-family: Poppins, sans-serif;
				font-size: 32rpx;
				font-weight: 700;
				line-height: 1.3;
				letter-spacing: -0.02em;
			}
			.tool-card {
				position: relative;
				display: flex;
				flex-direction: row;
				align-items: center;
				box-sizing: border-box;
				padding: 20rpx 14rpx 20rpx 16rpx;
				border-radius: 20rpx;
				background: #F0F9FF;
				border: 1rpx solid rgba(30, 179, 255, 0.18);
				overflow: hidden;
				&--ai {
					padding-top: 28rpx;
				}
				&__badge {
					position: absolute;
					top: 0;
					left: 0;
					z-index: 1;
					min-width: 44rpx;
					height: 28rpx;
					padding: 0 8rpx;
					border-radius: 0 0 12rpx 0;
					background: $color-primary;
					color: #FFFFFF;
					font-family: Poppins, sans-serif;
					font-size: 18rpx;
					font-weight: 700;
					line-height: 28rpx;
					text-align: center;
					letter-spacing: 1rpx;
				}
				&__icon {
					flex-shrink: 0;
					width: 56rpx;
					height: 56rpx;
					margin-right: 10rpx;
				}
				&__info {
					flex: 1;
					min-width: 0;
				}
				&__name {
					color: $color-dark;
					font-family: Poppins, sans-serif;
					font-size: 22rpx;
					font-weight: 700;
					line-height: 1.3;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
				&__desc {
					margin-top: 4rpx;
					color: $color-text-muted;
					font-family: Poppins, sans-serif;
					font-size: 18rpx;
					font-weight: 400;
					line-height: 1.35;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
			}
			.ai-tools-row {
				display: flex;
				flex-direction: row;
				gap: 12rpx;
				.tool-card {
					flex: 1;
					min-width: 0;
				}
			}
			.health-grid {
				display: flex;
				flex-direction: row;
				flex-wrap: wrap;
				justify-content: space-between;
				gap: 16rpx 0;
				.tool-card {
					width: calc((100% - 24rpx) / 3);
				}
			}
			.device-row {
				display: flex;
				flex-direction: row;
				justify-content: space-between;
				gap: 12rpx;
			}
			.device-card {
				flex: 1;
				min-width: 0;
				display: flex;
				flex-direction: column;
				align-items: stretch;
				padding: 16rpx 14rpx 18rpx;
				border-radius: 20rpx;
				background: #F0F9FF;
				box-shadow: 0 4rpx 16rpx rgba(58, 40, 36, 0.04);
				box-sizing: border-box;
				&__img-wrap {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					height: 132rpx;
					margin-bottom: 12rpx;
					border-radius: 14rpx;
					background: #F0F9FF;
					overflow: hidden;
				}
				&__img {
					width: 100%;
					height: 100%;
					mix-blend-mode: multiply;
				}
				&__name {
					color: $color-dark;
					font-family: Poppins, sans-serif;
					font-size: 22rpx;
					font-weight: 700;
					line-height: 1.35;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
					text-align: center;
				}
				&__online {
					text-align: center;
					margin-top: 8rpx;
					color: #22c55e;
					font-family: Poppins, sans-serif;
					font-size: 20rpx;
					font-weight: 600;
					line-height: 1.3;
				}
				&--soon {
					opacity: 0.92;
					.device-card__online {
						color: $paw-text-muted;
					}
				}
			}
			.service-row {
				display: flex;
				flex-direction: row;
				justify-content: space-between;
				align-items: flex-start;
			}
			.service-item {
				display: flex;
				flex-direction: column;
				align-items: center;
				width: 19%;
				min-width: 0;
				&__circle {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 104rpx;
					height: 104rpx;
					border-radius: 24rpx;
					background: #F0F9FF;
				}
				&__icon {
					width: 80rpx;
					height: 80rpx;
				}
				&__name {
					margin-top: 12rpx;
					width: 100%;
					text-align: center;
					color: $color-dark;
					font-family: Poppins, sans-serif;
					font-size: 22rpx;
					font-weight: 600;
					line-height: 1.3;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
			}
		}
		.couponPop {
			.image {
				width: 740rpx;
				display: block;
			}
			.close {
				width: 60rpx;
				height: 60rpx;
				display: block;
				margin: 20rpx auto;
			}
		}
		.indexPop {
			border-radius: 20rpx;
			width: 650rpx;
			display: flex;
			flex-direction: column;
			.bag {
				width: 100%;
			}
			.close {
				width: 70rpx;
				height: 70rpx;
				margin: 20rpx auto;
			}
		}
		.device-popbox {
			width: 612rpx;
			min-height: 335rpx;
			background: #FFFFFF;
			border-radius: 19rpx;
			border: 1rpx solid $color-border;
			box-sizing: border-box;
			padding: 50rpx 35rpx 35rpx 50rpx;
			display: flex;
			flex-direction: column;
			.title {
				text-align: center;
				font-size: 38rpx;
				font-weight: 600;
				color: $color-text;
				line-height: 40rpx;
			}
			.field-wrap {
				flex: 1;
				padding: 28rpx 0;
			}
			.btnbox {
				display: flex;
				justify-content: space-around;
				.btn {
					width: 200rpx;
					height: 80rpx;
					background: $color-primary;
					border-radius: 15rpx;
					text-align: center;
					font-size: 31rpx;
					font-weight: 400;
					color: $color-text-secondary;
					line-height: 80rpx;
					border: 2rpx solid $color-primary;
					box-sizing: border-box;
				}
				.btnclose {
					box-sizing: border-box;
					background-color: #FFFFFF;
					border: 2rpx solid $color-border;
					color: $color-text-muted;
				}
			}
		}
	}
</style>

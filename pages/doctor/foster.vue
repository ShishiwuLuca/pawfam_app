<template>

	<view class="foster">

		<GlassNavbar ref="navbar" :title="pageTitle" />



		<view class="toolbar">

			<view class="search">

				<input

					class="search__input"

					v-model="keyword"

					confirm-type="search"

					:placeholder="t('搜索保姆')"

					@confirm="getlist"

				/>

				<text class="search__btn" @click="getlist">{{ t('搜索') }}</text>

			</view>

			<text class="toolbar__count">{{ t('共') }} {{ count }} {{ t('条') }}</text>

		</view>



		<view

			class="card"

			v-for="(item, index) in list"

			:key="'m-' + (item.uid || index)"

			@click="goDetail(item)"

		>

			<image class="card__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

			<view class="card__body">

				<view class="card__row">

					<text class="card__name">{{ item.name || 'PawFam' }}</text>

					<text class="card__score">★ {{ scoreText(item.score) }}</text>

				</view>

				<text class="card__desc">{{ item.title || '' }}</text>

				<view class="card__meta">

					<text class="card__dist">{{ item.distance != null ? item.distance + ' km' : '-' }}</text>

					<text class="card__price">£{{ displayPrice(item) }}</text>

				</view>

				<text class="card__comments" v-if="item.commentNum">{{ item.commentNum }} {{ t('条评价') }}</text>

			</view>

		</view>



		<view class="section-tit" v-if="notlist.length">{{ t('为你推荐更多服务') }}</view>

		<view

			class="card"

			v-for="(item, index) in notlist"

			:key="'n-' + (item.uid || index)"

			@click="goDetail(item)"

		>

			<image class="card__avatar" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>

			<view class="card__body">

				<view class="card__row">

					<text class="card__name">{{ item.name || 'PawFam' }}</text>

					<text class="card__score">★ {{ scoreText(item.score) }}</text>

				</view>

				<text class="card__desc">{{ item.title || '' }}</text>

				<view class="card__meta">

					<text class="card__dist">{{ item.distance != null ? item.distance + ' km' : '-' }}</text>

					<text class="card__price">£{{ displayPrice(item) }}</text>

				</view>

			</view>

		</view>



		<image

			class="kong"

			v-if="!loading && !list.length && !notlist.length"

			src="/static/image/kong.png"

			mode="widthFix"

		></image>



		<view class="fab" @click="goPublish">

			<uni-icons type="plusempty" size="28" color="#FFFFFF"></uni-icons>

		</view>

	</view>

</template>



<script>

	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'

	import { notSitterList, sitterInfo, sitterList } from '@/services/utils/request.js'

	import i18n from '@/locale/mixin.js'



	export default {

		components: { GlassNavbar },

		mixins: [i18n],

		data() {

			return {

				keyword: '',

				task_type: 'walking',

				sitterType: 2,

				sitterDetail: null,

				sitterUids: '',

				page: 1,

				list: [],

				notlist: [],

				count: 0,

				loading: false,

				noMore: false,

				mySitter: null

			}

		},

		computed: {

			pageTitle() {

				if (this.task_type === 'boarding') return this.t('寄宿保姆')

				if (this.task_type === 'grooming') return this.t('美容服务')

				return this.t('遛狗保姆')

			}

		},

		onLoad(option) {

			this.task_type = (option && option.type) || 'walking'

			if (this.task_type === 'walking') {

				this.sitterDetail = uni.getStorageSync('walkingSitterDetail') || {}

				this.sitterType = 2

			} else if (this.task_type === 'boarding') {

				this.sitterDetail = uni.getStorageSync('boardingSitterDetail') || {}

				this.sitterType = 1

			} else {

				this.sitterDetail = uni.getStorageSync('washSitterDetail') || {}

				this.sitterType = 3

			}

			this.loadMySitter()

		},

		onReady() {

			this.ensureLocation().then(() => {
				this.getlist()
			})

		},

		onShow() {

			this.loadMySitter()

		},

		onPageScroll(e) {

			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)

		},

		onReachBottom() {

			this.loadMore()

		},

		methods: {

			loadMySitter() {

				sitterInfo().then((res) => {

					if (res.code === 200 && res.data && res.data.uid) {

						this.mySitter = res.data

					} else {

						this.mySitter = null

					}

				}).catch(() => {

					this.mySitter = null

				})

			},

			goPublish() {

				const mode = this.mySitter && this.mySitter.uid ? 'edit' : 'add'

				uni.navigateTo({
					url: '/pages/doctor/addfoster?type=' + mode
				})

			},

			scoreText(score) {

				const n = Number(score)

				return Number.isFinite(n) ? n.toFixed(1) : '0.0'

			},

			displayPrice(item) {
				if (!item) return '0.00'
				const pick = (camel, snake) => {
					const v = item[camel] != null && item[camel] !== '' ? item[camel] : item[snake]
					if (v == null || v === '' || v === '0.00') return ''
					return String(v)
				}
				if (this.task_type === 'boarding') {
					return pick('boardPrice', 'board_price') || '0.00'
				}
				if (this.task_type === 'grooming') {
					return pick('washPrice', 'wash_price') || '0.00'
				}
				return pick('walkPrice', 'walk_price') || '0.00'
			},

			addr() {

				const d = this.sitterDetail || {}

				return d.addrress || d.address || {}

			},

			parseCoord(v) {

				const n = Number(v)

				return Number.isFinite(n) ? n : NaN

			},

			/** 仅使用已有坐标或默认点，不主动弹系统定位权限 */
			ensureLocation() {

				const current = this.addr()

				const lat = this.parseCoord(current.latitude)

				const lng = this.parseCoord(current.longitude)

				if (Number.isFinite(lat) && Number.isFinite(lng)) {

					this.applyCoords(lat, lng, current.site || '')

					return Promise.resolve()

				}

				const cached = uni.getStorageSync('location') || {}

				const cLat = this.parseCoord(cached.latitude)

				const cLng = this.parseCoord(cached.longitude)

				if (Number.isFinite(cLat) && Number.isFinite(cLng)) {

					this.applyCoords(cLat, cLng, cached.site || '')

					return Promise.resolve()

				}

				this.applyCoords(51.5074, -0.1278, '')

				return Promise.resolve()

			},

			applyCoords(lat, lng, site = '') {

				const next = {

					latitude: lat,

					longitude: lng,

					site: site || (this.addr().site || '')

				}

				if (!this.sitterDetail || typeof this.sitterDetail !== 'object') {

					this.sitterDetail = {}

				}

				this.sitterDetail.addrress = { ...next }

				this.sitterDetail.address = { ...next }

				const key =

					this.task_type === 'boarding'

						? 'boardingSitterDetail'

						: this.task_type === 'grooming'

							? 'washSitterDetail'

							: 'walkingSitterDetail'

				uni.setStorageSync(key, this.sitterDetail)

			},

			goDetail(item) {

				if (!item || !item.uid) return

				uni.navigateTo({

					url: `/pages/doctor/fuDetail?uid=${item.uid}&type=${this.task_type}`

				})

			},

			coordsPayload() {

				const address = this.addr()

				const lat = this.parseCoord(address.latitude)

				const lng = this.parseCoord(address.longitude)

				return {

					lat: Number.isFinite(lat) ? lat : 51.5074,

					lng: Number.isFinite(lng) ? lng : -0.1278

				}

			},

			getlist() {

				this.list = []

				this.notlist = []

				this.count = 0

				this.sitterUids = ''

				this.page = 1

				this.noMore = false

				this.loading = true

				uni.showLoading({ title: this.t('加载中') })



				const { lat, lng } = this.coordsPayload()

				const timeInfo = this.sitterDetail && this.sitterDetail.timeInfo

				const hasFilter = !!(timeInfo || this.keyword)



				const finishNot = () => {

					this.getnotSitterList(true)

				}



				if (!hasFilter) {

					finishNot()

					return

				}



				sitterList({

					page: 1,

					size: 999,

					type: this.sitterType,

					date: timeInfo && timeInfo.data ? timeInfo.data.join(',') : '',

					title: this.keyword || '',

					lng,

					lat

				}).then((res) => {

					if (res.code !== 200) {

						uni.hideLoading()

						this.loading = false

						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })

					}

					const data = res.data || {}

					if (data.count > 0) {

						this.count = data.count || 0

						this.list = data.list || []

						this.sitterUids = data.sitterUids || ''

					} else {

						this.sitterUids = ''

					}

					finishNot()

				}).catch(() => {

					uni.hideLoading()

					this.loading = false

					uni.showToast({ icon: 'none', title: this.t('网络异常') })

				})

			},

			getnotSitterList(isFirst) {

				const { lat, lng } = this.coordsPayload()

				notSitterList({

					page: this.page,

					size: 20,

					type: this.sitterType,

					sitter_uids: this.sitterUids || '',

					lng,

					lat

				}).then((res) => {

					uni.hideLoading()

					this.loading = false

					if (res.code !== 200) {

						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })

					}

					const data = res.data || {}

					const rows = data.list || []

					if (isFirst) {

						this.count += data.count || 0

						this.notlist = rows

					} else {

						this.notlist = this.notlist.concat(rows)

					}

					if (!rows.length) this.noMore = true

				}).catch(() => {

					uni.hideLoading()

					this.loading = false

					uni.showToast({ icon: 'none', title: this.t('网络异常') })

				})

			},

			loadMore() {

				if (this.loading || this.noMore) return

				this.loading = true

				this.page += 1

				uni.showLoading({ title: this.t('加载中') })

				this.getnotSitterList(false)

			}

		}

	}

</script>



<style lang="scss" scoped>

	.foster {

		min-height: 100vh;

		background: $paw-bg;

		padding: 8rpx $page-padding-x 48rpx;

		box-sizing: border-box;

	}



	.toolbar {

		padding: 8rpx 0 20rpx;



		&__count {

			display: block;

			margin-top: 16rpx;

			font-size: 26rpx;

			color: $paw-text-secondary;

		}

	}



	.search {

		display: flex;

		align-items: center;

		height: 72rpx;

		padding: 0 8rpx 0 24rpx;

		border-radius: 999rpx;

		background: $paw-white;

		box-shadow: $paw-shadow-card;



		&__input {

			flex: 1;

			height: 72rpx;

			font-size: 26rpx;

		}



		&__btn {

			padding: 0 24rpx;

			height: 56rpx;

			line-height: 56rpx;

			border-radius: 999rpx;

			background: $paw-gradient-brand;

			color: #fff;

			font-size: 24rpx;

			font-weight: 600;

		}

	}



	.section-tit {

		margin: 12rpx 4rpx 20rpx;

		font-size: 28rpx;

		font-weight: 600;

		color: $paw-text;

	}



	.card {

		display: flex;

		gap: 20rpx;

		padding: 24rpx;

		margin-bottom: 20rpx;

		background: $paw-white;

		border-radius: $paw-radius-xl;

		box-shadow: $paw-shadow-card;



		&__avatar {

			width: 148rpx;

			height: 148rpx;

			border-radius: 24rpx;

			flex-shrink: 0;

			background: $paw-brand-tint;

		}



		&__body {

			flex: 1;

			min-width: 0;

		}



		&__row {

			display: flex;

			align-items: center;

			justify-content: space-between;

			gap: 12rpx;

		}



		&__name {

			font-size: 30rpx;

			font-weight: 700;

			color: $paw-text;

			overflow: hidden;

			text-overflow: ellipsis;

			white-space: nowrap;

		}



		&__score {

			font-size: 24rpx;

			color: $paw-brand-dark;

			flex-shrink: 0;

		}



		&__desc {

			display: block;

			margin-top: 8rpx;

			font-size: 24rpx;

			color: $paw-text-secondary;

			overflow: hidden;

			text-overflow: ellipsis;

			white-space: nowrap;

		}



		&__meta {

			display: flex;

			align-items: center;

			justify-content: space-between;

			margin-top: 16rpx;

		}



		&__dist {

			font-size: 24rpx;

			color: $paw-text-secondary;

		}



		&__price {

			font-size: 30rpx;

			font-weight: 700;

			color: $paw-brand-dark;

		}



		&__comments {

			display: block;

			margin-top: 8rpx;

			font-size: 22rpx;

			color: #b0b0b0;

		}

	}



	.kong {

		width: 360rpx;

		margin: 120rpx auto 0;

		display: block;

	}



	.fab {

		position: fixed;

		right: 40rpx;

		bottom: calc(48rpx + env(safe-area-inset-bottom));

		width: 100rpx;

		height: 100rpx;

		border-radius: 50%;

		display: flex;

		align-items: center;

		justify-content: center;

		background: $paw-gradient-brand;

		box-shadow: 0 12rpx 28rpx rgba(30, 179, 255, 0.35);

		z-index: 30;

	}

</style>


<template>
	<view class="page">
		<GlassNavbar ref="navbar" :title="t('我的服务')" />

		<view class="tabs">
			<view class="tabs__item" :class="{ active: tab === 0 }" @click="setTab(0)">{{ t('我的服务') }}</view>
			<view class="tabs__item" :class="{ active: tab === 1 }" @click="setTab(1)">
				<text>{{ t('我的预约') }}</text>
				<view class="tabs__dot" v-if="hasPending"></view>
			</view>
			<view class="tabs__item" :class="{ active: tab === 2 }" @click="setTab(2)">
				<text>{{ t('接单大厅') }}</text>
				<view class="tabs__dot" v-if="hasHall"></view>
			</view>
		</view>

		<view v-if="tab === 0" class="card" v-show="detail && detail.uid">
			<view class="card__head">
				<image class="card__avatar" :src="avatar" mode="aspectFill"></image>
				<view class="card__meta">
					<view class="card__name-row">
						<text class="card__title">{{ detail.title || detail.name || t('我的服务') }}</text>
						<text class="card__status" :class="auditTone" v-if="auditLabel">{{ auditLabel }}</text>
					</view>
					<text class="card__score" v-if="scoreText">★ {{ scoreText }}</text>
					<text class="card__addr" v-if="detail.address">{{ detail.address }}</text>
				</view>
			</view>

			<view class="card__services" v-if="services.length">
				<view class="card__service" v-for="item in services" :key="item.key">
					<text class="card__service-name">{{ item.name }}</text>
					<text class="card__service-amount">£{{ item.amount }}</text>
					<text class="card__service-unit">/{{ item.unit }}</text>
				</view>
			</view>

			<text class="card__about" v-if="detail.about">{{ detail.about }}</text>
			<text class="card__contact" v-if="contactText">{{ t('联系方式') }} · {{ contactText }}</text>
			<text class="card__reason" v-if="auditReason">{{ auditReason }}</text>

			<view class="card__edit" @click="goEdit">{{ t('编辑') }}</view>
		</view>

		<view v-else-if="tab === 1">
			<view class="hall" v-for="(item, index) in list" :key="item.id || index">
				<view class="hall__main" @click="goOrder(item.id)">
					<view class="hall__top">
						<view class="hall__user">
							<image class="hall__avatar" :src="pickField(item, 'img') || '/static/logo.png'" mode="aspectFill"></image>
							<view class="hall__user-meta">
								<text class="hall__name">{{ pickField(item, 'name') || t('PawFam 用户') }}</text>
								<view class="hall__head">
									<text class="hall__badge">{{ serviceName(item.type) }}</text>
									<view class="hall__status">
										<view class="order__dot" v-if="needsAction(item)"></view>
										<text>{{ statusText(item.status) }}</text>
									</view>
								</view>
							</view>
						</view>
						<view class="hall__pay">
							<text class="hall__amount">£{{ moneyOf(item.amount) }}</text>
							<text class="hall__qty" v-if="hallQty(item)">{{ hallQty(item) }}</text>
						</view>
					</view>

					<view class="hall__pets" v-if="petsOf(item).length">
						<view class="hall__pet" v-for="(pet, pi) in petsOf(item).slice(0, 3)" :key="pet.id || pi">
							<image class="hall__pet-img" :src="pet.img || '/static/logo.png'" mode="aspectFill"></image>
							<view class="hall__pet-meta">
								<text class="hall__pet-name">{{ pet.name || t('宠物') }}</text>
								<text class="hall__pet-sub" v-if="petLine(pet)">{{ petLine(pet) }}</text>
							</view>
						</view>
						<text class="hall__pet-more" v-if="petsOf(item).length > 3">+{{ petsOf(item).length - 3 }}</text>
					</view>

					<view class="hall__row" v-if="hallTime(item)">
						<text class="hall__label">{{ t('服务时间') }}</text>
						<text class="hall__value">{{ hallTime(item) }}</text>
					</view>
					<view class="hall__row" v-if="showOrderContact(item) && pickField(item, 'address')">
						<text class="hall__label">{{ t('地址') }}</text>
						<text class="hall__value">{{ pickField(item, 'address') }}</text>
					</view>
					<view class="hall__row" v-if="showOrderContact(item) && contactOf(item)">
						<text class="hall__label">{{ t('联系方式') }}</text>
						<text class="hall__value">{{ contactOf(item) }}</text>
					</view>
					<text class="hall__note" v-if="pickField(item, 'desc')">{{ pickField(item, 'desc') }}</text>
				</view>
				<view class="hall__actions" v-if="item.status == 7">
					<view class="order__btn order__btn--ghost" @click="decline(item.id)">{{ t('拒绝') }}</view>
					<view class="order__btn" @click="accept(item.id)">{{ t('接受委托') }}</view>
				</view>
				<view class="hall__actions" v-if="item.status == 2">
					<view class="order__btn" @click="completeService(item.id)">{{ t('已完成服务') }}</view>
				</view>
			</view>
			<template v-if="list.length">
				<view
					v-if="!noMore"
					class="list-more"
					:class="{ disabled: loading }"
					@click="loadMore"
				>{{ loading ? t('加载中') : t('加载更多') }}</view>
				<view v-else class="list-end">{{ t('没有更多了') }}</view>
			</template>
			<view class="empty" v-else-if="!loading">{{ t('暂无动态') }}</view>
		</view>

		<view v-else>
			<view class="hall" v-for="(item, index) in hall" :key="item.id || index">
				<view class="hall__main" @click="goOrder(item.id)">
					<view class="hall__top">
						<view class="hall__head">
							<text class="hall__badge">{{ serviceName(item.type) }}</text>
							<text class="hall__status">{{ t('待接单') }}</text>
						</view>
						<view class="hall__pay">
							<text class="hall__amount">£{{ moneyOf(item.amount) }}</text>
							<text class="hall__qty" v-if="hallQty(item)">{{ hallQty(item) }}</text>
						</view>
					</view>

					<view class="hall__pets" v-if="petsOf(item).length">
						<view class="hall__pet" v-for="(pet, pi) in petsOf(item).slice(0, 3)" :key="pet.id || pi">
							<image class="hall__pet-img" :src="pet.img || '/static/logo.png'" mode="aspectFill"></image>
							<view class="hall__pet-meta">
								<text class="hall__pet-name">{{ pet.name || t('宠物') }}</text>
								<text class="hall__pet-sub" v-if="petLine(pet)">{{ petLine(pet) }}</text>
							</view>
						</view>
						<text class="hall__pet-more" v-if="petsOf(item).length > 3">+{{ petsOf(item).length - 3 }}</text>
					</view>

					<view class="hall__row" v-if="hallTime(item)">
						<text class="hall__label">{{ t('服务时间') }}</text>
						<text class="hall__value">{{ hallTime(item) }}</text>
					</view>
					<view class="hall__row" v-if="pickField(item, 'address')">
						<text class="hall__label">{{ t('地址') }}</text>
						<text class="hall__value">{{ pickField(item, 'address') }}</text>
					</view>
					<text class="hall__note" v-if="pickField(item, 'desc')">{{ pickField(item, 'desc') }}</text>
				</view>
				<view class="hall__actions">
					<view class="order__btn" @click="grab(item.id)">{{ t('抢单') }}</view>
				</view>
			</view>
			<template v-if="hall.length">
				<view
					v-if="!hallNoMore"
					class="list-more"
					:class="{ disabled: hallLoading }"
					@click="loadHall(false)"
				>{{ hallLoading ? t('加载中') : t('加载更多') }}</view>
				<view v-else class="list-end">{{ t('没有更多了') }}</view>
			</template>
			<view class="empty" v-if="!hallLoading && !hall.length">{{ t('暂无动态') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'
	import {
		sitterInfo,
		sitterOrderList,
		cancelSitterOrder,
		sitterAffirmOrder,
		completeSitterService,
		sitterHallList,
		grabSitterOrder
	} from '@/services/utils/request.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				tab: 0,
				detail: {},
				list: [],
				page: 1,
				pageSize: 20,
				loading: false,
				noMore: false,
				hasPending: false,
				hasHall: false,
				hall: [],
				hallPage: 1,
				hallLoading: false,
				hallNoMore: false
			}
		},
		computed: {
			avatar() {
				const d = this.detail || {}
				const imgs = d.imgs ? String(d.imgs).split(',').filter(Boolean) : []
				return imgs[0] || d.img || '/static/logo.png'
			},
			contactText() {
				return String((this.detail && this.detail.tag) || '').trim()
			},
			scoreText() {
				const n = Number(this.detail && this.detail.score)
				return Number.isFinite(n) && n > 0 ? n.toFixed(1) : ''
			},
			auditStatus() {
				const d = this.detail || {}
				const raw = d.auditStatus != null ? d.auditStatus : d.audit_status
				if (raw === '' || raw == null) return -1
				const n = Number(raw)
				return Number.isFinite(n) ? n : -1
			},
			auditLabel() {
				const map = {
					0: '正在审核',
					1: '审核成功',
					2: '审核失败',
					3: '已下架'
				}
				return map[this.auditStatus] ? this.t(map[this.auditStatus]) : ''
			},
			auditTone() {
				const status = this.auditStatus
				if (status === 1) return 'success'
				if (status === 0) return 'pending'
				if (status === 2 || status === 3) return 'fail'
				return ''
			},
			auditReason() {
				if (this.auditStatus !== 2 && this.auditStatus !== 3) return ''
				const d = this.detail || {}
				return String(d.auditDesc || d.audit_desc || '').trim()
			},
			services() {
				const rows = [
					{ key: 'walking', on: this.flag('walkStatus', 'walk_status'), price: this.field('walkPrice', 'walk_price'), name: this.t('遛狗'), unit: this.t('每次') },
					{ key: 'grooming', on: this.flag('washStatus', 'wash_status'), price: this.field('washPrice', 'wash_price'), name: this.t('美容'), unit: this.t('每次') },
					{ key: 'boarding', on: this.flag('boardStatus', 'board_status'), price: this.field('boardPrice', 'board_price'), name: this.t('寄宿'), unit: this.t('每小时') }
				]
				return rows.filter((row) => row.on && this.money(row.price)).map((row) => ({
					...row,
					amount: this.money(row.price)
				}))
			}
		},
		onShow() {
			this.loadDetail()
			if (this.tab === 2) this.loadHall(true)
			else if (this.tab === 1) this.loadOrders(true)
			this.loadPendingDot()
			this.loadHallDot()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			field(camel, snake) {
				const data = this.detail || {}
				if (data[camel] != null && data[camel] !== '') return data[camel]
				return data[snake] != null ? data[snake] : ''
			},
			flag(camel, snake) {
				return String(this.field(camel, snake)) === '1'
			},
			money(value) {
				const amount = Number(value)
				if (!Number.isFinite(amount) || amount <= 0) return ''
				return amount % 1 === 0 ? String(amount) : amount.toFixed(2)
			},
			loadDetail() {
				sitterInfo().then((res) => {
					this.detail = (res && res.data) || {}
				}).catch(() => {})
			},
			loadPendingDot() {
				const countOf = (status) => sitterOrderList({ page: 1, size: 1, status }).then((res) => {
					return res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
				}).catch(() => 0)
				return Promise.all([countOf(2), countOf(7)]).then(([paid, incoming]) => {
					this.hasPending = paid + incoming > 0
				})
			},
			loadHallDot() {
				return sitterHallList({ page: 1, size: 1 }).then((res) => {
					const count = res && res.code === 200 && res.data ? Number(res.data.count) || 0 : 0
					this.hasHall = count > 0
				}).catch(() => {
					this.hasHall = false
				})
			},
			loadOrders(reset) {
				if (reset) {
					this.page = 1
					this.noMore = false
				} else if (this.loading || this.noMore) {
					return Promise.resolve()
				}
				if (this.loading && reset) {
					this._orderReq = (this._orderReq || 0) + 1
				}
				const page = this.page
				const req = (this._orderReq = (this._orderReq || 0) + 1)
				this.loading = true
				return sitterOrderList({
					page,
					size: this.pageSize,
					status: ''
				}).then((res) => {
					if (req !== this._orderReq) return
					const rows = (res && res.data && res.data.list) || []
					const count = res && res.data ? Number(res.data.count) || 0 : 0
					this.list = page === 1 ? rows : this.list.concat(rows)
					if (!rows.length || this.list.length >= count) {
						this.noMore = true
					} else {
						this.page = page + 1
					}
				}).catch(() => {}).finally(() => {
					if (req === this._orderReq) this.loading = false
				})
			},
			setTab(index) {
				this.tab = index
				if (index === 1) this.loadOrders(true)
				if (index === 2) this.loadHall(true)
			},
			loadMore() {
				if (this.tab === 2) this.loadHall(false)
				else this.loadOrders(false)
			},
			serviceName(type) {
				if (Number(type) === 1) return this.t('寄宿')
				if (Number(type) === 3) return this.t('美容')
				return this.t('遛狗')
			},
			pickField(item, camel, snake) {
				if (!item) return ''
				const primary = item[camel]
				if (primary != null && primary !== '') return primary
				const fallback = item[snake || camel]
				return fallback != null && fallback !== '' ? fallback : ''
			},
			moneyOf(value) {
				const num = Number(value)
				return Number.isFinite(num) ? num.toFixed(2) : '0.00'
			},
			trimClock(value) {
				return String(value || '').trim().replace(/(\d{2}:\d{2}):\d{2}$/, '$1')
			},
			petsOf(item) {
				let pets = this.pickField(item, 'petInfos', 'pet_infos')
				if (typeof pets === 'string') {
					try {
						pets = JSON.parse(pets)
					} catch (e) {
						pets = []
					}
				}
				if (!Array.isArray(pets)) return []
				return pets.map((pet) => (pet && pet.info) || pet).filter(Boolean)
			},
			petLine(pet) {
				if (!pet) return ''
				const bits = []
				const variety = pet.varietyEn || pet.variety_en || pet.variety
				if (variety) bits.push(variety)
				const sex = Number(pet.sex)
				if (sex === 1) bits.push(this.t('公'))
				if (sex === 2) bits.push(this.t('母'))
				if (pet.weight) bits.push(String(pet.weight) + 'kg')
				return bits.join(' · ')
			},
			hallQty(item) {
				const type = Number(item && item.type)
				const num = this.pickField(item, 'basicNum', 'basic_num')
				if (num === '' || num == null) return ''
				if (type === 1) return this.t('已选') + ' ' + num + ' ' + this.t('小时')
				if (type === 2) return this.t('已选上门') + ' ' + num + ' ' + this.t('次')
				return ''
			},
			needsAction(item) {
				const status = Number(item && item.status)
				return status === 2 || status === 6 || status === 7
			},
			showOrderContact(item) {
				return Number(item && item.status) !== 7
			},
			contactOf(item) {
				return String(this.pickField(item, 'phone') || '').trim()
			},
			hallTime(item) {
				const type = Number(item && item.type)
				const dates = String(this.pickField(item, 'serviceDate', 'service_date') || '')
					.split(',')
					.map((part) => part.trim())
					.filter(Boolean)
				const start = this.trimClock(this.pickField(item, 'startsTime', 'starts_time'))
				const end = this.trimClock(this.pickField(item, 'endTime', 'end_time'))
				if (type === 1) {
					const from = this.trimClock(this.pickField(item, 'serviceStart', 'service_start'))
						|| [dates[0], start].filter(Boolean).join(' ')
					return [from, end].filter(Boolean).join(' — ')
				}
				if (type === 3) {
					if (end.length > 10) return end
					return [dates[0], start].filter(Boolean).join(' ')
				}
				const slotMap = {
					'00:00-24': this.t('全天均可'),
					'06:00-12': '06:00–12:00',
					'12:00-18': '12:00–18:00',
					'18:00-24': '18:00–24:00'
				}
				const slot = slotMap[start] || start
				if (!dates.length) return slot
				const shown = dates.slice(0, 2).map((day) => (day.length >= 10 ? day.slice(5) : day)).join('、')
				const extra = dates.length > 2 ? ' +' + (dates.length - 2) : ''
				return [shown + extra, slot].filter(Boolean).join(' · ')
			},
			loadHall(reset) {
				if (reset) {
					this.hallPage = 1
					this.hallNoMore = false
				} else if (this.hallLoading || this.hallNoMore) {
					return
				}
				const page = this.hallPage
				this.hallLoading = true
				sitterHallList({ page, size: 20 }).then((res) => {
					if (!res || res.code !== 200) {
						if (page === 1) {
							this.hall = []
							this.hasHall = false
						}
						uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('网络异常') })
						return
					}
					const rows = (res.data && res.data.list) || []
					const count = res.data ? Number(res.data.count) || 0 : 0
					this.hall = page === 1 ? rows : this.hall.concat(rows)
					if (page === 1) this.hasHall = count > 0
					if (!rows.length || this.hall.length >= count) this.hallNoMore = true
					else this.hallPage = page + 1
				}).catch(() => {
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				}).finally(() => {
					this.hallLoading = false
				})
			},
			grab(id) {
				grabSitterOrder({ id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('抢单成功') })
					this.loadHall(true)
					this.loadPendingDot()
					this.loadHallDot()
				})
			},
			statusText(status) {
				const map = {
					1: '待支付',
					2: '已接单',
					3: '已取消',
					4: '已完成',
					5: '已评价',
					6: '待确认',
					7: '待接单',
					8: '已拒绝'
				}
				const key = map[status]
				return key ? this.t(key) : ''
			},
			goEdit() {
				uni.navigateTo({ url: '/pages/doctor/addfoster?type=edit' })
			},
			goOrder(id) {
				if (!id) return
				uni.navigateTo({
					url: '/pages/mine/fuOrderDetail?id=' + id + '&type=nanny'
				})
			},
			accept(id) {
				sitterAffirmOrder({ id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已完成') })
					this.loadOrders(true)
					this.loadPendingDot()
				})
			},
			decline(id) {
				cancelSitterOrder({ id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已取消') })
					this.loadOrders(true)
					this.loadPendingDot()
				})
			},
			completeService(id) {
				if (!id) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？完成后将通知客户确认，满7天未确认将自动放款'),
					confirmText: this.t('确定'),
					cancelText: this.t('取消'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						completeSitterService({ id }).then((res) => {
							uni.hideLoading()
							if (!res || res.code !== 200) {
								const msg = (res && res.msg) || '操作失败'
								return uni.showToast({ icon: 'none', title: this.t(msg) })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.loadOrders(true)
							this.loadPendingDot()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		min-height: 100vh;
		background: $paw-bg;
		padding: 0 $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.tabs {
		display: flex;
		margin-bottom: 24rpx;
		padding: 8rpx;
		background: $paw-white;
		border-radius: $paw-radius-pill;
		box-shadow: $paw-shadow-card;

		&__item {
			flex: 1;
			height: 72rpx;
			border-radius: $paw-radius-pill;
			font-size: $paw-font-md;
			color: $paw-text-secondary;
			display: flex;
			align-items: center;
			justify-content: center;

			&.active {
				background: $paw-brand;
				color: #fff;
				font-weight: $paw-weight-bold;
			}
		}

		&__dot {
			width: 12rpx;
			height: 12rpx;
			margin-left: 8rpx;
			border-radius: 50%;
			background: $paw-danger;
			flex-shrink: 0;
		}
	}

	.card {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 24rpx;
	}

	.card {
		&__head {
			display: flex;
			align-items: flex-start;
			gap: 20rpx;
		}

		&__avatar {
			width: 128rpx;
			height: 128rpx;
			border-radius: 28rpx;
			background: $paw-brand-tint;
			flex-shrink: 0;
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__name-row {
			display: flex;
			align-items: flex-start;
			justify-content: space-between;
			gap: 12rpx;
		}

		&__title {
			flex: 1;
			min-width: 0;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-text;
			line-height: 1.35;
		}

		&__status {
			flex-shrink: 0;
			padding: 4rpx 14rpx;
			border-radius: 999rpx;
			font-size: 20rpx;
			font-weight: $paw-weight-bold;
			line-height: 1.4;

			&.pending {
				background: #E8F7FF;
				color: $paw-brand-dark;
			}

			&.success {
				background: #E9F8EF;
				color: #1FA971;
			}

			&.fail {
				background: #FFF1F0;
				color: #E85D4C;
			}
		}

		&__score {
			display: block;
			margin-top: 8rpx;
			color: #f5a623;
			font-size: $paw-font-sm;
			font-weight: $paw-weight-bold;
		}

		&__addr {
			display: block;
			margin-top: 8rpx;
			overflow: hidden;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
			white-space: nowrap;
			text-overflow: ellipsis;
		}

		&__services {
			margin-top: 24rpx;
			padding-top: 8rpx;
			border-top: 1rpx solid rgba(30, 179, 255, 0.08);
		}

		&__service {
			display: flex;
			align-items: baseline;
			padding: 16rpx 0;

			& + & {
				border-top: 1rpx solid rgba(30, 179, 255, 0.06);
			}
		}

		&__service-name {
			flex: 1;
			font-size: $paw-font-md;
			font-weight: $paw-weight-medium;
			color: $paw-text;
		}

		&__service-amount {
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-brand-dark;
		}

		&__service-unit {
			margin-left: 4rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
		}

		&__about {
			display: -webkit-box;
			margin-top: 20rpx;
			overflow: hidden;
			font-size: $paw-font-sm;
			line-height: 1.55;
			color: $paw-text-secondary;
			white-space: pre-wrap;
			word-break: break-word;
			-webkit-line-clamp: 3;
			-webkit-box-orient: vertical;
		}

		&__contact,
		&__reason {
			display: block;
			margin-top: 16rpx;
			font-size: $paw-font-sm;
			color: $paw-text-secondary;
			word-break: break-word;
		}

		&__reason {
			color: #E85D4C;
		}

		&__edit {
			margin-top: 28rpx;
			height: 72rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-weight: $paw-weight-bold;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

	.order {
		&__dot {
			width: 12rpx;
			height: 12rpx;
			margin-right: 8rpx;
			border-radius: 50%;
			background: $paw-danger;
			flex-shrink: 0;
		}

		&__btn {
			min-width: 180rpx;
			height: 64rpx;
			padding: 0 24rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand;
			color: #fff;
			font-size: $paw-font-sm;
			display: flex;
			align-items: center;
			justify-content: center;

			&--ghost {
				background: transparent;
				color: $paw-text;
				border: 2rpx solid $paw-border-brand-strong;
			}

			&--done {
				background: $paw-brand-tint;
				color: $paw-text-muted;
			}
		}
	}

	.hall {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 24rpx;

		&__top {
			display: flex;
			align-items: flex-start;
			justify-content: space-between;
			gap: 16rpx;
		}

		&__user {
			display: flex;
			align-items: center;
			gap: 16rpx;
			min-width: 0;
			flex: 1;
		}

		&__avatar {
			width: 88rpx;
			height: 88rpx;
			border-radius: 50%;
			background: $paw-brand-tint;
			flex-shrink: 0;
		}

		&__user-meta {
			min-width: 0;
			flex: 1;
		}

		&__name {
			display: block;
			font-size: $paw-font-lg;
			font-weight: $paw-weight-bold;
			color: $paw-text;
			line-height: 1.3;
		}

		&__head {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 10rpx;
			min-width: 0;
		}

		&__user-meta &__head {
			margin-top: 8rpx;
		}

		&__badge {
			padding: 4rpx 14rpx;
			border-radius: 999rpx;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-size: 22rpx;
			font-weight: $paw-weight-bold;
			line-height: 1.4;
		}

		&__status {
			display: flex;
			align-items: center;
			font-size: $paw-font-sm;
			color: $paw-brand-dark;
			font-weight: $paw-weight-medium;
		}

		&__pay {
			flex-shrink: 0;
			text-align: right;
		}

		&__amount {
			display: block;
			font-size: $paw-font-xl;
			font-weight: $paw-weight-bold;
			color: $paw-brand-dark;
			line-height: 1.2;
		}

		&__qty {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-secondary;
		}

		&__pets {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 16rpx;
			margin-top: 22rpx;
		}

		&__pet {
			display: flex;
			align-items: center;
			gap: 12rpx;
			min-width: 0;
			max-width: 100%;
		}

		&__pet-img {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			background: $paw-brand-tint;
			flex-shrink: 0;
		}

		&__pet-meta {
			min-width: 0;
		}

		&__pet-name {
			display: block;
			font-size: $paw-font-md;
			font-weight: $paw-weight-bold;
			color: $paw-text;
		}

		&__pet-sub {
			display: block;
			margin-top: 2rpx;
			font-size: 22rpx;
			color: $paw-text-secondary;
		}

		&__pet-more {
			font-size: $paw-font-sm;
			color: $paw-text-muted;
			font-weight: $paw-weight-bold;
		}

		&__row {
			display: flex;
			align-items: flex-start;
			gap: 16rpx;
			margin-top: 16rpx;
		}

		&__label {
			flex-shrink: 0;
			width: 120rpx;
			font-size: $paw-font-sm;
			color: $paw-text-muted;
			line-height: 1.5;
		}

		&__value {
			flex: 1;
			min-width: 0;
			font-size: $paw-font-sm;
			color: $paw-text;
			line-height: 1.5;
			word-break: break-word;
		}

		&__note {
			display: -webkit-box;
			margin-top: 16rpx;
			overflow: hidden;
			font-size: $paw-font-sm;
			line-height: 1.55;
			color: $paw-text-secondary;
			white-space: pre-wrap;
			word-break: break-word;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
		}

		&__actions {
			display: flex;
			justify-content: flex-end;
			gap: 16rpx;
			margin-top: 24rpx;
		}
	}

	.list-more {
		margin-top: 8rpx;
		height: 72rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		color: $paw-brand;
		border-radius: 999rpx;
		background: rgba(30, 179, 255, 0.08);

		&.disabled {
			opacity: 0.6;
		}
	}

	.list-end {
		margin-top: 8rpx;
		padding: 16rpx 0 4rpx;
		text-align: center;
		font-size: 24rpx;
		color: $paw-text-muted;
	}

	.empty {
		padding: 80rpx 0;
		text-align: center;
		color: $paw-text-muted;
		font-size: $paw-font-md;
	}
</style>

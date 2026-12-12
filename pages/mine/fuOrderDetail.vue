<template>
	<view class="detail">
		<GlassNavbar ref="navbar" :title="t('委托详情')" />

		<view class="card">
			<view class="hero">
				<text class="hero__type">{{ serviceName }}</text>
				<text class="hero__status">{{ statusText }}</text>
			</view>
			<view class="identity">
				<image v-if="hasSitter" class="identity__avatar" :src="sitterAvatar" mode="aspectFill"></image>
				<view v-else class="identity__avatar identity__avatar--open">
					<uni-icons type="staff" size="22" color="#1eb3ff"></uni-icons>
				</view>
				<view class="identity__meta">
					<text class="identity__label" v-if="hasSitter">{{ t('宠托师') }}</text>
					<text class="identity__name">{{ sitterName }}</text>
				</view>
				<view class="identity__price">
					<text class="identity__price-label">{{ t('合计') }}</text>
					<text class="identity__price-num">£{{ money(field('amount')) }}</text>
				</view>
			</view>
			<view class="row" v-if="field('orderId', 'order_id')" @click="copyText(field('orderId', 'order_id'))">
				<text class="row__label">{{ t('订单号') }}</text>
				<text class="row__value">{{ field('orderId', 'order_id') }}</text>
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ scheduleTitle }}</text>
			<view v-if="serviceKind === 'walking'">
				<view class="visit" v-for="item in walkVisits" :key="item.day">
					<view class="visit__day">
						<text class="visit__week">{{ item.week }}</text>
						<text class="visit__date">{{ item.md }}</text>
					</view>
					<text class="visit__slot">{{ item.slot }}</text>
				</view>
				<view class="schedule__sum" v-if="walkVisits.length">{{ t('已选上门') }} {{ walkVisits.length }} {{ t('次') }}</view>
			</view>
			<view v-else-if="serviceKind === 'boarding'">
				<view class="range">
					<view class="range__cell">
						<text class="range__label">{{ t('开始时间') }}</text>
						<text class="range__value">{{ boardStart || '-' }}</text>
					</view>
					<text class="range__gap">—</text>
					<view class="range__cell">
						<text class="range__label">{{ t('结束时间') }}</text>
						<text class="range__value">{{ boardEnd || '-' }}</text>
					</view>
				</view>
				<view class="schedule__sum" v-if="boardHours">{{ t('已选') }} {{ boardHours }} {{ t('小时') }}</view>
			</view>
			<view v-else class="groom">
				<text class="groom__value">{{ groomAt || '-' }}</text>
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('费用') }}</text>
			<view class="row">
				<text class="row__label">{{ t('基础费用') }}</text>
				<text class="row__value">£{{ money(field('basicPrice', 'basic_price')) }}<text v-if="qtyText"> × {{ qtyText }}</text></text>
			</view>
			<view class="addon" v-for="(item, index) in fulist" :key="item.id || index">
				<view class="addon__main">
					<text class="addon__name">{{ item.name }}</text>
					<text class="addon__sub">£{{ money(item.price) }} × {{ item.num }}</text>
				</view>
				<text class="addon__sum">£{{ money(item.totalAmount || item.total_amount || item.price) }}</text>
			</view>
		</view>

		<view class="card">
			<text class="card__tit">{{ t('宠物') }}</text>
			<view class="pet" v-for="(item, index) in petlist" :key="item.id || index">
				<image class="pet__img" :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
				<text class="pet__name">{{ item.name || t('宠物') }}</text>
			</view>
			<view class="empty" v-if="!petlist.length">{{ t('暂无宠物信息') }}</view>
		</view>

		<view class="card" v-if="phoneText || field('address') || field('desc')">
			<text class="card__tit">{{ t('联系方式') }}</text>
			<view class="row" v-if="phoneText" @click="copyText(phoneText)">
				<text class="row__label">{{ t('手机号') }}</text>
				<text class="row__value">{{ phoneText }}</text>
			</view>
			<view class="block" v-if="field('address')">
				<text class="block__label">{{ t('地址') }}</text>
				<text class="card__txt">{{ field('address') }}</text>
			</view>
			<view class="block" v-if="field('desc')">
				<text class="block__label">{{ t('备注信息') }}</text>
				<text class="card__txt">{{ field('desc') }}</text>
			</view>
		</view>

		<view class="card" v-if="hasTimeline">
			<text class="card__tit">{{ t('订单信息') }}</text>
			<view class="row" v-if="field('createTime', 'create_time')">
				<text class="row__label">{{ t('下单时间') }}</text>
				<text class="row__value">{{ field('createTime', 'create_time') }}</text>
			</view>
			<view class="row" v-if="field('payTime', 'pay_time')">
				<text class="row__label">{{ t('支付时间') }}</text>
				<text class="row__value">{{ field('payTime', 'pay_time') }}</text>
			</view>
			<view class="row" v-if="field('finishTime', 'finish_time')">
				<text class="row__label">{{ t('完成时间') }}</text>
				<text class="row__value">{{ field('finishTime', 'finish_time') }}</text>
			</view>
			<view class="row" v-if="field('commentTime', 'comment_time')">
				<text class="row__label">{{ t('评价时间') }}</text>
				<text class="row__value">{{ field('commentTime', 'comment_time') }}</text>
			</view>
		</view>

		<view class="footer" v-if="hasFooterAction">
			<view class="footer__btn ghost" v-if="role === 'user' && canRefund" @click="refundOrder">{{ t('结束并退款') }}</view>
			<view class="footer__btn" v-if="role === 'user' && detail.status == 8" @click="publishOrder">{{ t('发布到公开') }}</view>
			<view class="footer__btn ghost" v-if="role === 'nanny' && detail.status == 7" @click="declineOrder">{{ t('拒绝') }}</view>
			<view class="footer__btn" v-if="role === 'nanny' && detail.status == 7" @click="acceptOrder">{{ t('接受委托') }}</view>
			<view class="footer__btn" v-if="role === 'nanny' && detail.status == 2" @click="completeService">{{ t('已完成服务') }}</view>
			<view class="footer__btn" v-if="role === 'user' && detail.status == 6" @click="confirmDone">{{ t('确认完成') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { sitterAffirmOrder, sitterOrderInfo, completeSitterService, endSitterOrder, cancelSitterOrder, releaseSitterOrder } from '@/services/utils/request.js'
	import i18n from '@/locale/mixin.js'

	const WEEK_KEYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
	const SLOT_LABEL = {
		'00:00-24': '全天均可',
		'06:00-12': '06:00–12:00',
		'12:00-18': '12:00–18:00',
		'18:00-24': '18:00–24:00'
	}

	function trimSeconds(value) {
		return String(value || '').trim().replace(/(\d{2}:\d{2}):\d{2}$/, '$1')
	}

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				id: '',
				role: 'user',
				detail: {},
				petlist: [],
				fulist: [],
				dateInfo: []
			}
		},
		computed: {
			serviceKind() {
				const type = String(this.detail.type)
				if (type === '1') return 'boarding'
				if (type === '3') return 'grooming'
				return 'walking'
			},
			serviceName() {
				if (this.serviceKind === 'boarding') return this.t('寄宿')
				if (this.serviceKind === 'grooming') return this.t('美容')
				return this.t('遛狗')
			},
			scheduleTitle() {
				if (this.serviceKind === 'boarding') return this.t('时间范围')
				return this.t('服务时间')
			},
			walkVisits() {
				const common = String(this.field('startsTime', 'starts_time') || '')
				const end = String(this.field('endTime', 'end_time') || '')
				const byMd = {}
				if (end) {
					end.split(',').forEach((part) => {
						const text = part.trim()
						const space = text.indexOf(' ')
						if (space > 0) byMd[text.slice(0, space)] = text.slice(space + 1)
					})
				}
				return this.dateInfo.map((day) => {
					const md = day.length >= 10 ? day.slice(5) : day
					return {
						day,
						md,
						week: this.weekLabel(day),
						slot: this.slotLabel(byMd[md] || byMd[day] || common)
					}
				})
			},
			boardStart() {
				return trimSeconds(this.field('serviceStart', 'service_start') || `${this.dateInfo[0] || ''} ${this.field('startsTime', 'starts_time')}`.trim())
			},
			boardEnd() {
				return trimSeconds(this.field('endTime', 'end_time'))
			},
			boardHours() {
				const num = this.field('basicNum', 'basic_num')
				return num === '' || num == null ? '' : num
			},
			groomAt() {
				const end = trimSeconds(this.field('endTime', 'end_time'))
				if (end.length > 10) return end
				return [this.dateInfo[0], this.field('startsTime', 'starts_time')].filter(Boolean).join(' ')
			},
			hasFooterAction() {
				const status = Number(this.detail.status)
				if (this.role === 'nanny') return status === 7 || status === 2
				if (this.role !== 'user') return false
				return status === 8 || status === 6 || this.canRefund
			},
			hasSitter() {
				return Number(this.field('sitterId', 'sitter_id')) > 0
			},
			sitterName() {
				if (!this.hasSitter) return this.t('公开接单')
				return this.field('sitterTitle', 'sitter_title') || this.t('宠托师')
			},
			sitterAvatar() {
				const imgs = this.field('sitterImgs', 'sitter_imgs')
				const first = String(imgs).split(',').map((part) => part.trim()).filter(Boolean)[0]
				return first || '/static/logo.png'
			},
			qtyText() {
				const num = this.field('basicNum', 'basic_num')
				if (num === '' || num == null) return ''
				if (this.serviceKind === 'boarding') return `${num} ${this.t('小时')}`
				if (this.serviceKind === 'walking') return `${num} ${this.t('次')}`
				return ''
			},
			phoneText() {
				const phone = this.field('phone')
				if (!phone) return ''
				const prefix = this.field('prefix')
				return prefix ? `+${prefix} ${phone}` : String(phone)
			},
			hasTimeline() {
				return !!(
					this.field('createTime', 'create_time')
					|| this.field('payTime', 'pay_time')
					|| this.field('finishTime', 'finish_time')
					|| this.field('commentTime', 'comment_time')
				)
			},
			statusText() {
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
				const key = map[this.detail.status]
				return key ? this.t(key) : ''
			},
			canRefund() {
				const status = Number(this.detail.status)
				if (status === 7 || status === 8) return true
				if (status !== 2) return false
				const raw = this.detail.serviceStart || this.detail.service_start
				if (!raw) return true
				const stamp = new Date(String(raw).replace(/-/g, '/')).getTime()
				return !stamp || stamp > Date.now()
			}
		},
		onLoad(option) {
			this.id = option.id || ''
			this.role = option.type || 'user'
			this.getDetail()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getDetail() {
				uni.showLoading({ title: this.t('加载中') })
				sitterOrderInfo({ id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200 || !res.data) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
					}
					const data = res.data
					this.detail = data
					const rawDate = data.serviceDate || data.service_date || data.date || ''
					this.dateInfo = String(rawDate).split(',').map((item) => item.trim()).filter(Boolean)
					this.petlist = this.parseList(data.petInfos || data.pet_infos || data.pets)
					this.fulist = this.parseList(data.serviceInfos || data.service_infos || data.service || data.services)
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			field(camel, snake) {
				const data = this.detail || {}
				const key = snake || camel
				const primary = data[camel]
				if (primary != null && primary !== '') return primary
				const fallback = data[key]
				return fallback != null ? fallback : ''
			},
			money(value) {
				if (value == null || value === '') return '0.00'
				const num = Number(value)
				return Number.isFinite(num) ? num.toFixed(2) : String(value)
			},
			parseList(value) {
				let list = value
				if (typeof list === 'string') {
					try { list = JSON.parse(list) } catch (e) { list = [] }
				}
				if (!Array.isArray(list)) return []
				return list.map((item) => (item && item.info) || item).filter(Boolean)
			},
			weekLabel(day) {
				const date = new Date(String(day).replace(/-/g, '/'))
				if (Number.isNaN(date.getTime())) return ''
				return this.t(WEEK_KEYS[date.getDay()] || WEEK_KEYS[0])
			},
			slotLabel(code) {
				const key = SLOT_LABEL[code]
				return key ? this.t(key) : (code || '-')
			},
			copyText(text) {
				if (!text) return
				uni.setClipboardData({
					data: String(text),
					success: () => uni.showToast({ icon: 'none', title: this.t('已复制') })
				})
			},
			acceptOrder() {
				uni.showLoading({ title: this.t('处理中') })
				sitterAffirmOrder({ id: this.id }).then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已接受') })
					this.getDetail()
				}).catch(() => {
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('网络异常') })
				})
			},
			declineOrder() {
				cancelSitterOrder({ id: this.id }).then((res) => {
					if (!res || res.code !== 200) {
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('操作失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('已取消') })
					this.getDetail()
				})
			},
			refundOrder() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('结束后将全额退款'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						cancelSitterOrder({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('取消失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已取消') })
							this.getDetail()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			publishOrder() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('发布后其他宠托师可以接单，不会再次扣款'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						releaseSitterOrder({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已发布') })
							this.getDetail()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			completeService() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？完成后将通知客户确认，满7天未确认将自动放款'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						completeSitterService({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.getDetail()
						}).catch(() => {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: this.t('网络异常') })
						})
					}
				})
			},
			confirmDone() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确认服务已完成？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中') })
						endSitterOrder({ id: this.id }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ icon: 'none', title: res.msg || this.t('操作失败') })
							}
							uni.showToast({ icon: 'success', title: this.t('已完成') })
							this.getDetail()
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
	.detail {
		min-height: 100vh;
		background: $paw-bg;
		padding: 8rpx $page-padding-x 200rpx;
		box-sizing: border-box;
	}

	.card {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;
		margin-bottom: 20rpx;

		&__tit {
			display: block;
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
			margin-bottom: 12rpx;
		}

		&__txt {
			display: block;
			font-size: 26rpx;
			line-height: 1.6;
			color: $paw-text-secondary;
			white-space: pre-wrap;
		}
	}

	.hero {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;

		&__type {
			padding: 8rpx 18rpx;
			border-radius: $paw-radius-pill;
			background: $paw-gradient-brand;
			color: #fff;
			font-size: $paw-font-sm;
			font-weight: $paw-weight-semibold;
		}

		&__status {
			font-size: $paw-font-sm;
			font-weight: $paw-weight-semibold;
			color: $paw-text-muted;
		}
	}

	.identity {
		display: flex;
		align-items: center;
		gap: 16rpx;
		margin-top: 20rpx;
		padding: 16rpx;
		border-radius: $paw-radius-lg;
		background: $paw-bg;

		&__avatar {
			width: 88rpx;
			height: 88rpx;
			border-radius: $paw-radius-md;
			flex-shrink: 0;
			background: $paw-white;
			border: 2rpx solid $paw-border-brand;

			&--open {
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__label {
			display: block;
			font-size: $paw-font-sm;
			color: $paw-text-muted;
		}

		&__name {
			display: block;
			margin-top: 4rpx;
			font-size: $paw-font-xl;
			font-weight: $paw-weight-bold;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__price {
			flex-shrink: 0;
			text-align: right;
		}

		&__price-label {
			display: block;
			font-size: $paw-font-xs;
			color: $paw-text-muted;
		}

		&__price-num {
			display: block;
			margin-top: 4rpx;
			font-size: $paw-font-2xl;
			font-weight: $paw-weight-bold;
			color: $paw-brand-dark;
		}
	}

	.visit {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		padding: 16rpx 0;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&__day {
			display: flex;
			align-items: baseline;
			gap: 12rpx;
		}

		&__week {
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-text;
		}

		&__date {
			font-size: 24rpx;
			color: $paw-text-muted;
		}

		&__slot {
			padding: 8rpx 16rpx;
			border-radius: $paw-radius-pill;
			background: $paw-brand-tint;
			color: $paw-brand-dark;
			font-size: 24rpx;
			font-weight: 600;
		}
	}

	.range {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 8rpx 0 4rpx;

		&__cell {
			flex: 1;
			min-width: 0;
			padding: 16rpx;
			border-radius: $paw-radius-md;
			background: $paw-bg;
		}

		&__label {
			display: block;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__value {
			display: block;
			margin-top: 6rpx;
			font-size: 26rpx;
			font-weight: 700;
			color: $paw-text;
			word-break: break-all;
		}

		&__gap {
			flex-shrink: 0;
			color: $paw-text-muted;
		}
	}

	.groom {
		padding: 12rpx 0 4rpx;

		&__value {
			display: block;
			font-size: 34rpx;
			font-weight: 700;
			color: $paw-text;
		}
	}

	.schedule__sum {
		margin-top: 16rpx;
		font-size: 24rpx;
		color: $paw-text-secondary;
	}

	.addon {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16rpx;
		padding: 16rpx 0;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&:last-child {
			border-bottom: none;
		}

		&__main {
			flex: 1;
			min-width: 0;
		}

		&__name {
			display: block;
			font-size: 28rpx;
			color: $paw-text;
		}

		&__sub {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
		}

		&__sum {
			font-size: 28rpx;
			font-weight: 700;
			color: $paw-brand-dark;
		}
	}

	.block {
		padding-top: 16rpx;

		&__label {
			display: block;
			margin-bottom: 8rpx;
			font-size: 26rpx;
			color: $paw-text-secondary;
		}
	}


	.row {
		display: flex;
		align-items: center;
		min-height: 72rpx;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);

		&:last-child {
			border-bottom: none;
		}

		&__label {
			flex-shrink: 0;
			max-width: 46%;
			font-size: 26rpx;
			color: $paw-text-secondary;
		}

		&__value {
			flex: 1;
			min-width: 0;
			font-size: 28rpx;
			color: $paw-text;
			text-align: right;
			word-break: break-all;
		}
	}

	.pet {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 12rpx 0;

		& + & {
			border-top: 1rpx solid rgba(0, 0, 0, 0.05);
		}

		&__img {
			width: 72rpx;
			height: 72rpx;
			border-radius: 50%;
			flex-shrink: 0;
			background: $paw-brand-tint;
		}

		&__name {
			flex: 1;
			min-width: 0;
			font-size: 30rpx;
			font-weight: 700;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	.empty {
		padding: 24rpx 0;
		text-align: center;
		color: #b0b0b0;
		font-size: 26rpx;
	}

	.footer {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 16rpx $page-padding-x calc(16rpx + env(safe-area-inset-bottom));
		background: rgba(255, 255, 255, 0.96);
		box-shadow: 0 -8rpx 24rpx rgba(26, 43, 58, 0.06);
		z-index: 20;

		&__btn {
			flex: 1;
			min-width: 0;
			height: 80rpx;
			line-height: 80rpx;
			padding: 0 20rpx;
			text-align: center;
			border-radius: $paw-radius-pill;
			background: $paw-gradient-brand;
			color: #fff;
			font-size: 28rpx;
			font-weight: 600;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;

			&.ghost {
				background: #fff;
				color: $paw-text;
				border: 1rpx solid rgba(0, 0, 0, 0.12);
			}
		}
	}

</style>

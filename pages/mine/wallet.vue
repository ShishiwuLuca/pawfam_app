<template>
	<view class="wallet">
		<GlassNavbar ref="navbar" :title="t('我的钱包')" />

		<view class="card">
			<view class="card__main">
				<view class="card__left">
					<text class="card__label">{{ t('余额') }}</text>
					<text class="card__money">£{{ displayMoney }}</text>
					<view class="card__rules" v-if="showFeePanel">
						<text class="card__rule" v-if="withdrawRate > 0">{{ t('手续费率') }} {{ feePercentText }}</text>
						<text class="card__rule" v-if="withdrawMin > 0">{{ t('最低提现额度') }} £{{ withdrawMinText }}</text>
					</view>
				</view>
				<view class="card__actions">
					<view class="card__btn" v-if="!hasPayoutAccount" @click="openRegister">{{ t('注册') }}</view>
					<template v-else>
						<view
							class="card__btn"
							:class="{ 'card__btn--disabled': !canWithdraw }"
							@click="onWithdrawClick"
						>{{ t('提现') }}</view>
						<view class="card__btn card__btn--ghost" @click="onSwitchAccount">{{ t('更换账户') }}</view>
					</template>
				</view>
			</view>
			<image class="card__icon" src="/static/image/wallet.png" mode="widthFix"></image>
		</view>

		<view class="acct" v-if="hasPayoutAccount">
			<view class="acct__head">
				<text class="acct__tit">{{ t('收款账户') }}</text>
				<text
					class="acct__status"
					:class="'is-' + (payoutProfile.status || 'incomplete')"
					@click="onPayoutStatusClick"
				>{{ payoutStatusText }}</text>
			</view>
			<view class="acct__body">
				<text class="acct__name" v-if="payoutLineName">{{ payoutLineName }}</text>
				<view class="acct__row" v-if="payoutLineBank">
					<text class="acct__k">{{ t('银行账户') }}</text>
					<text class="acct__v">{{ payoutLineBank }}</text>
				</view>
				<view class="acct__row" v-if="payoutLineEmail">
					<text class="acct__k">{{ t('邮箱') }}</text>
					<text class="acct__v">{{ payoutLineEmail }}</text>
				</view>
				<view
					class="acct__empty"
					v-if="!payoutLineName && !payoutLineBank && !payoutLineEmail"
				>{{ t('账户信息加载中') }}…</view>
			</view>
		</view>

		<view class="list">
			<view class="list__title">{{ t('资金记录') }}</view>

			<template v-if="list.length">
				<view class="item" v-for="(item, index) in list" :key="item.id || index">
					<view class="item__meta">
						<text class="item__name">{{ recordTitle(item) }}</text>
						<text class="item__time">{{ item.createTime || item.create_time || '' }}</text>
						<text class="item__fee" v-if="isWithdraw(item) && item.fee && Number(item.fee) > 0">
							{{ t('提现手续费') }} £{{ item.fee }}
							<template v-if="item.transferMoney || item.transfer_money">
								 · {{ t('预计到账') }} £{{ item.transferMoney || item.transfer_money }}
							</template>
						</text>
						<text class="item__fee" v-else-if="item.balance != null && item.balance !== ''">
							{{ t('余额') }} £{{ item.balance }}
						</text>
					</view>
					<text
						class="item__amount"
						:class="{ 'item__amount--in': Number(item.direction) === 2 }"
					>{{ listAmountText(item) }}</text>
				</view>
				<view
					v-if="!noMore"
					class="list__more"
					:class="{ disabled: listLoading }"
					@click="loadMore"
				>{{ listLoading ? t('加载中') : t('加载更多') }}</view>
				<view v-else class="list__end">{{ t('没有更多了') }}</view>
			</template>
			<view class="empty empty--inlist" v-else>{{ t('暂无资金记录') }}</view>
		</view>

		<uni-popup ref="tixianpop" type="bottom" :safe-area="true">
			<view class="pop">
				<text class="pop__tit">{{ type === 1 ? t('注册提现账号') : t('提现') }}</text>
				<view class="pop__row" v-if="type === 1">
					<text class="pop__label">{{ t('邮箱') }}</text>
					<input class="pop__input" type="text" :placeholder="t('请输入邮箱')" v-model="formdata.email" />
				</view>
				<template v-else>
					<view class="pop__row">
						<text class="pop__label">{{ t('金额（£）') }}</text>
						<input class="pop__input" type="digit" :placeholder="t('请输入提现金额')" v-model="formdata.amount" />
					</view>
					<view class="pop__fee" v-if="showFeePanel">
						<view class="pop__fee-row" v-if="withdrawMin > 0">
							<text class="pop__fee-k">{{ t('最低提现额度') }}</text>
							<text class="pop__fee-v">£{{ withdrawMinText }}</text>
						</view>
						<view class="pop__fee-row" v-if="withdrawRate > 0">
							<text class="pop__fee-k">{{ t('手续费率') }}</text>
							<text class="pop__fee-v">{{ feePercentText }}</text>
						</view>
						<template v-if="withdrawRate > 0">
							<view class="pop__fee-row">
								<text class="pop__fee-k">{{ t('提现手续费') }}</text>
								<text class="pop__fee-v">£{{ feePreviewText }}</text>
							</view>
							<view class="pop__fee-row pop__fee-row--strong">
								<text class="pop__fee-k">{{ t('预计到账') }}</text>
								<text class="pop__fee-v">£{{ arrivePreviewText }}</text>
							</view>
						</template>
					</view>
				</template>
				<view class="pop__btns">
					<view class="pop__btn pop__btn--ghost" @click="closePop">{{ t('取消') }}</view>
					<view class="pop__btn" :class="{ disabled: submitting }" @click="onConfirm">{{ t('确定') }}</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'
	import {
		userInfo,
		resAccount,
		stripeInfo,
		stripePayoutProfile,
		unbindStripe,
		withdraw,
		fundRecords
	} from '@/services/utils/request.js'
	import { setCachedUser } from '@/stores/session.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				money: '0.00',
				list: [],
				page: 1,
				pageSize: 15,
				listLoading: false,
				noMore: false,
				account: {
					email: '',
					stripeAccount: '',
					isWithdraw: 0
				},
				payoutProfile: {
					email: '',
					legalName: '',
					bankName: '',
					last4: '',
					sortCodeMasked: '',
					accountMask: '',
					payoutsEnabled: false,
					detailsSubmitted: false,
					status: ''
				},
				formdata: {
					email: '',
					amount: ''
				},
				type: 1,
				submitting: false,
				withdrawRate: 0,
				withdrawMin: 0
			}
		},
		computed: {
			displayMoney() {
				const n = Number(this.money)
				if (Number.isNaN(n)) return this.money || '0.00'
				return n.toFixed(2)
			},
			hasPayoutAccount() {
				return !!(this.account.stripeAccount || this.account.stripe_account)
			},
			canWithdraw() {
				return (this.payoutProfile && this.payoutProfile.status) === 'ready'
			},
			canResumePayout() {
				const s = (this.payoutProfile && this.payoutProfile.status) || ''
				return s === 'action_required' || s === 'incomplete'
			},
			showFeePanel() {
				return this.withdrawMin > 0 || this.withdrawRate > 0
			},
			withdrawMinText() {
				return Number(this.withdrawMin || 0).toFixed(2)
			},
			feePreview() {
				const amount = Number(this.formdata.amount)
				if (!amount || amount <= 0 || Number.isNaN(amount)) return 0
				const rate = Number(this.withdrawRate) || 0
				return Math.round(amount * rate * 100) / 100
			},
			arrivePreview() {
				const amount = Number(this.formdata.amount)
				if (!amount || amount <= 0 || Number.isNaN(amount)) return 0
				const arrive = amount - this.feePreview
				return arrive > 0 ? Math.round(arrive * 100) / 100 : 0
			},
			feePercentText() {
				const rate = Number(this.withdrawRate) || 0
				const pct = Math.round(rate * 10000) / 100
				return pct % 1 === 0 ? pct + '%' : pct.toFixed(2) + '%'
			},
			feePreviewText() {
				return this.feePreview.toFixed(2)
			},
			arrivePreviewText() {
				return this.arrivePreview.toFixed(2)
			},
			payoutLineName() {
				return (this.payoutProfile && this.payoutProfile.legalName) || ''
			},
			payoutLineBank() {
				const p = this.payoutProfile || {}
				const parts = []
				if (p.bankName) parts.push(p.bankName)
				if (p.accountMask) parts.push(p.accountMask)
				else if (p.last4) parts.push('···· ' + p.last4)
				if (p.sortCodeMasked) parts.push(p.sortCodeMasked)
				return parts.join(' · ')
			},
			payoutLineEmail() {
				const email = (this.payoutProfile && this.payoutProfile.email) || this.account.email || ''
				// 已有姓名时仍展示邮箱；仅邮箱时也展示
				return email
			},
			payoutStatusText() {
				const s = (this.payoutProfile && this.payoutProfile.status) || ''
				if (s === 'ready') return this.t('可提现')
				if (s === 'pending') return this.t('审核中')
				if (s === 'action_required') return this.t('需补充资料')
				if (s === 'unknown') return this.t('状态未知')
				return this.t('未完成开户')
			}
		},
		onShow() {
			this.loadPage()
		},
		onPullDownRefresh() {
			this.loadPage().finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			loadPage() {
				// http.js 每次请求 complete 都会 hideLoading，并行请求需配对 show
				uni.showLoading({ title: this.t('加载中') })
				uni.showLoading({ title: this.t('加载中') })
				return Promise.all([this.getUserInfo(), this.getList()]).then(() => {
					if (this.hasPayoutAccount) {
						uni.showLoading({ title: this.t('加载中') })
						return this.loadPayoutProfile()
					}
					this.payoutProfile = {
						email: '',
						legalName: '',
						bankName: '',
						last4: '',
						sortCodeMasked: '',
						accountMask: '',
						payoutsEnabled: false,
						detailsSubmitted: false,
						status: ''
					}
				})
			},
			loadPayoutProfile() {
				return stripePayoutProfile()
					.then((res) => {
						if (res.code !== 200 || !res.data) return
						this.payoutProfile = Object.assign({}, this.payoutProfile, res.data)
					})
					.catch(() => {})
			},
			openExternal(url) {
				if (!url) {
					uni.showToast({ icon: 'none', title: this.t('链接无效') })
					return
				}
				// #ifdef H5
				window.location.href = url
				// #endif
				// #ifdef APP-PLUS
				uni.navigateTo({
					url: '/pages/mine/webview?url=' + encodeURIComponent(JSON.stringify(url))
				})
				// #endif
				// #ifdef MP
				uni.setClipboardData({
					data: url,
					success: () => {
						uni.showToast({ icon: 'none', title: this.t('链接已复制，请在浏览器打开') })
					}
				})
				// #endif
			},
			recordType(item) {
				return (item && (item.type || item.Type)) || ''
			},
			isWithdraw(item) {
				return this.recordType(item) === 'withdraw'
			},
			recordTitle(item) {
				const type = this.recordType(item)
				if (type === 'withdraw') return this.t('提现')
				if (type === 'recognition') return this.t('AI识别')
				if (type === 'consultation') return this.t('AI问诊')
				if (type === 'refund') return this.t('费用退回')
				if (type === 'sitter') return this.t('服务收入')
				if (type === 'shop') return this.t('商城收入')
				if (type === 'task') return this.t('任务收入')
				if (type === 'task_done') return this.t('确认收货')
				if (type === 'recharge') return this.t('充值')
				if (type === 'admin') return this.t('平台调整')
				return this.t('余额变动')
			},
			listAmountText(item) {
				const amount = item.amount != null ? item.amount : (item.money != null ? item.money : '0.00')
				return Number(item.direction) === 2 ? '+£' + amount : '-£' + amount
			},
			getList() {
				this.page = 1
				this.noMore = false
				return fundRecords({
					page: 1,
					size: this.pageSize
				}).then((res) => {
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return
					}
					const rows = Array.isArray(res.data) ? res.data : []
					this.list = rows
					if (rows.length < this.pageSize) this.noMore = true
				}).catch(() => {})
			},
			loadMore() {
				if (this.listLoading || this.noMore) return
				this.listLoading = true
				const next = this.page + 1
				fundRecords({
					page: next,
					size: this.pageSize
				}).then((res) => {
					this.listLoading = false
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return
					}
					const rows = Array.isArray(res.data) ? res.data : []
					if (!rows.length) {
						this.noMore = true
						return
					}
					this.page = next
					this.list = this.list.concat(rows)
					if (rows.length < this.pageSize) this.noMore = true
				}).catch(() => {
					this.listLoading = false
				})
			},
			getUserInfo() {
				return userInfo().then((res) => {
					if (res.code !== 200) {
						uni.showToast({ icon: 'none', title: res.msg || this.t('加载失败') })
						return
					}
					const data = res.data || {}
					this.money = data.money != null ? data.money : '0.00'
					this.account = data
					const rate = Number(data.withdraw_rate != null ? data.withdraw_rate : data.withdrawRate)
					this.withdrawRate = Number.isFinite(rate) && rate >= 0 ? rate : 0
					const min = Number(data.withdraw_min != null ? data.withdraw_min : data.withdrawMin)
					this.withdrawMin = Number.isFinite(min) && min >= 0 ? min : 0
					setCachedUser(data)
				}).catch(() => {})
			},
			openRegister() {
				// #ifdef APP-PLUS
				const email = (this.account && this.account.email) || ''
				const q = email ? `?email=${encodeURIComponent(email)}` : ''
				uni.navigateTo({ url: '/pages/mine/stripeOnboard' + q })
				// #endif
				// #ifndef APP-PLUS
				this.openPop(1, { email: (this.account && this.account.email) || '' })
				// #endif
			},
			onWithdrawClick() {
				if (!this.canWithdraw) {
					if (this.canResumePayout) {
						this.openCompletePayout()
						return
					}
					uni.showToast({ icon: 'none', title: this.payoutStatusText || this.t('未完成开户') })
					return
				}
				this.openPop(2)
			},
			onPayoutStatusClick() {
				if (!this.canResumePayout) return
				this.openCompletePayout()
			},
			openCompletePayout() {
				// #ifdef APP-PLUS
				uni.navigateTo({ url: '/pages/mine/stripeOnboard?resume=1' })
				// #endif
				// #ifndef APP-PLUS
				this.getStripeInfo()
				// #endif
			},
			openPop(type, preset) {
				this.type = type
				this.formdata.email = (preset && preset.email) || ''
				this.formdata.amount = ''
				this.$refs.tixianpop && this.$refs.tixianpop.open()
			},
			onSwitchAccount() {
				if (this.submitting) return
				uni.showModal({
					title: this.t('更换收款账户'),
					content: this.t('解绑后需重新绑定新的收款账户，原账户中未到账的资金不会自动转移。确定继续？'),
					confirmText: this.t('确定'),
					cancelText: this.t('取消'),
					success: (res) => {
						if (res.confirm) this.doUnbind()
					}
				})
			},
			doUnbind() {
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				unbindStripe().then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('解绑失败') })
					}
					const lastEmail = this.account.email || ''
					this.account = Object.assign({}, this.account, { stripeAccount: '', stripe_account: '' })
					this.getUserInfo()
					// #ifdef APP-PLUS
					const q = lastEmail ? `?email=${encodeURIComponent(lastEmail)}` : ''
					uni.navigateTo({ url: '/pages/mine/stripeOnboard' + q })
					// #endif
					// #ifndef APP-PLUS
					this.openPop(1, { email: lastEmail })
					// #endif
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			},
			closePop() {
				this.$refs.tixianpop && this.$refs.tixianpop.close()
			},
			onConfirm() {
				if (this.submitting) return
				if (this.type === 1) this.doResAccount()
				else this.doWithdraw()
			},
			getStripeInfo() {
				uni.showLoading({ title: this.t('加载中'), mask: true })
				stripeInfo().then((res) => {
					uni.hideLoading()
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('获取失败') })
					}
					this.openExternal(res.data && res.data.url)
				}).catch(() => {
					uni.hideLoading()
				})
			},
			doResAccount() {
				const email = (this.formdata.email || '').trim()
				if (!email) {
					return uni.showToast({ icon: 'none', title: this.t('请输入邮箱') })
				}
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
					return uni.showToast({ icon: 'none', title: this.t('邮箱格式不正确') })
				}
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				resAccount({ email }).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('注册失败') })
					}
					this.closePop()
					this.openExternal(res.data && res.data.url)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			},
			doWithdraw() {
				const amount = String(this.formdata.amount || '').trim()
				if (!amount) {
					return uni.showToast({ icon: 'none', title: this.t('请输入提现金额') })
				}
				if (Number(amount) <= 0) {
					return uni.showToast({ icon: 'none', title: this.t('金额需大于 0') })
				}
				if (this.withdrawMin > 0 && Number(amount) < this.withdrawMin) {
					return uni.showToast({
						icon: 'none',
						title: this.t('最低提现额度') + ' £' + this.withdrawMinText
					})
				}
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				withdraw({ money: amount }).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code === 200) {
						this.closePop()
						this.getUserInfo()
						this.getList()
						uni.showModal({
							title: this.t('提示'),
							content: this.t('提现成功，预计3-7天到账'),
							showCancel: false,
							confirmText: this.t('确定')
						})
						return
					}
					const msg = res.msg || this.t('提现失败')
					if (msg.indexOf('Your destination account needs to') !== -1) {
						this.closePop()
						this.openCompletePayout()
					} else if (
						msg.indexOf('Insufficient funds') !== -1 ||
						msg.indexOf('Insufficient platform balance') !== -1 ||
						msg.indexOf('平台余额不足') !== -1
					) {
						uni.showToast({ icon: 'none', title: this.t('平台余额不足，请稍后再试') })
					} else {
						uni.showToast({ icon: 'none', title: msg })
					}
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.wallet {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.card {
		min-height: 200rpx;
		background: $paw-gradient-brand;
		box-shadow: $paw-shadow-card;
		border-radius: $paw-radius-xl;
		position: relative;
		overflow: hidden;
		margin-bottom: 24rpx;
		padding: 40rpx 30rpx 40rpx 40rpx;
		box-sizing: border-box;

		&__main {
			position: relative;
			z-index: 1;
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 20rpx;
		}

		&__left {
			flex: 1;
			min-width: 0;
		}

		&__label {
			display: block;
			color: rgba(255, 255, 255, 0.92);
			font-size: 26rpx;
			font-weight: 500;
			letter-spacing: 0.5rpx;
		}

		&__money {
			display: block;
			margin-top: 8rpx;
			color: #fff;
			font-size: 56rpx;
			font-weight: 700;
			line-height: 1.2;
			letter-spacing: -1rpx;
		}

		&__rules {
			display: flex;
			flex-direction: column;
			gap: 6rpx;
			margin-top: 16rpx;
		}

		&__rule {
			display: block;
			font-size: 22rpx;
			line-height: 1.35;
			color: rgba(255, 255, 255, 0.88);
		}

		&__actions {
			flex-shrink: 0;
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 12rpx;
			max-width: 46%;
		}

		&__btn {
			min-width: 140rpx;
			max-width: 100%;
			height: auto;
			min-height: 64rpx;
			padding: 14rpx 22rpx;
			line-height: 1.25;
			text-align: center;
			border-radius: $paw-radius-pill;
			background: #fff;
			color: $paw-brand-dark;
			font-size: 26rpx;
			font-weight: 600;
			box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.08);
			box-sizing: border-box;
			white-space: normal;
			word-break: break-word;

			&--ghost {
				background: transparent;
				color: #fff;
				border: 2rpx solid rgba(255, 255, 255, 0.85);
				box-shadow: none;
			}

			&--disabled {
				opacity: 0.45;
				box-shadow: none;
			}
		}

		&__icon {
			position: absolute;
			top: -10rpx;
			right: -20rpx;
			width: 300rpx;
			opacity: 0.22;
			pointer-events: none;
		}
	}

	.acct {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx 28rpx 24rpx;
		margin-bottom: 24rpx;
		box-sizing: border-box;

		&__head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16rpx;
			margin-bottom: 20rpx;
		}

		&__tit {
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__status {
			display: inline-flex;
			align-items: center;
			padding: 4rpx 16rpx;
			border-radius: 999rpx;
			font-size: 20rpx;
			font-weight: 600;
			line-height: 28rpx;
			color: #fff;
			background: $paw-text-muted;

			&.is-ready {
				background: #2ecc71;
			}

			&.is-pending {
				background: #ff9f43;
			}

			&.is-action_required {
				background: #ff6b6b;
			}

			&.is-incomplete,
			&.is-unknown {
				background: $paw-text-muted;
			}
		}

		&__body {
			padding: 4rpx 0 8rpx;
		}

		&__name {
			display: block;
			font-size: 32rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.35;
			margin-bottom: 12rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__row {
			display: flex;
			align-items: baseline;
			gap: 20rpx;
			padding: 10rpx 0;
			min-width: 0;
			border-top: 1rpx solid rgba(0, 0, 0, 0.06);
		}

		&__k {
			flex-shrink: 0;
			width: 140rpx;
			font-size: 24rpx;
			color: $paw-text-muted;
			line-height: 1.4;
		}

		&__v {
			flex: 1;
			min-width: 0;
			font-size: 26rpx;
			color: $paw-text;
			line-height: 1.4;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__empty {
			padding: 12rpx 0;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}

	.list {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 24rpx 24rpx 32rpx;

		&__title {
			padding: 4rpx 4rpx 20rpx;
			font-size: 30rpx;
			font-weight: 600;
			color: $paw-text;
			line-height: 1.2;
		}

		&__more {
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

		&__end {
			margin-top: 8rpx;
			padding: 16rpx 0 4rpx;
			text-align: center;
			font-size: 24rpx;
			color: $paw-text-muted;
		}
	}

	.item {
		display: flex;
		align-items: center;
		padding: 24rpx 12rpx;
		border-bottom: 1rpx solid rgba(30, 179, 255, 0.08);

		&:last-child {
			border-bottom: none;
		}

		&__meta {
			flex: 1;
			min-width: 0;
		}

		&__name {
			display: block;
			font-size: 28rpx;
			font-weight: 500;
			color: $paw-text;
			line-height: 40rpx;
		}

		&__time {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
			line-height: 32rpx;
		}

		&__fee {
			display: block;
			margin-top: 4rpx;
			font-size: 22rpx;
			color: $paw-text-muted;
			line-height: 32rpx;
		}

		&__amount {
			font-size: 28rpx;
			font-weight: 600;
			color: #b04e4e;

			&--in {
				color: #2ecc71;
			}
		}
	}

	.empty {
		margin-top: 80rpx;
		text-align: center;
		font-size: 28rpx;
		color: $paw-text-muted;

		&--inlist {
			margin-top: 48rpx;
			margin-bottom: 24rpx;
		}
	}

	.pop {
		background: #fff;
		border-radius: 30rpx 30rpx 0 0;
		padding: 0 0 calc(40rpx + env(safe-area-inset-bottom));

		&__tit {
			display: block;
			padding: 40rpx 0;
			text-align: center;
			font-size: 32rpx;
			font-weight: 600;
			color: $paw-text;
		}

		&__row {
			display: flex;
			align-items: center;
			padding: 0 40rpx 32rpx;
		}

		&__label {
			width: 180rpx;
			font-size: 28rpx;
			color: $paw-text;
			flex-shrink: 0;
		}

		&__input {
			flex: 1;
			height: 80rpx;
			background: #f7f7f7;
			border-radius: 20rpx;
			padding: 0 24rpx;
			font-size: 28rpx;
			color: $paw-text;
		}

		&__fee {
			margin: 0 40rpx 8rpx;
			padding: 20rpx 24rpx;
			background: #f7fafc;
			border-radius: 20rpx;
		}

		&__fee-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 8rpx 0;
			font-size: 26rpx;
			color: $paw-text-muted;

			&--strong {
				margin-top: 8rpx;
				padding-top: 16rpx;
				border-top: 1rpx solid rgba(0, 0, 0, 0.06);
				font-size: 28rpx;
				font-weight: 600;
				color: $paw-text;
			}
		}

		&__fee-k {
			flex-shrink: 0;
		}

		&__fee-v {
			font-variant-numeric: tabular-nums;
		}

		&__btns {
			display: flex;
			justify-content: space-between;
			padding: 24rpx 40rpx 0;
			gap: 24rpx;
		}

		&__btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			border-radius: $paw-radius-pill;
			@include paw-btn-primary;
			font-size: 30rpx;

			&--ghost {
				background: #fff;
				color: $paw-text;
				border: 2rpx solid rgba(0, 0, 0, 0.12);
				box-shadow: none;
			}

			&.disabled {
				opacity: 0.6;
			}
		}
	}
</style>

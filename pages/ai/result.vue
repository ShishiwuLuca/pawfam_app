<template>
	<view class="diagnosis">
		<GlassNavbar ref="navbar" :title="t(currentTypeName)" />

		<view class="result-content">
			<view class="circleCon">
				<view class="image-circle" :class="{ scanning: !result_loading && !showPayChooser && !payChecking }">
					<image
						:src="previewUrl"
						mode="aspectFill"
					></image>
					<view v-if="!result_loading && !showPayChooser && !payChecking" class="scan-line"></view>
				</view>
				<view class="border">
					<image
						class="border01"
						:class="{ 'stop-animation': getReportSut || showPayChooser || payChecking }"
						src="/static/Ai/bored_01.png"
						mode="aspectFit"
					></image>
					<image
						class="border02"
						:class="{ 'stop-animation': getReportSut || showPayChooser || payChecking }"
						src="/static/Ai/bored_02.png"
						mode="aspectFit"
					></image>
				</view>
			</view>

			<view class="status-text">
				{{ statusText }}
			</view>

			<view class="result-info">
				<view class="result-box">
					<view class="result-title">{{ t(currentTypeName) }}</view>
					<AiPayChooser
						v-if="showPayChooser"
						:fee="payFee"
						:balance="payBalance"
						:credit="creditRecognition"
						:guest-mode="guestMode"
						:hint="payHint"
						:stripe-paying="stripePaying"
						@balance="onPayBalance"
						@stripe="onPayStripe"
						@buyPack="goPacks"
					/>
					<template v-else-if="payChecking">
						<view class="confidence">{{ t('正在确认支付结果') }}</view>
					</template>
					<template v-else>
						<view class="confidence" v-if="!resultSut">{{ t('正在分析中...') }}</view>
						<view v-else class="confidence">{{ displayedText }}</view>
					</template>
				</view>
			</view>

			<view class="button-group">
				<template v-if="!showPayChooser && !payChecking">
					<view v-if="getReportCode == 500 || getReportCode == 'timeout'" class="code500">
						<text>{{ getReportCode == 'timeout' ? (timeoutRefundHint || t('报告等待超时，费用已按原支付方式退回')) : refundFailHint }}</text>
					</view>

					<view
						v-if="getReportCode != 500"
						class="report-btn"
						:class="{ disabled: !getReportSut }"
						@click="goToReport"
					>
						<text>{{ getReportSut ? t('查看报告') : t('获取报告') }}</text>
					</view>
				</template>

				<view class="home-btn" @click="goHome">
					<text>{{ t('返回') }}</text>
				</view>
			</view>
			<view v-if="!showPayChooser && !payChecking" class="ts_text">{{ t('报告生成可能需要一点时间，请耐心等待') }}</view>
		</view>
	</view>
</template>

<script>
	import { recognition, getReport, abandonFee } from '@/services/utils/Ai.js'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AiPayChooser from '@/components/AiPayChooser/AiPayChooser.vue'
	import i18n from '@/locale/mixin.js'
	import { fetchUser, invalidateUser, getCachedUser, setCachedUser } from '@/stores/session.js'
	import { payAiFeeWithStripe, takeAiFeePending, clearAiFeePending, getWalletBalance, getAiFeeRecognition, readAiCredit, readAiPrepaid, consumeCachedCredit, aiFeeRefundHint } from '@/utils/aiFeePay.js'
	import { AI_PAY_RETURN_EVENT } from '@/utils/pay.js'
	import { handleAiPayReturn } from '@/utils/aiPayConfirm.js'
	import { isGuestSession } from '@/utils/guest.js'

	const TYPE_MAP = {
		1: '品种识别',
		2: '情绪识别',
		3: '口腔识别',
		4: '排泄物识别',
		5: '呕吐物识别',
		6: '皮肤识别',
		7: '耳道识别',
		8: '眼睛识别',
		21: '异宠品种识别'
	}

	export default {
		components: { GlassNavbar, AiPayChooser },
		mixins: [i18n],
		data() {
			return {
				imageUrl: '',
				result_loading: false,
				resultSut: false,
				getReportSut: false,
				recognitionResult: '',
				displayedText: '',
				typingTimer: null,
				sessionId: null,
				type: 1,
				getReportCode: null,
				reportTimer: null,
				reportPolls: 0,
				showPayChooser: false,
				guestMode: isGuestSession(),
				payFee: 0,
				payBalance: 0,
				payHint: '',
				stripePaying: false,
				balancePaying: false,
				fromStripePaid: false,
				payChecking: false,
				payFailed: false,
				creditRecognition: 0,
				refundFailHint: '',
				timeoutRefundHint: ''
			}
		},
		computed: {
			currentTypeName() {
				return TYPE_MAP[this.type] || '品种识别'
			},
			statusText() {
				if (this.payChecking) return this.t('正在确认支付结果')
				if (this.payFailed) return this.t('支付失败')
				if (this.showPayChooser) return this.t('请选择支付方式')
				return this.result_loading ? this.t('分析完成') : this.t('上传成功，正在识别...')
			},
			previewUrl() {
				if (!this.imageUrl) return ''
				if (this.imageUrl.indexOf('?') > -1) return this.imageUrl
				return this.imageUrl + '?x-oss-process=image/resize,m_lfit,w_400,h_400/quality,q_65'
			}
		},
		onLoad(options) {
			const cached = uni.getStorageSync('diagnosis_imageUrl')
			if (cached) {
				this.imageUrl = cached
				uni.removeStorageSync('diagnosis_imageUrl')
			} else if (options.imageUrl) {
				try {
					this.imageUrl = decodeURIComponent(options.imageUrl)
				} catch (e) {
					this.imageUrl = options.imageUrl
				}
			}
			if (options.type) {
				this.type = parseInt(options.type, 10) || 1
			}
			if (options.paid === '1' || options.paid === 1) {
				this.fromStripePaid = true
			}
			this.refundFailHint = aiFeeRefundHint('')
			this._onAiPayReturn = () => this.onAiPayFinished()
			uni.$on(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
			this.prepareRecognition()
		},
		onShow() {
			this.guestMode = isGuestSession()
			this.onAiPayFinished()
			// 从次数包返回：刷新次数，有次数则自动继续
			if (this.showPayChooser && !this.guestMode) {
				fetchUser({ force: true }).then((u) => {
					const credit = readAiCredit('recognition', u)
					this.creditRecognition = credit
					if (credit > 0 && this.aiFeeRecognition() > 0) {
						this._creditPending = true
						this.showPayChooser = false
						this.payHint = ''
						this.startRecognition()
					}
				}).catch(() => {})
			}
		},
		onUnload() {
			if (this._onAiPayReturn) uni.$off(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
			if (this.typingTimer) clearInterval(this.typingTimer)
			if (this.reportTimer) clearInterval(this.reportTimer)
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			aiFeeRecognition() {
				return getAiFeeRecognition()
			},
			openPayChooser(opts = {}) {
				this.payChecking = false
				this.payFailed = false
				const fee = Number(opts.fee != null ? opts.fee : this.aiFeeRecognition()) || 0
				const balance =
					opts.balance != null && opts.balance !== ''
						? Number(opts.balance)
						: getWalletBalance()
				this.payFee = fee
				this.payBalance = Number.isFinite(balance) ? balance : 0
				this.payHint = opts.hint || ''
				this.showPayChooser = true
				this.result_loading = false
				this.resultSut = false
			},
			onPayBalance() {
				if (this.guestMode) return
				if (!this.showPayChooser || this.balancePaying || this.stripePaying || this.payChecking) return
				if (this.payBalance + 1e-9 < this.payFee) {
					this.payHint = this.t('余额不足，请使用 Stripe 支付')
					return
				}
				this.balancePaying = true
				this.payFailed = false
				this.showPayChooser = false
				this.payHint = ''
				this._payVia = 'wallet'
				this.startRecognition()
			},
			onAiPayFinished() {
				handleAiPayReturn({
					owner: this,
					biz: 'ai_fee',
					aiType: 'recognition',
					onStart: () => {
						this.payChecking = true
						this.payFailed = false
						this.showPayChooser = false
						this.payHint = ''
						this.stripePaying = false
					},
					onVerified: () => {
						this.payChecking = false
						this.payFailed = false
						this.showPayChooser = false
						this.payHint = ''
						invalidateUser()
						fetchUser({ force: true }).finally(() => this.startRecognition())
					},
					onFailed: (hint) => {
						this.payChecking = false
						this.stripePaying = false
						this.openPayChooser({ hint })
						this.payFailed = true
					}
				})
			},
			onPayStripe() {
				if (!this.showPayChooser || this.stripePaying || this.payChecking) return
				this.payFailed = false
				if (this.imageUrl) {
					uni.setStorageSync('diagnosis_imageUrl', this.imageUrl)
				}
				this.stripePaying = true
				payAiFeeWithStripe('recognition', {
					kind: 'recognition',
					type: this.type,
					imageUrl: this.imageUrl
				}).then((ret) => {
					this.stripePaying = false
					if (ret === 'alreadyPaid') {
						this.showPayChooser = false
						this.payHint = ''
						invalidateUser()
						fetchUser({ force: true }).finally(() => this.startRecognition())
					}
				}).catch(() => {
					this.stripePaying = false
				})
			},
			promptBalanceErr(res) {
				const fee = (res && res.data && res.data.fee) || this.aiFeeRecognition()
				const balance = (res && res.data && res.data.balance) != null ? res.data.balance : getWalletBalance()
				const msg = (res && (res.msg || res.message)) || this.t('余额不足')
				this.openPayChooser({
					fee,
					balance,
					hint: `${msg}（${this.t('不可与余额组合')}）`
				})
			},
			prepareRecognition() {
				const pending = takeAiFeePending()
				if (pending && pending.kind === 'recognition') {
					if (pending.imageUrl) this.imageUrl = pending.imageUrl
					if (pending.type) this.type = parseInt(pending.type, 10) || this.type
					this.showPayChooser = false
					invalidateUser()
					fetchUser({ force: true }).finally(() => this.startRecognition())
					return
				}
				// 支付结果页回跳但 pending 丢失时：有图则直接开识别（后端会核销预付或扣余额）
				if (this.fromStripePaid && this.imageUrl) {
					this.showPayChooser = false
					invalidateUser()
					fetchUser({ force: true }).finally(() => this.startRecognition())
					return
				}
				fetchUser({ force: true }).then((u) => {
					const fee = this.aiFeeRecognition()
					const credit = this.guestMode ? 0 : readAiCredit('recognition', u)
					const prepaid = this.guestMode ? false : readAiPrepaid('recognition', u)
					this.creditRecognition = credit
					// 次数或已付 Stripe 预付：直接识别，不弹余额/Stripe 选择
					if (fee <= 0 || credit > 0 || prepaid) {
						this._creditPending = credit > 0 && fee > 0
						this._payVia = ''
						this.startRecognition()
						return
					}
					this.openPayChooser({ fee, balance: getWalletBalance() })
				}).catch(() => {
					const fee = this.aiFeeRecognition()
					if (fee > 0) {
						this.openPayChooser({
							fee,
							balance: getWalletBalance(),
							hint: this.t('用户信息加载失败，请重试')
						})
						return
					}
					this.startRecognition()
				})
			},
			typeText(text, duration = 2000) {
				if (this.typingTimer) clearInterval(this.typingTimer)
				const chars = Array.from(String(text || ''))
				this.displayedText = ''
				if (!chars.length) return
				let index = 0
				const interval = Math.max(16, duration / chars.length)
				this.typingTimer = setInterval(() => {
					if (index < chars.length) {
						this.displayedText += chars[index]
						index++
					} else {
						clearInterval(this.typingTimer)
						this.typingTimer = null
					}
				}, interval)
			},
			goPacks() {
				uni.navigateTo({ url: '/pages/ai/packs?type=recognition' })
			},
			goHome() {
				const pages = getCurrentPages()
				if (pages.length > 1) {
					uni.navigateBack({ delta: 1 })
				} else {
					uni.reLaunch({ url: '/pages/index/index' })
				}
			},
			promptFeeReturned(via) {
				if (!(Number(this.payFee) > 0 || this.aiFeeRecognition() > 0)) return
				const hint = aiFeeRefundHint(via)
				this.refundFailHint = this.t('报告生成失败') + '，' + hint
				uni.showModal({
					title: this.t('提示'),
					content: this.refundFailHint,
					showCancel: false,
					confirmText: this.t('确定')
				})
			},
			goToReport() {
				if (!this.getReportSut || !this.sessionId) return
				uni.navigateTo({
					url: '/pages/ai/recordDetail?id=' + this.sessionId + '&type=' + this.type
				})
			},
			applyRecognitionResult(res) {
				this.resultSut = true
				this.result_loading = true
				if (res && (res.code == 807 || res.code === '807')) {
					this._creditPending = false
					this._payVia = ''
					this.recognitionResult = (res.msg || res.message) || this.t('余额不足')
					this.displayedText = this.recognitionResult
					this.promptBalanceErr(res)
					return
				}
				const data = res && res.data
				const codeOk = res && (res.code == 200 || res.code === '200')
				const hasResult = data && (typeof data.result === 'string' || data.sessionId || data.session_id)
				if (codeOk && data && hasResult) {
					if (this._creditPending) {
						this._creditPending = false
						this.creditRecognition = consumeCachedCredit('recognition')
					}
					this._payVia = ''
					this.sessionId = data.sessionId || data.session_id || null
					const raw = typeof data.result === 'string' ? data.result.replace(/\$/g, '') : ''
					this.recognitionResult = raw.trim() || this.t('识别完成')
					this.displayedText = this.recognitionResult
					this.typeText(this.recognitionResult, 2000)
					if (this.sessionId) this.startGetReport()
					if (data.balance != null && data.balance !== '') {
						setCachedUser({ ...getCachedUser(), money: data.balance })
					}
					invalidateUser()
					return
				}
				this._creditPending = false
				const tip = (res && (res.msg || res.message)) || this.t('识别失败，请重试')
				this.recognitionResult = tip
				this.displayedText = tip
				this.promptFeeReturned()
			},
			startRecognition() {
				if (this._recognizing) return
				this._recognizing = true
				this.payFailed = false
				this.payChecking = false
				if (!this.imageUrl) {
					this._recognizing = false
					this.balancePaying = false
					this.result_loading = true
					this.resultSut = true
					this.recognitionResult = this.t('未获取到图像信息')
					this.displayedText = this.recognitionResult
					return
				}
				let url = this.imageUrl
				if (url.indexOf('x-oss-process=') < 0) {
					url += (url.indexOf('?') > -1 ? '&' : '?') + 'x-oss-process=image/resize,m_lfit,w_800,h_800/quality,q_65'
				}
				const payload = {
					url,
					tp: this.type || 1
				}
				if (this._payVia === 'wallet') {
					payload.pay_via = 'wallet'
				}
				recognition(payload).then((res) => {
					this._recognizing = false
					this.balancePaying = false
					this.applyRecognitionResult(res)
				}).catch(() => {
					this._recognizing = false
					this.balancePaying = false
					this._payVia = ''
					this.resultSut = true
					this.result_loading = true
					this.recognitionResult = this.t('识别失败，请重试')
					this.displayedText = this.recognitionResult
					this.promptFeeReturned()
				})
			},
			stopReportPoll() {
				if (this.reportTimer) {
					clearInterval(this.reportTimer)
					this.reportTimer = null
				}
			},
			startGetReport() {
				if (!this.sessionId) return
				this.stopReportPoll()
				this.reportPolls = 0
				this.getReportOnce()
			},
			getReportOnce() {
				this.reportPolls += 1
				getReport({ session_id: this.sessionId }).then((res) => {
					if (res && res.code == 200) {
						this.getReportCode = res.code
						this.getReportSut = true
						uni.showToast({ title: this.t('报告已成功获取'), icon: 'none' })
						this.stopReportPoll()
					} else if (res && res.code == 500) {
						this.getReportSut = false
						this.getReportCode = res.code
						this.stopReportPoll()
						const via = res.data && res.data.refund_via
						this.promptFeeReturned(via)
					} else if (res && (res.code == 300 || res.code == 400)) {
						this.getReportSut = false
						if (this.reportPolls >= 24) {
							this.getReportCode = 'timeout'
							this.stopReportPoll()
							this.refundOnReportTimeout()
							return
						}
						if (!this.reportTimer) {
							this.reportTimer = setInterval(() => {
								this.getReportOnce()
							}, 5000)
						}
					}
				}).catch(() => {})
			},
			refundOnReportTimeout() {
				if (!this.sessionId || this._timeoutRefunded) return
				this._timeoutRefunded = true
				abandonFee({
					session_id: this.sessionId,
					reason: 'report poll timeout'
				}).then((res) => {
					const via = res && res.data && res.data.refund_via
					this.timeoutRefundHint = this.t('报告等待超时，费用已按原支付方式退回')
					if (via) this.timeoutRefundHint = this.t('报告等待超时，费用已按原支付方式退回') + '（' + aiFeeRefundHint(via) + '）'
				}).catch(() => {
					this.timeoutRefundHint = this.t('报告等待超时，费用已按原支付方式退回')
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.diagnosis {
		min-height: 100vh;
		background: $paw-bg;
		padding-bottom: 48rpx;
		box-sizing: border-box;
	}

	.ts_text {
		font-size: $paw-font-sm;
		color: $paw-text-muted;
		text-align: center;
		padding-top: 28rpx;
	}

	@keyframes scanDown {
		0% { top: -30rpx; }
		50% { top: 420rpx; }
		100% { top: -30rpx; }
	}

	@keyframes rotateCounterClockwise {
		from { transform: rotate(0deg); }
		to { transform: rotate(-360deg); }
	}

	@keyframes rotateClockwise {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}

	.result-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx;
	}

	.circleCon {
		position: relative;

		.border {
			position: absolute;
			width: 100%;
			height: 100%;
			pointer-events: none;
			z-index: 1;
			top: 0;
			left: 0;
			margin-top: -50rpx;
			margin-left: -50rpx;

			image {
				position: absolute;
				top: 0;
				left: 0;
				width: 520rpx;
				height: 520rpx;
			}

			.border01 {
				animation: rotateCounterClockwise 20s linear infinite;

				&.stop-animation {
					animation: none;
				}
			}

			.border02 {
				opacity: 0.5;
				animation: rotateClockwise 30s linear infinite;

				&.stop-animation {
					animation: none;
				}
			}
		}
	}

	.image-circle {
		position: relative;
		z-index: 2;
		width: 400rpx;
		height: 400rpx;
		border-radius: 50%;
		margin-bottom: 40rpx;
		overflow: hidden;
		border: 8rpx solid rgba(255, 255, 255, 0.7);

		&.scanning {
			box-shadow: 0 0 20rpx rgba(30, 179, 255, 0.55), inset 0 0 20rpx rgba(30, 179, 255, 0.25);
		}

		image {
			width: 100%;
			height: 100%;
			border-radius: 50%;
			background-color: rgba(30, 179, 255, 0.15);
		}

		.scan-line {
			position: absolute;
			top: 0;
			left: -50%;
			width: 200%;
			height: 8rpx;
			background: linear-gradient(90deg, transparent, $paw-brand, transparent);
			box-shadow: 0 0 20rpx $paw-brand;
			animation: scanDown 5s ease-in-out infinite;
		}
	}

	.status-text {
		font-size: $paw-font-lg;
		font-weight: 600;
		color: $paw-text-muted;
		margin: 20rpx 0 40rpx;
		text-align: center;
	}

	.result-info {
		width: 100%;
		margin-bottom: 48rpx;

		.result-box {
			background-color: $paw-white;
			border-radius: $paw-radius-md;
			padding: 40rpx;
			box-shadow: $paw-shadow-card;

			.result-title {
				font-size: $paw-font-2xl;
				font-weight: 700;
				color: $paw-text;
				margin-bottom: 20rpx;
				text-align: center;
			}

			.confidence {
				font-size: $paw-font-lg;
				color: $paw-text-secondary;
				text-align: center;
				padding-top: 20rpx;
				border-top: 2rpx solid #f0f0f0;
				line-height: 1.6;
				white-space: pre-wrap;
			}

			.pay-meta {
				display: flex;
				flex-direction: column;
				gap: 12rpx;
				padding-top: 20rpx;
				border-top: 2rpx solid #f0f0f0;
				text-align: center;
				font-size: $paw-font-lg;
				color: $paw-text-secondary;
				line-height: 1.5;
			}

			.pay-actions {
				margin-top: 32rpx;
				display: flex;
				flex-direction: column;
				gap: 20rpx;
			}

			.pay-btn {
				height: $paw-btn-height;
				border-radius: $paw-radius-pill;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: $paw-font-xl;
				font-weight: 600;

				text {
					color: inherit;
				}

				&--balance {
					background: transparent;
					border: 2rpx solid $paw-border-brand-strong;
					color: $paw-text;

					&.disabled {
						opacity: 0.45;
					}
				}

				&--stripe {
					@include paw-btn-primary;
					margin: 0;
					width: 100%;
					border-radius: $paw-radius-pill;
				}
			}

			.pay-buy {
				margin-top: 24rpx;
				text-align: center;
				font-size: 26rpx;
				font-weight: 600;
				color: #1eb3ff;
			}

			.pay-hint {
				display: block;
				margin-top: 20rpx;
				text-align: center;
				font-size: $paw-font-sm;
				color: $paw-danger;
				line-height: 1.4;
			}
		}
	}

	.button-group {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 20rpx;

		.report-btn {
			@include paw-btn-primary;
			width: 100%;
			border-radius: $paw-radius-pill;
			display: flex;
			align-items: center;
			justify-content: center;

			&.disabled {
				background: #aaa;
				box-shadow: none;
				opacity: 0.65;
			}
		}

		.code500 {
			width: 100%;
			text-align: center;
			color: $paw-danger;
		}

		.home-btn {
			margin-top: 12rpx;
			width: 100%;
			height: $paw-btn-height;
			background: transparent;
			border: 2rpx solid $paw-border-brand-strong;
			border-radius: $paw-radius-pill;
			display: flex;
			align-items: center;
			justify-content: center;

			text {
				color: $paw-text;
				font-size: $paw-font-xl;
				font-weight: 600;
			}
		}
	}
</style>

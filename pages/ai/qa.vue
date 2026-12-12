<template>
	<view class="qa">
		<GlassNavbar ref="navbar" :title="t('智能问诊')">
			<template #right>
				<view class="rightSlot" @click="rightClickHandle">
					<image v-if="currentPet.img" class="petImage" :src="currentPet.img"></image>
					<image v-else class="petImage"
						src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/archives_avatar.png"></image>
					<uni-icons type="bars" size="22" color="#1A2B3A"></uni-icons>
				</view>
			</template>
		</GlassNavbar>

		<view class="stepView">
			<view class="stepItem" :class="currentStep == 1 ? 'currentStep' : currentStep > 1 ? 'passStep' : ''">
				<view class="stepNum">1</view>
				<text class="stepText">{{ t('主诉分析') }}</text>
			</view>
			<view class="stepArrow">
				<uni-icons type="right" size="12" color="#C8C8C8"></uni-icons>
			</view>
			<view class="stepItem" :class="currentStep == 2 ? 'currentStep' : currentStep > 2 ? 'passStep' : ''">
				<view class="stepNum">2</view>
				<text class="stepText">{{ t('症状推理') }}</text>
			</view>
			<view class="stepArrow">
				<uni-icons type="right" size="12" color="#C8C8C8"></uni-icons>
			</view>
			<view class="stepItem" :class="currentStep == 3 ? 'currentStep' : currentStep > 3 ? 'passStep' : ''">
				<view class="stepNum">3</view>
				<text class="stepText">{{ t('病例采集') }}</text>
			</view>
			<view class="stepArrow">
				<uni-icons type="right" size="12" color="#C8C8C8"></uni-icons>
			</view>
			<view class="stepItem" :class="currentStep == 4 ? 'currentStep' : currentStep > 4 ? 'passStep' : ''">
				<view class="stepNum">4</view>
				<text class="stepText">{{ t('报告生成') }}</text>
			</view>
		</view>

		<view v-if="!currentPet.id && petlist" class="emptyView"
			:style="'height: calc(100vh - 374rpx - ' + statusHeight + ')'">
			<template v-if="petlist.length == 0">
				<image class="image1"
					src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/archives_icon_01.png"></image>
				<text class="text1">{{ t('你没有建立宠物档案') }}</text>
				<view class="btn" @click="toAddPetPage">
					<text class="txt">{{ t('现在建立') }}</text>
				</view>
				<view class="goToRecordBtn" @click="goToRecord">
					<image src="@/static/Ai/icon_record.png" mode="widthFix"></image>
					<view>{{ t('识别记录') }}</view>
				</view>
			</template>
			<template v-else>
				<image class="image2"
					src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/archives_icon_02.png"></image>
				<text class="text1">{{ t('你没有选择宠物档案进行Ai问诊') }}</text>
				<view class="btn" @click="rightClickHandle">
					<text class="txt">{{ t('立即选择') }}</text>
				</view>
				<text class="text2">{{ t('或者点击右上角按钮') }}</text>
				<view class="goToRecordBtn" @click="goToRecord">
					<image src="@/static/Ai/icon_record.png" mode="widthFix"></image>
					<view>{{ t('识别记录') }}</view>
				</view>
			</template>
		</view>

		<scroll-view v-else class="chatView" :style="'height: calc(100vh - 374rpx - ' + statusHeight + ')'"
			:scroll-y="true" :scroll-into-view="scrollToViewId" :scroll-with-animation="true">
			<template v-if="currentPet.id">
				<view class="stepInitView" v-if="isSession == '0'">
					<view class="title">
						<text class="text">{{ t('Hi,你好') }}</text>
						<view class="goToRecordBtn goToRecordBtn--inline" @click="goToRecord">
							<image src="@/static/Ai/icon_record.png" mode="widthFix"></image>
							<view>{{ t('识别记录') }}</view>
						</view>
					</view>
					<text class="content">{{ t('我是您的AI宠物医生') }}</text>
					<text class="content">{{ t('欢迎来到我们AI宠物诊所，请问我今天有什么可以帮助这位可爱的小家伙~') }}</text>
					<text v-if="creditConsultation > 0" class="content feeTip">{{ t('剩余次数') }} {{ creditConsultation }}</text>
					<text v-else-if="aiFeeConsultation > 0" class="content feeTip">{{ t('本次问诊费用') }}：£{{ aiFeeConsultation.toFixed(2) }}</text>

					<view v-if="payChecking" class="payChooser">
						<text class="payChooser__title">{{ t('正在确认支付结果') }}…</text>
					</view>

					<AiPayChooser
						v-else-if="showPayChooser"
						variant="block"
						:title="guestMode ? t('请先完成支付') : t('请选择支付方式')"
						:fee="payFee"
						:balance="payBalance"
						:credit="creditConsultation"
						:guest-mode="guestMode"
						:hint="payHint"
						:question="pendingQuestion || ''"
						:stripe-paying="stripePaying"
						:show-cancel="true"
						@balance="onPayBalance"
						@stripe="onPayStripe"
						@buyPack="goPacks"
						@cancel="cancelPayChooser"
					/>

					<AiPreQuestions
						v-else-if="!loadingPreQuestion"
						:questions="showPreQuestions"
						@reload="getRandomQuestions()"
						@ask="startSession"
					/>
				</view>

				<template v-if="isSession == '1' || isSession == '2'">
					<view v-for="(session, sessionIndex) in sessionList" :key="sessionIndex">
						<view v-if="session.type == 'question'" class="questionView">
							<view class="contentView">
								<text v-if="session.content" class="content">{{ session.content }}</text>
								<image v-if="session.image" class="image" :src="session.image"
									@click="previewPicture(session.image)"></image>
							</view>
						</view>
						<view v-if="session.type == 'answer'" class="answerView">
							<view class="contentView">
								<view v-if="session.isLoading" class="thinkView">
									<uni-icons type="search" size="14" color="#1EB3FF"></uni-icons>
									<text class="thinkText">{{ t('正在引用医疗数据进行分析...') }}</text>
								</view>
								<text v-if="!session.isLoading" class="content">{{ session.typedContent || '' }}</text>
							</view>
						</view>
						<view v-if="session.type == 'analysis'" class="relateView">
							<view class="relateItem" v-for="(analysis, analysisIndex) in session.data" :key="analysisIndex">
								<view class="titleView">
									<view class="num">{{ analysisIndex + 1 }}</view>
									<text class="title">{{ analysis.content }}</text>
								</view>
								<view class="contentView">
									<text class="content">{{ analysis.options[0].title }}：{{ analysis.options[0].choice }}</text>
									<text class="edit" :class="analysis.options.isUse ? 'disable' : ''"
										@click="setInput(`${analysis.options[0].title}:${analysis.options[0].choice}`); analysis.options.isUse = true">{{ t('编辑回复') }}</text>
								</view>
							</view>
						</view>
						<view v-if="session.type == 'image'" class="uploadView">
							<text class="content">{{ session.typedContent || '' }}</text>
							<template v-if="session.show">
								<view class="line"></view>
								<text class="tip">{{ t('根据要求上传对应图片') }}</text>
								<view class="chooseBtn" @click="openUploadPop">
									<text class="text">{{ t('上传照片') }}</text>
									<view class="icon">
										<uni-icons type="right" size="12" color="#1A2B3A"></uni-icons>
									</view>
								</view>
								<view class="chooseBtn" @click="noImage">
									<text class="text">{{ t('没有照片') }}</text>
									<view class="icon">
										<uni-icons type="right" size="12" color="#1A2B3A"></uni-icons>
									</view>
								</view>
							</template>
						</view>
						<view v-if="session.type == 'history'" class="historyView">
							<text class="content">{{ session.typedContent || '' }}</text>
							<template v-if="session.show">
								<view class="line"></view>
								<view class="chooseBtn" @click="historySelect(1)">
									<text class="text">{{ t('无疾病史') }}</text>
									<view class="icon">
										<uni-icons type="right" size="12" color="#1A2B3A"></uni-icons>
									</view>
								</view>
								<view class="chooseBtn" @click="historySelect(2)">
									<text class="text">{{ t('补充病历') }}</text>
									<view class="icon">
										<uni-icons type="right" size="12" color="#1A2B3A"></uni-icons>
									</view>
								</view>
							</template>
						</view>
						<view v-if="session.type == 'historyOptions'" class="historyOptionView">
							<text class="content">{{ t('爱宠的历史疾病有助于推理爱宠的病因 和用药管理，您可以根据实际情况填写') }}</text>
							<view v-for="(option, optionIndex) in historyOptions" :key="optionIndex" class="optionView">
								<view class="titleView">
									<view class="num">{{ optionIndex + 1 }}</view>
									<text class="title">{{ t(option.title) }}</text>
								</view>
								<view class="option">
									<text class="content">{{ t(option.content) }}</text>
									<text class="edit" :class="option.isUse ? 'disable' : ''"
										@click="setInput(t(option.content)); option.isUse = true">{{ t('编辑回复') }}</text>
								</view>
							</view>
							<view class="line"></view>
							<text class="tip">{{ t('请根据以上格式输入，如无疾病史则填无跳过。') }}</text>
							<view class="noHistoryBtn" @click="historySelect(1)">
								<text class="text">{{ t('没有相关疾病史') }}</text>
							</view>
						</view>
						<view :id="'qa' + sessionIndex"></view>
					</view>
					<view class="reportView" v-if="showReportView">
						<text class="title">{{ t('AI智能问诊报告') }}</text>
						<view v-if="!generating" class="generate">
							<text class="text">{{ t('报告生成中，时间较长，请耐心等待') }}</text>
							<text class="text">{{ t('或稍后前往“分析记录”查看') }}</text>
						</view>
						<view v-else class="report">
							<text class="text">{{ t('已经记录在您的分析记录中，具体的分析结果请查看详情。') }}</text>
							<view class="reportDetail" @click="toSessionDetail">
								<text class="txt">{{ t('去查看') }}</text>
							</view>
						</view>
					</view>
					<view id="endMarker"></view>
				</template>
			</template>
		</scroll-view>

		<view v-if="showBack" class="backBtn" @click="goBackBtn">
			<text class="text">{{ t('返回') }}</text>
		</view>
		<view v-else class="dialogue">
			<view class="flex_line" :class="lockInput ? 'disable' : ''">
				<textarea class="auto_textarea" v-model="inputValue" auto-height placeholder-style="color:#999"
					:placeholder="t('请输入您宠物遇到的问题')" confirm-hold confirm-type="done"
					@confirm="inputValue = inputValue + '\n'" />
				<button @click="sendQuestion">
					<image src="@/static/Ai/send.png" mode="widthFix" lazy-load="false" />
				</button>
			</view>
		</view>

		<uni-popup ref="uploadPop" type="bottom" :is-mask-click="true">
			<view class="uploadImgView">
				<view class="titleView">
					<text class="title">{{ t('上传照片') }}</text>
					<uni-icons type="closeempty" size="22" color="#1A2B3A" @click="closeUploadPop"></uni-icons>
				</view>
				<image v-if="fileUrl" class="imageView" :src="fileUrl" @click="chooseImage"></image>
				<view v-else class="imageView" @click="chooseImage">
					<uni-icons type="plusempty" size="30" color="#D2D2D2"></uni-icons>
				</view>
				<view class="result">
					<text class="title">{{ t('识别结果') }}</text>
					<text class="content">{{ uploadTip }}</text>
				</view>
				<view class="actionView">
					<view class="cancelBtn" @click="closeUploadPop">
						<text class="text">{{ t('取消') }}</text>
					</view>
					<view class="submitBtn" @click="submitImage">
						<text class="text">{{ t('提交识别') }}</text>
					</view>
				</view>
			</view>
		</uni-popup>

		<uni-popup ref="petListPop" type="top" :is-mask-click="true">
			<view class="petListPop">
				<view class="popTitleView">
					<text class="title">{{ t('选择宠物') }}</text>
					<uni-icons type="closeempty" size="20" color="#1A2B3A" @click="closePetListPop"></uni-icons>
				</view>
				<scroll-view class="petList" :scroll-y="true">
					<view v-for="pet in petlist" :key="pet.id" class="petItem"
						:class="pet.id == currentPet.id ? 'active' : ''" @click="selectPet(pet)">
						<image class="petImage" :src="pet.img"></image>
						<view class="petInfo">
							<text class="name">{{ pet.name }}</text>
							<text class="info">{{ getAge(pet.birthday) }} | {{ getSex(pet.sex) }} | {{ localizedField(pet, 'variety') }} | {{ pet.weight }}kg</text>
						</view>
						<text class="petDetail" @click.stop="editPet(pet)">{{ t('查看档案') }}</text>
					</view>
				</scroll-view>
				<view class="addPetBtn" @click="toAddPetPage">
					<uni-icons type="plusempty" size="16" color="#FFFFFF"></uni-icons>
					<text class="addPetText">{{ t('添加宠物') }}</text>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import { getPetList } from '@/services/utils/request.js'
	import {
		createPetProfile,
		getPreQuestions,
		startConsultationSession,
		getReasonInfo,
		getConditionAnalysis,
		saveUserAnswer,
		ifNeedImage,
		getSummary,
		generateReport,
		getPicResult,
		getReport,
		getSessionDetail,
		abandonFee
	} from '@/services/utils/Ai.js'
	import { uploadImage } from '@/services/utils/cameraUtil.js'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import AiPayChooser from '@/components/AiPayChooser/AiPayChooser.vue'
	import AiPreQuestions from '@/components/AiPreQuestions/AiPreQuestions.vue'
	import i18n from '@/locale/mixin.js'
	import { fetchUser, invalidateUser, getCachedUser, setCachedUser } from '@/stores/session.js'
	import { payAiFeeWithStripe, takeAiFeePending, clearAiFeePending, getWalletBalance, getAiFeeConsultation, readAiCredit, readAiPrepaid, consumeCachedCredit, aiFeeRefundHint } from '@/utils/aiFeePay.js'
	import { AI_PAY_RETURN_EVENT } from '@/utils/pay.js'
	import { handleAiPayReturn } from '@/utils/aiPayConfirm.js'
	import { isGuestSession } from '@/utils/guest.js'

	const HISTORY_PROMPT = '医生已完成本次病情信息采集，历史病情采集有助于医生进行深度推理，是否需要补充?'

	export default {
		mixins: [i18n],
		components: {
			GlassNavbar,
			AiPayChooser,
			AiPreQuestions
		},
		data() {
			return {
				inputValue: '',
				petlist: null,
				currentPet: {},
				sexlist: [
					{ name: '公', type: 1 },
					{ name: '母', type: 2 }
				],
				fileUrl: '',
				currentStep: 0,
				currentStage: -1,
				lockInput: false,
				preQuestions: [],
				showPreQuestions: [],
				isSession: '0',
				sessionList: [],
				uploadTip: '',
				historyOptions: [
					{
						title: '爱宠之前有过什么健康问题吗?',
						content: '历史确诊疾病:无历史疾病',
						isUse: false
					},
					{
						title: '是否接受过手术',
						content: '手术历史:无手术史',
						isUse: false
					},
					{
						title: '是否药物过敏',
						content: '药物过敏:无药物过敏',
						isUse: false
					}
				],
				statusHeight: '20px',
				scrollToViewId: null,
				typingInterval: null,
				loadingPreQuestion: false,
				reportTimer: null,
				showReportView: false,
				showBack: false,
				generating: false,
				sessionId: '',
				sessionData: null,
				showPayChooser: false,
				guestMode: isGuestSession(),
				pendingQuestion: '',
				payFee: 0,
				payBalance: 0,
				payHint: '',
				stripePaying: false,
				balancePaying: false,
				prepaidReady: false,
				paidReturn: false,
				payChecking: false,
				creditConsultation: 0,
				reportPolls: 0
			}
		},
		computed: {
			aiFeeConsultation() {
				return getAiFeeConsultation()
			}
		},
		created() {
			try {
				const sys = uni.getSystemInfoSync()
				// #ifdef H5
				this.statusHeight = '0px'
				// #endif
				// #ifndef H5
				this.statusHeight = (sys.statusBarHeight || 20) + 'px'
				// #endif
			} catch (e) {}
		},
		onLoad(options) {
			this.guestMode = isGuestSession()
			this._onAiPayReturn = () => this.onAiPayFinished()
			uni.$on(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
			if (options.id && options.petId) {
				this.currentStep = 4
				this.lockInput = true
				this.isSession = '2'
				this.showBack = true
				this.showReportView = true
				this.generating = true
				this.sessionId = options.id
				this.getSession()
				this.getpet(options.petId)
				return
			}
			if (options.paid === '1' || options.paid === 1) {
				this.paidReturn = true
			}
			fetchUser({ force: true }).then((u) => {
				this.creditConsultation = readAiCredit('consultation', u)
			})
			getPetList().then((res) => {
				const list = []
				;(res.data || []).forEach((item) => {
					if (item.type == '1' || item.type == '2') list.push(item)
				})
				this.petlist = list
				this.resumeConsultationFromPending()
				this.onAiPayFinished()
			}).catch(() => {
				this.getpet()
				this.resumeConsultationFromPending()
				this.onAiPayFinished()
			})
		},
		onShow() {
			this.guestMode = isGuestSession()
			this.onAiPayFinished()
			if (this.showPayChooser && !this.guestMode && this.pendingQuestion) {
				fetchUser({ force: true }).then((u) => {
					const left = readAiCredit('consultation', u)
					this.creditConsultation = left
					if (left > 0 && this.aiFeeConsultation > 0) {
						const q = this.pendingQuestion
						this._creditPending = true
						this.cancelPayChooser()
						this.doStartSession(q)
					}
				}).catch(() => {})
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		onBackPress() {
			const that = this
			if (this.isSession == '1') {
				uni.showModal({
					content: that.t('当前正在Ai问诊，确定退出当前页面吗？'),
					cancelText: that.t('取消'),
					confirmText: that.t('确定'),
					success(res) {
						if (res.confirm) {
							that.refundOnAbandon('user exit mid consultation')
							that.isSession = '2'
							uni.navigateBack()
						}
					}
				})
				return true
			}
		},
		onUnload() {
			if (this._onAiPayReturn) uni.$off(AI_PAY_RETURN_EVENT, this._onAiPayReturn)
			if (this.typingInterval) {
				clearInterval(this.typingInterval)
				this.typingInterval = null
			}
			if (this.reportTimer) {
				clearInterval(this.reportTimer)
				this.reportTimer = null
			}
			// 问诊已扣费但未出报告：退出时退费（幂等）
			if (this.isSession == '1' || (this.isSession == '2' && !this.generating)) {
				this.refundOnAbandon('unload without report')
			}
		},
		methods: {
			openUploadPop() {
				this.$refs.uploadPop && this.$refs.uploadPop.open()
			},
			closeUploadPop() {
				this.$refs.uploadPop && this.$refs.uploadPop.close()
			},
			openPetListPop() {
				this.$refs.petListPop && this.$refs.petListPop.open()
			},
			closePetListPop() {
				this.$refs.petListPop && this.$refs.petListPop.close()
			},
			goBackBtn() {
				uni.navigateBack()
			},
			goToRecord() {
				uni.navigateTo({
					url: '/pages/ai/record'
				})
			},
			rightClickHandle() {
				if (this.isSession == '0') {
					this.openPetListPop()
				}
			},
			toAddPetPage() {
				uni.navigateTo({
					url: '/pages/pet/addPet?type=add'
				})
			},
			getpet(petId = null) {
				getPetList().then(res => {
					const list = []
					res.data.forEach(item => {
						if (item.type == '1' || item.type == '2') {
							list.push(item)
						}
					})
					this.petlist = list
					if (petId) {
						this.currentPet = { id: petId }
						list.forEach(item => {
							if (item.pet_profile_id == petId) {
								this.currentPet = item
							}
						})
					}
				})
			},
			editPet(item) {
				uni.setStorageSync('petdetail', item)
				uni.navigateTo({
					url: '/pages/pet/addPet?type=edit'
				})
			},
			selectPet(item) {
				if (item.pet_profile_id) {
					this.currentPet = { ...item }
					this.closePetListPop()
					this.currentStep = 1
					this.getQuestions()
				} else {
					uni.showLoading({})
					const queryForm = {
						avatar: item.img,
						name: item.name,
						gender: item.sex,
						birthday: item.birthday,
						pet_type: Number(item.type),
						pet_variety: item.variety_en,
						weight: item.weight,
						is_neutered: item.is_sterilization,
						pet_id: item.id
					}
					createPetProfile(queryForm).then(res => {
						this.currentPet = {
							...item,
							pet_profile_id: res.data.petProfileId
						}
						this.closePetListPop()
						uni.hideLoading({})
						this.currentStep = 1
						this.getQuestions()
					})
				}
			},
			toSessionDetail() {
				uni.navigateTo({
					url: `/pages/ai/recordDetail?id=${this.sessionData.sessionId}&type=22`
				})
			},
			getSession() {
				getSessionDetail({
					session_id: this.sessionId
				}).then(res => {
					const sessionList = []
					const history = (res && res.data && Array.isArray(res.data.history)) ? res.data.history : []
					const content = res && res.data && res.data.sessionInfo && res.data.sessionInfo.content
					if (content) {
						sessionList.push({
							type: 'question',
							content
						})
					}
					const safeParse = (raw) => {
						if (raw == null || raw === '') return null
						if (typeof raw === 'object') return raw
						try {
							return JSON.parse(raw)
						} catch (e) {
							return null
						}
					}
					history.forEach(item => {
						if (!item) return
						if (item.request_type == 'getReasonInfo') {
							const parsed = safeParse(item.response_data)
							if (!parsed) return
							const data = this.extractAiText(parsed)
							sessionList.push({
								type: 'answer',
								typedContent: data
							})
						}
						if (item.request_type == 'saveUserAnswer') {
							const data = safeParse(item.request_data)
							if (!data) return
							sessionList.push({
								type: 'question',
								content: data.content
							})
						}
						if (item.request_type == 'getPicResult') {
							const data = safeParse(item.request_data)
							if (!data) return
							sessionList.push({
								type: 'question',
								image: data.img_url
							})
						}
						if (item.request_type == 'getSummary') {
							const parsed = safeParse(item.response_data)
							if (!parsed) return
							const data = this.extractAiText(parsed)
							sessionList.push({
								type: 'answer',
								typedContent: data
							})
						}
					})
					this.sessionList = sessionList
					this.sessionData = { sessionId: this.sessionId }
				}).catch(() => {
					uni.showToast({ icon: 'none', title: this.t('会话加载失败') })
				})
			},
			getQuestions() {
				this.loadingPreQuestion = true
				getPreQuestions({
					pet_profile_id: this.currentPet.pet_profile_id
				}).then(res => {
					this.loadingPreQuestion = false
					this.preQuestions = res.data.data
					this.getRandomQuestions()
				})
			},
			getRandomQuestions() {
				const shuffled = this.preQuestions.slice().sort(() => 0.5 - Math.random())
				this.showPreQuestions = shuffled.slice(0, 3)
			},
			openPayChooser(questions, opts = {}) {
				const fee = Number(opts.fee != null ? opts.fee : this.aiFeeConsultation) || 0
				const balance =
					opts.balance != null && opts.balance !== ''
						? Number(opts.balance)
						: getWalletBalance()
				this.pendingQuestion = questions || ''
				this.payFee = fee
				this.payBalance = Number.isFinite(balance) ? balance : 0
				this.payHint = opts.hint || ''
				this.showPayChooser = true
			},
			cancelPayChooser() {
				this.showPayChooser = false
				this.pendingQuestion = ''
				this.payHint = ''
			},
			onPayBalance() {
				if (this.guestMode) return
				if (!this.showPayChooser || this.balancePaying || this.stripePaying) return
				if (this.payBalance + 1e-9 < this.payFee) {
					this.payHint = this.t('余额不足，请使用 Stripe 支付')
					return
				}
				const q = this.pendingQuestion
				this.balancePaying = true
				this._payVia = 'wallet'
				this.cancelPayChooser()
				this.doStartSession(q)
			},
			promptFeeReturned(via) {
				const fee = Number(this.payFee) > 0 ? Number(this.payFee) : this.aiFeeConsultation
				if (!(fee > 0)) return
				uni.showModal({
					title: this.t('提示'),
					content: this.t('操作失败') + '，' + aiFeeRefundHint(via),
					showCancel: false,
					confirmText: this.t('确定')
				})
			},
			resumeConsultationFromPending() {
				const pending = takeAiFeePending()
				if (pending && pending.kind === 'consultation' && pending.questions && pending.paid) {
					if (pending.pet && (pending.pet.pet_profile_id || pending.pet.id)) {
						this.currentPet = pending.pet
					}
					this.showPayChooser = false
					this.prepaidReady = false
					this.$nextTick(() => this.doStartSession(pending.questions))
					return
				}
				if (this.paidReturn) {
					this.prepaidReady = true
					uni.showToast({
						icon: 'none',
						title: this.t('支付成功，请重新描述问题，本次不会重复扣费')
					})
				}
			},
			hydratePendingConsultation() {
				const pending = (() => {
					try {
						return uni.getStorageSync('PawFam_ai_fee_pending') || null
					} catch (e) {
						return null
					}
				})()
				if (pending && pending.kind === 'consultation' && pending.questions) {
					this.pendingQuestion = pending.questions
					if (pending.pet && (pending.pet.pet_profile_id || pending.pet.id)) {
						this.currentPet = pending.pet
					}
				}
			},
			onAiPayFinished() {
				this.hydratePendingConsultation()
				handleAiPayReturn({
					owner: this,
					biz: 'ai_fee',
					aiType: 'consultation',
					onStart: () => {
						this.payChecking = true
						this.showPayChooser = false
						this.stripePaying = false
					},
					onVerified: () => {
						this.payChecking = false
						this.showPayChooser = false
						this.payHint = ''
						const q = this.pendingQuestion
						invalidateUser()
						fetchUser({ force: true }).finally(() => {
							if (q) this.doStartSession(q)
							else {
								this.prepaidReady = true
								uni.showToast({
									icon: 'none',
									title: this.t('支付成功，请重新描述问题，本次不会重复扣费')
								})
							}
						})
					},
					onFailed: (hint) => {
						this.payChecking = false
						this.stripePaying = false
						this.openPayChooser(this.pendingQuestion || '', { hint })
					}
				})
			},
			onPayStripe() {
				if (!this.showPayChooser || this.stripePaying || this.payChecking) return
				const q = this.pendingQuestion
				this.stripePaying = true
				payAiFeeWithStripe('consultation', {
					kind: 'consultation',
					questions: q,
					pet: this.currentPet
				}).then((ret) => {
					this.stripePaying = false
					if (ret === 'alreadyPaid') {
						this.cancelPayChooser()
						this.doStartSession(q)
					}
				}).catch(() => {
					this.stripePaying = false
				})
			},
			goPacks() {
				uni.navigateTo({ url: '/pages/ai/packs?type=consultation' })
			},
			startSession(questions) {
				if (this.balancePaying || this.stripePaying || this._creditChecking || this.payChecking) return
				if (this.prepaidReady) {
					this.prepaidReady = false
					this.doStartSession(questions)
					return
				}
				const fee = this.aiFeeConsultation
				if (fee > 0 && !this.guestMode) {
					this._creditChecking = true
					fetchUser().then((u) => {
						this._creditChecking = false
						const left = readAiCredit('consultation', u)
						const prepaid = readAiPrepaid('consultation', u)
						this.creditConsultation = left
						if (left > 0 || prepaid) {
							this._creditPending = left > 0
							this._payVia = ''
							this.doStartSession(questions)
							return
						}
						this.openPayChooser(questions, { fee, balance: getWalletBalance() })
					}).catch(() => {
						this._creditChecking = false
						this.openPayChooser(questions, { fee, balance: getWalletBalance() })
					})
					return
				}
				if (fee > 0) {
					this.openPayChooser(questions, { fee, balance: getWalletBalance() })
					return
				}
				this.doStartSession(questions)
			},
			promptBalanceErr(res) {
				const fee = (res && res.data && res.data.fee) || this.aiFeeConsultation
				const balance = (res && res.data && res.data.balance) != null ? res.data.balance : getWalletBalance()
				const msg = (res && (res.msg || res.message)) || this.t('余额不足')
				const lastQ = (res && res._questions) || ''
				this.openPayChooser(lastQ, {
					fee,
					balance,
					hint: `${msg}（${this.t('不可与余额组合')}）`
				})
			},
			doStartSession(questions) {
				if (this._sessionStarting) return
				this._sessionStarting = true
				this.isSession = '1'
				this.sessionList.push({
					type: 'question',
					content: questions
				})
				this.scrollToBottom()
				const sessionPayload = {
					content: questions,
					pet_profile_id: this.currentPet.pet_profile_id
				}
				if (this._payVia === 'wallet') {
					sessionPayload.pay_via = 'wallet'
				}
				startConsultationSession(sessionPayload).then(res => {
					this._sessionStarting = false
					this.balancePaying = false
					if (res && (res.code == 807 || res.code === '807')) {
						this._creditPending = false
						this._payVia = ''
						this.sessionList.pop()
						this.isSession = '0'
						res._questions = questions
						this.promptBalanceErr(res)
						return
					}
					if (!res || (res.code != 200 && res.code !== '200')) {
						this._creditPending = false
						this._payVia = ''
						this.sessionList.pop()
						this.isSession = '0'
						this.promptFeeReturned()
						return
					}
					if (this._creditPending) {
						this._creditPending = false
						this.creditConsultation = consumeCachedCredit('consultation')
					}
					this._payVia = ''
					this.sessionData = {
						...(res.data || {}),
						sessionId: (res.data && (res.data.sessionId || res.data.session_id)) || ''
					}
					if (res.data && res.data.balance != null && res.data.balance !== '') {
						setCachedUser({ ...getCachedUser(), money: res.data.balance })
					}
					invalidateUser()
					this.getReason()
				}).catch(() => {
					this._creditPending = false
					this._payVia = ''
					this._sessionStarting = false
					this.balancePaying = false
					this.sessionList.pop()
					this.isSession = '0'
					this.promptFeeReturned()
				})
			},
			async getReason() {
				this.lockInput = true
				this.sessionList.push({
					type: 'answer',
					isLoading: true,
					content: '',
					typedContent: ''
				})
				this.scrollToBottom()
				const res = await getReasonInfo({
					pet_profile_id: this.currentPet.pet_profile_id,
					session_id: this.sessionData.sessionId
				})
				if (res.code == 200) {
					const answerSession = this.sessionList[this.sessionList.length - 1]
					const content = this.extractAiText(res.data)
					answerSession.isLoading = false
					answerSession.content = content
					await this.typewriterEffect(answerSession, content)
					this.currentStep = 2
					this.currentStage += 1
					this.getAnalysis()
				} else {
					this.sessionList.pop()
					this.lockInput = false
					this.scrollToBottom()
				}
			},
			getAnalysis() {
				getConditionAnalysis({
					pet_profile_id: this.currentPet.pet_profile_id,
					session_id: this.sessionData.sessionId
				}).then(res => {
					this.lockInput = false
					this.sessionList.push({
						type: 'analysis',
						data: res.data.questions
					})
					this.scrollToBottom()
				})
			},
			setInput(value) {
				if (this.inputValue != '') {
					this.inputValue = this.inputValue + '\n' + value
				} else {
					this.inputValue = value
				}
			},
			async sendQuestion() {
				this.inputValue = this.inputValue.trim()
				if (this.currentPet.id) {
					if (this.inputValue != '') {
						if (this.currentStage > -1) {
							const content = JSON.parse(JSON.stringify(this.inputValue))
							this.sessionList.push({
								type: 'question',
								content
							})
							this.inputValue = ''
							await saveUserAnswer({
								content,
								role: 'user',
								session_id: this.sessionData.sessionId,
								stage: this.currentStage
							})
							this.inputValue = ''
							this.scrollToBottom()
							if (this.currentStage < 2) {
								this.getReason()
							}
							if (this.currentStage == 2) {
								this.lockInput = true
								this.currentStep = 3
								const imageRes = await ifNeedImage({
									pet_profile_id: this.currentPet.pet_profile_id,
									session_id: this.sessionData.sessionId
								})
								if (imageRes.data.isPic == 'True') {
									const imageSession = {
										type: 'image',
										picExplain: imageRes.data.picExplain,
										show: false,
										typedContent: ''
									}
									this.sessionList.push(imageSession)
									await this.typewriterEffect(imageSession, imageRes.data.picExplain)
									this.sessionList[this.sessionList.length - 1].show = true
									this.uploadTip = imageRes.data.picExplain
								} else {
									const historySession = {
										type: 'history',
										show: false,
										typedContent: ''
									}
									this.sessionList.push(historySession)
									await this.typewriterEffect(historySession, this.t(HISTORY_PROMPT))
									this.sessionList[this.sessionList.length - 1].show = true
								}
								this.scrollToBottom()
							}
							if (this.currentStage == 5) {
								this.getSummaryData()
							}
						} else {
							this.startSession(this.inputValue)
							this.inputValue = ''
						}
					}
				} else {
					uni.showToast({
						icon: 'none',
						title: this.t('请先选择问诊宠物')
					})
					this.inputValue = ''
					this.openPetListPop()
				}
			},
			submitImage() {
				this.closeUploadPop()
				this.sessionList[this.sessionList.length - 1].show = false
				this.sessionList.push({
					type: 'question',
					image: this.fileUrl
				})
				getPicResult({
					img_url: this.fileUrl,
					pet_profile_id: this.currentPet.pet_profile_id,
					session_id: this.sessionData.sessionId
				}).then(() => {
					const historySession = {
						type: 'history',
						show: true,
						typedContent: ''
					}
					this.sessionList.push(historySession)
					this.typewriterEffect(historySession, this.t(HISTORY_PROMPT))
					this.scrollToBottom()
				})
			},
			noImage() {
				this.sessionList[this.sessionList.length - 1].show = false
				saveUserAnswer({
					content: this.t('没有照片'),
					role: 'user',
					session_id: this.sessionData.sessionId,
					stage: 4
				}).then(() => {
					this.sessionList.push({
						type: 'question',
						content: this.t('没有照片')
					})
					const historySession = {
						type: 'history',
						show: true,
						typedContent: ''
					}
					this.sessionList.push(historySession)
					this.typewriterEffect(historySession, this.t(HISTORY_PROMPT))
					this.scrollToBottom()
				})
			},
			historySelect(type) {
				if (type == 1) {
					this.sessionList[this.sessionList.length - 1].show = false
					const noHistory = this.t('历史确诊疾病:无历史疾病')
					saveUserAnswer({
						content: noHistory,
						role: 'user',
						session_id: this.sessionData.sessionId,
						stage: 5
					}).then(() => {
						this.sessionList.push({
							type: 'question',
							content: noHistory
						})
						this.getSummaryData()
					})
				}
				if (type == 2) {
					this.sessionList[this.sessionList.length - 1].show = false
					this.lockInput = false
					this.currentStage = 5
					this.sessionList.push({
						type: 'historyOptions'
					})
				}
				this.scrollToBottom()
			},
			async getSummaryData() {
				this.lockInput = true
				this.currentStep = 4
				this.sessionList.push({
					type: 'answer',
					isLoading: true,
					content: '',
					typedContent: ''
				})
				this.scrollToBottom()
				const res = await getSummary({
					pet_profile_id: this.currentPet.pet_profile_id,
					session_id: this.sessionData.sessionId
				})
				const summarySession = this.sessionList[this.sessionList.length - 1]
				summarySession.isLoading = false
				const content = this.extractAiText(res.data)
				summarySession.content = content
				generateReport({
					session_id: this.sessionData.sessionId
				}).then((res) => {
					if (res && (res.code == 200 || res.code === '200')) {
						this.isSession = '2'
						this.showBack = true
						this.startGetReport()
						return
					}
					const via = res && res.data && res.data.refund_via
					this.promptFeeReturned(via)
				}).catch(() => {
					this.promptFeeReturned('')
				})
				await this.typewriterEffect(summarySession, content)
				this.showReportView = true
			},
			stopReportPoll() {
				if (this.reportTimer) {
					clearInterval(this.reportTimer)
					this.reportTimer = null
				}
			},
			startGetReport() {
				if (!this.sessionData.sessionId) return
				this.stopReportPoll()
				this.reportPolls = 0
				this.getReportOnce()
			},
			getReportOnce() {
				this.reportPolls += 1
				getReport({
					session_id: this.sessionData.sessionId
				}).then(res => {
					uni.hideLoading()
					if (res && res.code === 200) {
						this.generating = true
						this.scrollToBottom()
						this.stopReportPoll()
					} else if (res.code === 500) {
						this.stopReportPoll()
						const via = res.data && res.data.refund_via
						this.promptFeeReturned(via)
					} else if (res.code === 300 || res.code === 400) {
						if (this.reportPolls >= 24) {
							this.stopReportPoll()
							this.refundOnAbandon('report poll timeout').then((via) => {
								uni.showToast({
									icon: 'none',
									title: via
										? this.t('报告等待超时，费用已按原支付方式退回')
										: this.t('报告等待超时，费用已按原支付方式退回')
								})
							})
							return
						}
						if (!this.reportTimer) {
							this.reportTimer = setInterval(() => {
								this.getReportOnce()
							}, 5000)
						}
					}
				}).catch(() => {
					uni.hideLoading()
				})
			},
			refundOnAbandon(reason) {
				const sid =
					(this.sessionData && this.sessionData.sessionId) ||
					this.sessionId ||
					''
				if (!sid || this._feeAbandoned) {
					return Promise.resolve('')
				}
				this._feeAbandoned = true
				return abandonFee({
					session_id: sid,
					reason: reason || 'abandon'
				}).then((res) => {
					const via = res && res.data && res.data.refund_via
					if (via) {
						invalidateUser()
						fetchUser({ force: true }).catch(() => {})
					}
					return via || ''
				}).catch(() => '')
			},
			chooseImage() {
				uni.chooseImage({
					sourceType: ['camera', 'album'],
					count: 1,
					sizeType: ['original', 'compressed'],
					success: (res) => {
						if (res.tempFilePaths && res.tempFilePaths.length > 0) {
							const file = res.tempFilePaths[0]
							uploadImage(file).then(imageUrl => {
								this.fileUrl = imageUrl
							})
						}
					},
					fail: () => {
						uni.showToast({
							title: this.t('相机调用失败'),
							icon: 'none'
						})
					}
				})
			},
			previewPicture(image) {
				uni.previewImage({
					urls: [image]
				})
			},
			scrollToBottom() {
				setTimeout(() => {
					const lastIndex = this.sessionList.length - 1
					if (lastIndex >= 0) {
						this.scrollToViewId = `qa${lastIndex}`
						setTimeout(() => {
							const query = uni.createSelectorQuery().in(this)
							query.select('.chatView').boundingClientRect()
							query.select('#endMarker').boundingClientRect()
							query.exec((res) => {
								if (res[0] && res[1]) {
									this.scrollToViewId = 'endMarker'
								}
							})
						}, 500)
					}
				}, 50)
			},
			extractAiText(payload) {
				if (payload == null) return ''
				if (typeof payload === 'string') return payload
				if (typeof payload === 'number' || typeof payload === 'boolean') return String(payload)
				// { data: { content }, message, success }
				if (payload.data != null) {
					const nested = this.extractAiText(payload.data)
					if (nested) return nested
				}
				if (typeof payload.content === 'string') return payload.content
				if (typeof payload.text === 'string') return payload.text
				if (typeof payload.message === 'string' && payload.success === undefined) return payload.message
				try {
					return JSON.stringify(payload)
				} catch (e) {
					return ''
				}
			},
			typewriterEffect(session, text, speed = 30) {
				return new Promise((resolve) => {
					if (this.typingInterval) {
						clearInterval(this.typingInterval)
					}
					const str = typeof text === 'string' ? text : this.extractAiText(text)
					session.typedContent = ''
					if (!str) {
						resolve()
						return
					}
					let index = 0
					this.typingInterval = setInterval(() => {
						if (index < str.length) {
							session.typedContent += str.charAt(index)
							index++
							this.$nextTick(() => {
								this.scrollToBottom()
							})
						} else {
							clearInterval(this.typingInterval)
							this.typingInterval = null
							resolve()
						}
					}, speed)
				})
			},
			getSex(sex) {
				const sexObj = this.sexlist.find(item => item.type == sex)
				return sexObj ? this.t(sexObj.name) : ''
			},
			getAge(beginStr) {
				const tmpBirth = { year: 0, month: 0, day: 0 }
				if (beginStr == null || beginStr == '') return ''
				const startDate = new Date(beginStr.replace(/-/g, '/'))
				const endDate = new Date()
				const startYear = startDate.getFullYear()
				const endYear = endDate.getFullYear()
				const startMonth = startDate.getMonth() + 1
				const endMonth = endDate.getMonth() + 1
				const startDay = startDate.getDate()
				const endDay = endDate.getDate()
				const allDayArr = []
				if (startYear == endYear && startMonth == endMonth) {
					return '0.01'
				}
				for (let i = startYear; i <= endYear; i++) {
					let yearMonth = 12
					if (i == startYear) {}
					if (i == endYear) {
						yearMonth = endMonth
					}
					let currMonth = i == startYear ? startMonth : 1
					for (let m = currMonth; m <= yearMonth; m++) {
						let fullDays = 30
						if (m == 1 || m == 3 || m == 8 || m == 10 || m == 12) {
							fullDays = 31
						} else if (m == 2) {
							fullDays = ((i % 4 == 0 && i % 100 != 0) || i % 400 == 0) ? 29 : 28
						}
						let dayObj = { fullDays, currDays: fullDays }
						if (m == startMonth && i == startYear) {
							dayObj = { fullDays, currDays: fullDays - startDay }
						} else if (m == endMonth && i == endYear) {
							dayObj = { fullDays, currDays: endDay }
						}
						allDayArr.push(dayObj)
					}
				}
				if (allDayArr.length == 1) {
					tmpBirth.day = allDayArr[0].currDays
				} else if (allDayArr.length == 2) {
					const d1 = allDayArr[0].currDays
					const d2 = allDayArr[1].currDays
					const cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays
						? allDayArr[allDayArr.length - 1].fullDays : allDayArr[0].fullDays
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay
						tmpBirth.month += 1
					} else {
						tmpBirth.day = d1 + d2
					}
				} else {
					const d1 = allDayArr[0].currDays
					const d2 = allDayArr[allDayArr.length - 1].currDays
					const cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays
						? allDayArr[allDayArr.length - 1].fullDays : allDayArr[0].fullDays
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay
						tmpBirth.month += 1
					} else {
						tmpBirth.day = d1 + d2
					}
					tmpBirth.month += allDayArr.length - 2
					if (tmpBirth.month >= 12) {
						tmpBirth.year += Math.floor(tmpBirth.month / 12)
						tmpBirth.month = tmpBirth.month - (tmpBirth.year * 12)
					}
				}
				if (tmpBirth.year > 0) {
					return tmpBirth.year + this.t(' 岁')
				}
				return tmpBirth.month + this.t(' 月')
			}
		}
	}
</script>

<style lang="scss">
	page {
		background: $paw-bg no-repeat fixed !important;
		padding: 0;
	}

	.qa {
		padding: 0 30rpx;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	.goToRecordBtn {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 14rpx 30rpx;
		box-sizing: border-box;
		font-size: 28rpx;
		margin-top: 50rpx;
		background-color: transparent;
		border-radius: 10rpx;
		color: $paw-brand;
		border: 2rpx solid $paw-brand;

		image {
			width: 54rpx;
			margin-right: 10rpx;
		}

		&--inline {
			margin-top: 0;
			padding: 10rpx 20rpx;
		}
	}

	.rightSlot {
		display: flex;
		align-items: center;

		.petImage {
			width: 60rpx;
			height: 60rpx;
			border-radius: 50%;
			margin-right: 16rpx;
		}
	}

	/* uni-popup 默认 z-index:99，低于 GlassNavbar(100)，会被顶栏挡住 */
	:deep(.uni-popup) {
		z-index: 1001;
	}

	.petListPop {
		width: 100%;
		padding: 30rpx;
		padding-top: calc(var(--status-bar-height) + 44px + 16rpx);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		background: $paw-white;

		.popTitleView {
			width: 100%;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.title {
				font-weight: 600;
				font-size: 32rpx;
				color: $paw-text;
			}
		}

		.petList {
			width: 100%;
			height: 400rpx;
			max-height: 800rpx;
			margin-top: 20rpx;

			.petItem {
				width: 100%;
				height: 140rpx;
				border-radius: 26rpx;
				padding: 20rpx;
				border: 4rpx solid transparent;
				background-color: $paw-brand-tint;
				box-sizing: border-box;
				display: flex;
				flex-direction: row;
				align-items: center;
				margin-bottom: 20rpx;

				.petImage {
					width: 90rpx;
					height: 90rpx;
					border-radius: 50%;
					margin-right: 30rpx;
					flex-shrink: 0;
				}

				.petInfo {
					width: 340rpx;
					display: flex;
					flex-direction: column;
					justify-content: center;
					margin-right: 30rpx;

					.name {
						font-weight: 700;
						font-size: 38rpx;
						margin-bottom: 10rpx;
					}

					.info {
						font-weight: 500;
						font-size: 26rpx;
						width: 100%;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
				}

				.petDetail {
					font-weight: 500;
					font-size: 28rpx;
					color: $paw-brand;
				}
			}

			.active {
				border-color: $paw-brand;
			}
		}

		.addPetBtn {
			margin-top: 20rpx;
			padding: 16rpx 50rpx;
			border-radius: 50rpx;
			background: $paw-gradient-brand;
			display: flex;
			align-items: center;
			gap: 12rpx;

			.addPetText {
				font-size: 34rpx;
				color: $paw-white;
			}
		}
	}

	.stepView {
		width: 100%;
		border-radius: 10rpx;
		background-color: #FFFFFF;
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		justify-content: space-between;
		padding: 20rpx 12rpx 18rpx;
		box-sizing: border-box;
		margin-top: 20rpx;

		.stepItem {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			align-items: center;

			.stepNum {
				width: 32rpx;
				height: 32rpx;
				border-radius: 50%;
				text-align: center;
				line-height: 32rpx;
				background-color: #b1b1b1;
				font-size: 18rpx;
				color: #FFFFFF;
				margin-bottom: 8rpx;
				flex-shrink: 0;
			}

			.stepText {
				font-weight: 500;
				font-size: 20rpx;
				line-height: 1.3;
				color: #b1b1b1;
				text-align: center;
				word-break: break-word;
			}
		}

		.stepArrow {
			flex-shrink: 0;
			width: 28rpx;
			padding-top: 6rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.currentStep {
			.stepNum {
				background: $paw-gradient-brand;
			}

			.stepText {
				color: $paw-text;
			}
		}

		.passStep {
			.stepNum {
				background-color: $paw-brand-soft;
			}

			.stepText {
				color: $paw-text;
			}
		}
	}

	.emptyView {
		width: 100%;
		margin: 30rpx 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		.image1 {
			width: 400rpx;
			height: 250rpx;
		}

		.image2 {
			width: 280rpx;
			height: 314rpx;
		}

		.text1 {
			font-weight: 400;
			font-size: 28rpx;
			color: $paw-brand;
			margin-top: 30rpx;
			text-align: center;
		}

		.text2 {
			font-weight: 400;
			font-size: 20rpx;
			color: #999999;
			margin-top: 30rpx;
			text-align: center;
		}

		.btn {
			margin-top: 30rpx;
			padding: 20rpx 40rpx;
			border-radius: 10rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			background: $paw-gradient-brand;

			.txt {
				font-weight: 400;
				font-size: 28rpx;
				color: #FFFFFF;
			}
		}
	}

	.chatView {
		width: 100%;
		margin: 30rpx 0;

		.stepInitView {
			width: 100%;
			border-radius: 30rpx;
			padding: 30rpx;
			box-sizing: border-box;
			background-color: #FFFFFF;
			display: flex;
			flex-direction: column;
			margin-bottom: 30rpx;

			.title {
				width: 100%;
				display: flex;
				align-items: center;
				justify-content: space-between;

				.text {
					font-weight: 700;
					font-size: 50rpx;
				}
			}

			.content {
				margin-top: 16rpx;
				font-weight: 500;
				font-size: 28rpx;

				&.feeTip {
					color: #e6a23c;
					font-weight: 600;
				}
			}

			.payChooser {
				margin-top: 28rpx;
				padding: 28rpx;
				background: #fff;
				border-radius: 24rpx;
				box-shadow: 0 8rpx 24rpx rgba(26, 43, 58, 0.06);

				&__title {
					display: block;
					font-size: 32rpx;
					font-weight: 700;
					color: #1a2b3a;
				}

				&__meta {
					display: block;
					margin-top: 12rpx;
					font-size: 26rpx;
					color: #919191;
				}

				&__q {
					display: block;
					margin-top: 20rpx;
					padding: 20rpx;
					background: #f5f8fb;
					border-radius: 16rpx;
					font-size: 28rpx;
					font-weight: 600;
					color: #1a2b3a;
					line-height: 1.5;
				}

				&__actions {
					margin-top: 28rpx;
					display: flex;
					flex-direction: column;
					gap: 16rpx;
				}

				&__btn {
					height: 88rpx;
					border-radius: 999rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 30rpx;
					font-weight: 600;

					text {
						color: inherit;
					}

					&--balance {
						border: 2rpx solid rgba(30, 179, 255, 0.45);
						color: #1a2b3a;
						background: #fff;

						&.disabled {
							opacity: 0.45;
						}
					}

					&--stripe {
						background: $paw-brand;
						color: #fff;
					}
				}

				&__hint {
					display: block;
					margin-top: 16rpx;
					font-size: 24rpx;
					color: #e74c3c;
					line-height: 1.4;
				}

				&__buy {
					margin-top: 20rpx;
					text-align: center;
					font-size: 26rpx;
					font-weight: 600;
					color: #1eb3ff;
				}

				&__cancel {
					margin-top: 20rpx;
					text-align: center;
					font-size: 26rpx;
					color: #919191;
					padding: 8rpx;
				}
			}

			.preQuestionsView {
				margin-top: 30rpx;
				display: flex;
				flex-direction: column;

				.titleView {
					width: 100%;
					display: flex;
					flex-direction: row;
					align-items: center;
					justify-content: space-between;

					.titleText {
						font-weight: 500;
						font-size: 28rpx;
						color: #919191;
					}

					.reloadBtn {
						display: flex;
						align-items: center;
						gap: 8rpx;

						.reloadText {
							font-size: 28rpx;
							color: $paw-brand;
						}
					}
				}

				.questionItem {
					margin-top: 30rpx;
					width: 100%;
					display: flex;
					flex-direction: row;
					align-items: center;
					justify-content: space-between;

					.question {
						width: 65%;
						font-weight: 600;
						font-size: 28rpx;
					}

					.askBtn {
						padding: 12rpx 24rpx;
						border-radius: 60rpx;
						display: flex;
						align-items: center;
						background-color: $paw-brand-tint;

						.text {
							font-size: 26rpx;
							color: $paw-brand;
						}
					}
				}
			}
		}

		.questionView {
			width: 100%;
			display: flex;
			flex-direction: row;
			justify-content: flex-end;
			margin-bottom: 30rpx;

			.contentView {
				max-width: 100%;
				padding: 30rpx;
				box-sizing: border-box;
				background: $paw-gradient-brand;
				border-radius: 30rpx 10rpx 30rpx 30rpx;

				.content {
					font-size: 30rpx;
					line-height: 44rpx;
					color: #FFFFFF;
				}

				.image {
					width: 350rpx;
				}
			}
		}

		.answerView {
			width: 100%;
			display: flex;
			flex-direction: row;
			justify-content: flex-start;
			margin-bottom: 30rpx;

			.contentView {
				width: 100%;
				padding: 30rpx;
				box-sizing: border-box;
				background-color: #FFFFFF;
				border-radius: 10rpx 30rpx 30rpx 30rpx;

				.content {
					font-size: 30rpx;
					line-height: 44rpx;
				}

				.thinkView {
					width: 100%;
					padding: 20rpx;
					border-radius: 20rpx;
					box-sizing: border-box;
					background-color: $paw-brand-tint;
					display: flex;
					align-items: center;
					gap: 10rpx;

					.thinkText {
						font-size: 24rpx;
						color: #515151;
					}
				}
			}
		}

		.relateView {
			width: 100%;
			padding: 30rpx;
			box-sizing: border-box;
			background-color: #FFFFFF;
			border-radius: 30rpx;
			margin-bottom: 30rpx;
			display: flex;
			flex-direction: column;

			.relateItem {
				width: 100%;
				display: flex;
				flex-direction: column;

				&~.relateItem {
					margin-top: 30rpx;
				}

				.titleView {
					display: inline-flex;
					margin-bottom: 20rpx;

					.num {
						flex-shrink: 0;
						width: 30rpx;
						height: 30rpx;
						border-radius: 50%;
						text-align: center;
						line-height: 30rpx;
						background: $paw-gradient-brand;
						font-size: 18rpx;
						color: #FFFFFF;
						margin-right: 10rpx;
					}

					.title {
						font-weight: 600;
						font-size: 28rpx;
						line-height: 30rpx;
					}
				}

				.contentView {
					width: 100%;
					padding: 20rpx 26rpx;
					border-radius: 20rpx;
					box-sizing: border-box;
					display: flex;
					align-items: center;
					justify-content: space-between;
					background-color: $paw-brand-tint;
					font-size: 24rpx;

					.content {
						color: #515151;
						width: 430rpx;
						word-break: break-all;
					}

					.edit {
						color: $paw-brand;
						padding: 14rpx 0 14rpx 10rpx;
					}

					.disable {
						pointer-events: none;
						text-decoration-line: line-through;
						opacity: 0.7;
					}
				}
			}
		}

		.uploadView,
		.historyView {
			width: 100%;
			padding: 30rpx;
			box-sizing: border-box;
			background-color: #FFFFFF;
			border-radius: 10rpx 30rpx 30rpx 30rpx;
			margin-bottom: 30rpx;

			.content {
				font-size: 30rpx;
				line-height: 44rpx;
			}

			.line {
				width: 100%;
				height: 2rpx;
				background-color: #e1e1e1;
				margin: 20rpx 0;
			}

			.tip {
				display: block;
				font-size: 24rpx;
				color: #919191;
				margin: 20rpx 0;
			}

			.chooseBtn {
				margin-top: 20rpx;
				width: 100%;
				padding: 20rpx 26rpx;
				border-radius: 20rpx;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: $paw-brand-tint;

				.text {
					font-weight: 600;
					font-size: 26rpx;
				}

				.icon {
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}
		}

		.historyOptionView {
			width: 100%;
			padding: 30rpx;
			box-sizing: border-box;
			background-color: #FFFFFF;
			border-radius: 30rpx;
			margin-bottom: 30rpx;

			.content {
				font-size: 30rpx;
				line-height: 44rpx;
			}

			.optionView {
				width: 100%;
				display: flex;
				flex-direction: column;
				margin-top: 30rpx;

				.titleView {
					display: inline-flex;
					margin-bottom: 20rpx;

					.num {
						flex-shrink: 0;
						width: 30rpx;
						height: 30rpx;
						border-radius: 50%;
						text-align: center;
						line-height: 30rpx;
						background: $paw-gradient-brand;
						font-size: 18rpx;
						color: #FFFFFF;
						margin-right: 10rpx;
					}

					.title {
						font-weight: 600;
						font-size: 28rpx;
						line-height: 30rpx;
					}
				}

				.option {
					width: 100%;
					padding: 20rpx 26rpx;
					border-radius: 20rpx;
					box-sizing: border-box;
					display: flex;
					align-items: center;
					justify-content: space-between;
					background-color: $paw-brand-tint;
					font-size: 24rpx;

					.content {
						color: #515151;
					}

					.edit {
						color: $paw-brand;
					}
				}
			}

			.line {
				width: 100%;
				height: 2rpx;
				background-color: #e1e1e1;
				margin: 30rpx 0;
			}

			.tip {
				display: block;
				font-size: 24rpx;
				color: #919191;
				margin: 20rpx 0;
			}

			.noHistoryBtn {
				width: 100%;
				height: 80rpx;
				border-radius: 20rpx;
				background-color: $paw-brand-tint;
				display: flex;
				align-items: center;
				justify-content: center;

				.text {
					font-weight: 600;
					font-size: 28rpx;
					color: $paw-text;
				}
			}
		}
	}

	.uploadImgView {
		width: 100%;
		padding: 30rpx;
		padding-bottom: calc(30rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		background: $paw-white;
		border-radius: $paw-radius-sheet $paw-radius-sheet 0 0;

		.titleView {
			width: 100%;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.title {
				font-weight: 600;
				font-size: 32rpx;
			}
		}

		.imageView {
			width: 260rpx;
			height: 260rpx;
			border-radius: 30rpx;
			background-color: #FAFAFA;
			display: flex;
			align-items: center;
			justify-content: center;
			margin: 30rpx 0;
		}

		.result {
			width: 100%;
			padding: 20rpx;
			box-sizing: border-box;
			border-radius: 20rpx;
			background-color: $paw-brand-tint;
			display: flex;
			flex-direction: column;

			.title {
				font-weight: 700;
				font-size: 24rpx;
			}

			.content {
				font-weight: 500;
				font-size: 24rpx;
				margin-top: 20rpx;
			}
		}

		.actionView {
			width: 100%;
			margin-top: 20rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.cancelBtn {
				width: 220rpx;
				height: 90rpx;
				border-radius: 20rpx;
				background-color: #F7F6F9;
				color: #646466;
				display: flex;
				align-items: center;
				justify-content: center;
				font-weight: 600;
			}

			.submitBtn {
				width: 440rpx;
				height: 90rpx;
				border-radius: 20rpx;
				background: $paw-gradient-brand;
				color: #FFFFFF;
				display: flex;
				align-items: center;
				justify-content: center;
				font-weight: 600;
			}
		}
	}

	.reportView {
		width: 100%;
		padding: 30rpx;
		box-sizing: border-box;
		background-color: #FFFFFF;
		border-radius: 30rpx;
		margin-bottom: 30rpx;
		display: flex;
		flex-direction: column;

		.title {
			font-weight: 600;
			font-size: 32rpx;
			line-height: 30rpx;
			margin-bottom: 10rpx;
		}

		.generate {
			display: flex;
			flex-direction: column;
			align-items: center;

			.text {
				text-align: center;
				margin-top: 10rpx;
				font-weight: 700;
				font-size: 28rpx;
				line-height: 44rpx;
				color: $paw-brand;
			}
		}

		.report {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-top: 10rpx;

			.text {
				width: 420rpx;
				font-size: 28rpx;
				line-height: 44rpx;
			}

			.reportDetail {
				padding: 14rpx 20rpx;
				border-radius: 30rpx;
				background: $paw-gradient-brand;

				.txt {
					display: block;
					color: #FFFFFF;
					font-size: 22rpx;
				}
			}
		}
	}

	.backBtn {
		width: 100%;
		height: 110rpx;
		background: $paw-gradient-brand;
		border-radius: 40rpx;
		box-shadow: 0rpx 10rpx 20rpx rgba(0, 0, 0, .1);
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 30rpx;

		.text {
			display: block;
			font-size: 32rpx;
			color: #FFFFFF;
		}
	}

	.dialogue {
		position: fixed;
		left: 30rpx;
		bottom: 30rpx;
		width: calc(100% - 60rpx);
		background: #fff;
		border-radius: 40rpx;
		box-shadow: 0rpx 10rpx 20rpx rgba(0, 0, 0, .1);
		padding-bottom: env(safe-area-inset-bottom);

		.disable {
			pointer-events: none;
		}

		.flex_line {
			display: flex;
			width: 100%;
			min-height: 110rpx;
			align-items: center;
			padding: 14rpx 20rpx;
			box-sizing: border-box;
		}

		.auto_textarea {
			flex: 1;
			padding-right: 20rpx;
			box-sizing: border-box;
			overflow-y: scroll;
		}

		uni-button {
			width: 70rpx;
			height: 70rpx;
			background: $paw-gradient-brand;
			border-radius: 100rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0;

			image {
				width: 40rpx;
				margin-right: 4rpx;
				margin-top: 4rpx;
			}
		}
	}
</style>

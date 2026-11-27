<template>
	<view class="record">
		<GlassNavbar ref="navbar" :title="t('识别记录')" />

		<view class="list">
			<template v-for="(item, index) in recordList" :key="item.id || index">
				<view v-if="item.aiType == 22" class="odd">
					<view class="date_line">
						<view class="date">{{ dataFormat(item.report.created_at) || '-' }}</view>
						<view class="tag">{{ t('智能问诊') }}</view>
					</view>
					<view class="petView" v-if="item.report.pet_info">
						<image
							class="avatar"
							:src="petAvatarSrc(item.report.pet_info.avatar || item.report.pet_info.img)"
							mode="aspectFill"
						></image>
						<text class="name">{{ item.report.pet_info.name }}</text>
					</view>
					<text class="content">
						<text>{{ t('病情主诉：') }}</text>
						<text>{{ item.report.report_info && item.report.report_info.title }}</text>
					</text>
					<text class="content">
						<text>{{ t('症状表现：') }}</text>
						<text>{{ item.report.report_info && item.report.report_info.content }}</text>
					</text>
					<view class="actions">
						<view class="detail" @click="toSessionDetail(item)">
							<view class="btn btn--ghost">{{ t('对话记录') }}</view>
						</view>
						<view class="detail" @click="toRecordDetail(item)">
							<view class="btn">{{ t('详情') }}</view>
						</view>
					</view>
				</view>
				<view v-else class="odd" @click="toRecordDetail(item)">
					<view class="date_line">
						<view class="date">{{ dataFormat(item.report.created_at) || '-' }}</view>
						<view class="tag">{{ t('趣味识别') }}</view>
					</view>
					<view class="title">{{ t(titleFormat(item.aiType)) || '-' }}</view>
					<text class="content">
						<text>{{ t('分析结论：') }}</text>
						<text>{{ item.report.report_info && item.report.report_info.title }}</text>
					</text>
					<text class="content">
						<text>{{ t('指导建议：') }}</text>
						<text>{{ item.report.report_info && item.report.report_info.content }}</text>
					</text>
					<view class="detail">
						<view class="btn">{{ t('详情') }}</view>
					</view>
				</view>
			</template>

			<text v-if="recordList.length > 0 && isEnd" class="endTip">{{ t('没有更多了') }}</text>
			<image v-if="!recordList.length && !loading" class="kong" src="/static/image/kong.png" mode="widthFix"></image>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { getReportList } from '@/services/utils/Ai.js'
	import { formatTimestamp } from '@/utils/tool.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				recordList: [],
				queryForm: {
					page: 1,
					pagesize: 10
				},
				total: 0,
				isEnd: false,
				loading: false,
				titleOptions: [
					{ type: 1, title: '品种识别' },
					{ type: 21, title: '品种识别' },
					{ type: 2, title: '情绪识别' },
					{ type: 3, title: '口腔识别' },
					{ type: 4, title: '排泄物识别' },
					{ type: 5, title: '呕吐物识别' },
					{ type: 6, title: '皮肤识别' },
					{ type: 7, title: '耳道识别' },
					{ type: 8, title: '眼睛识别' }
				]
			}
		},
		onLoad() {
			this.getList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		onPullDownRefresh() {
			this.isEnd = false
			this.queryForm.page = 1
			this.recordList = []
			this.getList().finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		onReachBottom() {
			if (this.recordList.length < this.total) {
				this.queryForm.page += 1
				this.getList()
			} else {
				this.isEnd = true
			}
		},
		methods: {
			getList() {
				const showMask = this.queryForm.page === 1
				this.loading = true
				if (showMask) uni.showLoading({ title: this.t('加载中') })
				return getReportList(this.queryForm).then((res) => {
					const list = (res.data && res.data.list) || []
					list.forEach((item) => {
						try {
							const report = typeof item.report === 'string' ? JSON.parse(item.report) : item.report
							item.report = report.data || report
						} catch (e) {
							item.report = item.report || {}
						}
					})
					this.total = (res.data && res.data.total) || 0
					if (this.queryForm.page === 1) this.recordList = list
					else this.recordList = [...this.recordList, ...list]
					if (this.recordList.length >= this.total) this.isEnd = true
				}).catch(() => {
					uni.showToast({ icon: 'none', title: this.t('加载失败') })
				}).finally(() => {
					this.loading = false
					if (showMask) uni.hideLoading()
				})
			},
			toRecordDetail(item) {
				const sessionId = item.report && item.report.session_id
				if (!sessionId) return
				uni.navigateTo({
					url: `/pages/ai/recordDetail?id=${sessionId}&type=${item.aiType}`
				})
			},
			toSessionDetail(item) {
				const sessionId = item.report && item.report.session_id
				const petId = item.report && item.report.pet_info && item.report.pet_info.id
				if (!sessionId) return
				uni.navigateTo({
					url: `/pages/ai/qa?id=${sessionId}&petId=${petId || ''}`
				})
			},
			dataFormat(timestamp) {
				return formatTimestamp(new Date(timestamp))
			},
			titleFormat(aiType) {
				const type = this.titleOptions.find((item) => item.type == aiType)
				return type ? type.title : '-'
			},
			petAvatarSrc(url) {
				if (!url) return '/static/logo.png'
				if (String(url).indexOf('?') >= 0) return url
				return url + '?x-oss-process=image/resize,m_lfit,w_100,h_100/quality,q_65'
			}
		}
	}
</script>

<style lang="scss" scoped>
	.record {
		min-height: 100vh;
		background: $paw-bg;
	}

	.list {
		padding: 30rpx;
	}

	.odd {
		padding: 20rpx 30rpx;
		border-radius: 20rpx;
		background-color: #fff;
		color: $paw-text;
		margin-bottom: 30rpx;
		box-shadow: 0 8rpx 28rpx rgba(30, 179, 255, 0.08);
	}

	.date_line {
		display: flex;
		align-items: center;
		justify-content: space-between;

		.date {
			font-size: 28rpx;
			font-weight: 600;
		}

		.tag {
			color: $paw-brand;
			font-size: 24rpx;
		}
	}

	.title {
		font-size: 28rpx;
		font-weight: 600;
		margin-top: 20rpx;
	}

	.petView {
		display: flex;
		flex-direction: row;
		align-items: center;
		margin-top: 20rpx;

		.avatar {
			width: 60rpx;
			height: 60rpx;
			border-radius: 50%;
			margin-right: 20rpx;
			background: #e8f7ff;
		}

		.name {
			font-size: 28rpx;
			font-weight: 600;
		}
	}

	.content {
		margin-top: 24rpx;
		font-weight: 400;
		font-size: 24rpx;
		line-height: 130%;
		color: $paw-text-secondary;
		max-height: 64rpx;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
	}

	.detail {
		display: flex;
		justify-content: flex-end;
		margin-top: 24rpx;
		margin-left: 20rpx;

		.btn {
			padding: 0 20rpx;
			height: 48rpx;
			background-color: $paw-brand;
			border-radius: 20rpx;
			color: #fff;
			font-size: 24rpx;
			line-height: 48rpx;
			text-align: center;

			&--ghost {
				background: #fff;
				color: $paw-brand-dark;
				border: 2rpx solid $paw-brand;
				line-height: 44rpx;
			}
		}
	}

	.endTip {
		width: 100%;
		display: block;
		text-align: center;
		color: $paw-text-muted;
		font-size: 24rpx;
		padding: 20rpx 0 40rpx;
	}

	.kong {
		display: block;
		width: 358rpx;
		margin: 120rpx auto 0;
	}
</style>

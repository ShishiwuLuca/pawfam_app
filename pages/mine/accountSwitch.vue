<template>
	<view class="account">
		<GlassNavbar ref="navbar" :title="t('账号管理')" />

		<view class="list">
			<view class="item" v-for="(item, index) in petUserList" :key="index" @click="accountSwitch(item)">
				<view class="avater">
					<image :src="item.avater || '/static/logo.png'" mode="aspectFill"></image>
					<view class="rot" v-if="isCurrentAccount(item)"></view>
				</view>
				<view class="meta">
					<text class="tit">{{ item.name || item.phone }}</text>
					<text class="tag" v-if="isCurrentAccount(item)">{{ t('当前登录') }}</text>
				</view>
				<view class="clear" @click.stop="delpetUser(item)">
					<uni-icons type="clear" size="22" color="#A8A8A8"></uni-icons>
				</view>
			</view>
			<view class="item" @click="goLogin">
				<view class="add">
					<image src="/static/image/index-nav-add.png" mode="aspectFit"></image>
				</view>
				<text class="tit">{{ t('添加账号') }}</text>
			</view>
		</view>

		<view class="list">
			<view class="exit" @click="delpetUser()">{{ t('退出当前账号') }}</view>
		</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import { userInfo } from '@/services/utils/request.js'
	import { clearSessionCache, setCachedUser } from '@/stores/session.js'
	import { clearAuthStorage, goLoginPage, isAuthHandling } from '@/services/utils/http.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar },
		mixins: [i18n],
		data() {
			return {
				petUserList: [],
				currentToken: uni.getStorageSync('PawFamToken')
			}
		},
		onShow() {
			this.refreshList()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			refreshList() {
				let list = uni.getStorageSync('petUserList')
				if (!Array.isArray(list)) list = []
				// 迁移：去掉历史明文密码，仅保留 token 切换
				const cleaned = list.map((item) => {
					const { password, ...rest } = item || {}
					return rest
				})
				if (JSON.stringify(cleaned) !== JSON.stringify(list)) {
					uni.setStorageSync('petUserList', cleaned)
				}
				uni.removeStorageSync('myUserpass')
				this.currentToken = uni.getStorageSync('PawFamToken')
				this.petUserList = cleaned
			},
			isCurrentAccount(item) {
				return item.PawFamToken === this.currentToken
			},
			goLogin() {
				uni.navigateTo({ url: '/pages/login/login?fromAccountSwitch=1' })
			},
			accountSwitch(item) {
				if (item.PawFamToken === this.currentToken) {
					return uni.showToast({ icon: 'none', title: this.t('当前就是该账号') })
				}
				if (!item.PawFamToken) {
					uni.showToast({ icon: 'none', title: this.t('登录已失效，请重新登录') })
					return this.goLogin()
				}
				const prevToken = this.currentToken
				uni.showLoading({ title: this.t('切换中'), mask: true })
				clearSessionCache()
				uni.setStorageSync('PawFamToken', item.PawFamToken)
				uni.setStorageSync('myUsername', item.huanxinAccount || item.phone)
				uni.removeStorageSync('myUserpass')
				userInfo().then((res) => {
					uni.hideLoading()
					if (isAuthHandling()) return
					if (res.code === 200 && res.data) {
						uni.setStorageSync('PawFamUID', res.data.uid)
						setCachedUser(res.data)
						const list = Array.isArray(uni.getStorageSync('petUserList')) ? uni.getStorageSync('petUserList') : []
						const idx = list.findIndex((u) => u.PawFamToken === item.PawFamToken)
						if (idx >= 0) {
							list[idx].avater = res.data.img || list[idx].avater
							list[idx].name = res.data.name || list[idx].name
							delete list[idx].password
							uni.setStorageSync('petUserList', list)
						}
						uni.showToast({ icon: 'none', title: this.t('切换成功') })
						setTimeout(() => {
							uni.reLaunch({ url: '/pages/index/index' })
						}, 600)
					} else {
						if (prevToken) uni.setStorageSync('PawFamToken', prevToken)
						uni.showToast({ icon: 'none', title: res.msg || this.t('切换失败，请重新登录') })
					}
				}).catch(() => {
					uni.hideLoading()
					// 401 时 http 已清登录并跳转，禁止写回旧 Token
					if (isAuthHandling() || !uni.getStorageSync('PawFamToken')) return
					if (prevToken && uni.getStorageSync('PawFamToken') === item.PawFamToken) {
						uni.setStorageSync('PawFamToken', prevToken)
					}
					uni.showToast({ icon: 'none', title: this.t('切换失败，请重新登录') })
				})
			},
			delpetUser(itm) {
				// 退出当前账号
				if (!itm) {
					clearAuthStorage({ purgeCurrentFromAccountList: true })
					goLoginPage()
					return
				}
				const isCurrent = itm.PawFamToken === this.currentToken
				const list = this.petUserList.filter((item) => {
					return !(item.huanxinAccount === itm.huanxinAccount && item.phone === itm.phone && item.PawFamToken === itm.PawFamToken)
				})
				this.petUserList = list
				uni.setStorageSync('petUserList', list)
				if (isCurrent) {
					// 列表已剔除，仅清本地会话
					clearAuthStorage({ purgeCurrentFromAccountList: false })
					goLoginPage()
				} else {
					uni.showToast({ icon: 'none', title: this.t('已删除') })
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.account {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 48rpx;
		box-sizing: border-box;
	}

	.list {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		margin-bottom: 24rpx;
		overflow: hidden;
	}

	.item {
		display: flex;
		align-items: center;
		min-height: 120rpx;
		padding: 0 28rpx;
		border-bottom: 1rpx solid rgba(30, 179, 255, 0.08);

		&:last-child {
			border-bottom: none;
		}
	}

	.avater {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		background: #ececec;
		position: relative;
		flex-shrink: 0;

		image {
			width: 80rpx;
			height: 80rpx;
			border-radius: 50%;
		}

		.rot {
			position: absolute;
			bottom: 0;
			right: 0;
			width: 20rpx;
			height: 20rpx;
			border-radius: 50%;
			background: #15d585;
			border: 2rpx solid #fff;
		}
	}

	.meta {
		flex: 1;
		margin-left: 28rpx;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.tit {
		font-size: 30rpx;
		color: $paw-text;
		line-height: 40rpx;
	}

	.tag {
		font-size: 22rpx;
		color: #15d585;
		margin-top: 4rpx;
	}

	.add {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		background: $paw-brand-tint;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 28rpx;

		image {
			width: 30rpx;
			height: 30rpx;
		}
	}

	.exit {
		height: 100rpx;
		line-height: 100rpx;
		text-align: center;
		color: $paw-danger;
		font-size: 30rpx;
		font-weight: 500;
	}
</style>

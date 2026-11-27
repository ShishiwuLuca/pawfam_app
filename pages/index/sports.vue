<template>
	<view class="sports">
		<GlassNavbar ref="navbar" :title="t('设备列表')" />
		<view class="band" v-if="id==0 || id=='0'" @click="openband(1)">
			<uni-icons type="plusempty" size="26" color="#666666"></uni-icons>
			<view>
				{{ t('绑定其他智能设备') }}
			</view>
		</view>
		<block v-else>
			<view class="top">
				<view class="text address">
					{{ t('项圈') }}ID：{{id}}
				</view>
				<view class="btn" @click="openband(2)">
					{{ t('解绑') }}
				</view>
			</view>
			<view class="top" @click="getPosition">
				<view class="text">
					{{ t('当前位置') }}：
				</view>
				<view class="text address">
					{{address}}
				</view>
			</view>
			<view class="day" v-for="(item,index) in list" :key="index">
				<view class="item">
					<view class="left">
						<image src="../../static/image/index-devlce.png"></image>
						<text>{{item.date}}</text>
					</view>
					<view class="kg"> {{item.step}} <text>
							{{ t('步数') }}
						</text></view>
				</view>
			</view>
			<image v-if="list.length==0" class="kong" mode="widthFix" src="../../static/image/kong.png"></image>
		</block>
		<view class="zhan-120"></view>
		<uni-popup ref="bandpop" type="center">
			<view class="popbox">
				<view class="title">{{poptitle}}</view>
				<view class="field-wrap" v-if="poptype==1">
					<AppInput v-model="keyword" :placeholder="t('请输入设备ID')" />
				</view>
				<view class="info" v-else>
					{{ t('确定要解除绑定吗？') }}
				</view>
				<view class="btnbox">
					<view class="btn btnclose" @click="close">
						{{ t('取消') }}
					</view>
					<view class="btn" @click="success">
						{{ t('确定') }}
					</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
	import {
		bindClient,
		unBindClient,
		getClientData,
		refreshPosition
	} from "@/services/utils/request.js"
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import config from '@/services/utils/config.js'
	import i18n from '@/locale/mixin.js'
	import { getLanguage } from '@/locale/index.js'

	export default {
		components: {
			GlassNavbar
		},
		mixins: [i18n],
		data() {
			return {
				list: [],
				id: 0,
				petid: '',
				keyword: '',
				poptitle: '',
				poptype: '',
				address: ''
			}
		},
		onLoad(option) {
			this.id = option.id != null && option.id !== '' ? option.id : 0
			this.petid = option.petid || ''
			if (this.id != 0 && this.id != '0') {
				this.getlist()
				this.getPosition()
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			getlist() {
				getClientData({
					client_id: this.id
				}).then(res => {
					if (res.code !== 200) return uni.showToast({
						title: res.msg,
						icon: 'none',
					});
					this.list = res.data.stepList || []
					if (res.data.lat != null && res.data.long != null) {
						this.toUpdate2(res.data.lat, res.data.long)
					}
				})
			},
			toUpdate2(lat, long) {
				const mapsKey = config.googleMapsKey
				if (!mapsKey) {
					uni.hideLoading()
					return uni.showToast({ icon: 'none', title: this.t('地图密钥未配置') })
				}
				const language = getLanguage() === 'zhCN' ? 'zh-CN' : 'en'
				uni.request({
					url: "https://maps.googleapis.com/maps/api/geocode/json?latlng=" + lat + "," + long + "&key=" +
						mapsKey + "&location_type=ROOFTOP&language=" + language,
					method: 'GET',
					success: (res) => {
						if (res.data && res.data.plus_code && res.data.plus_code.compound_code) {
							this.address = res.data.plus_code.compound_code
						} else if (res.data && res.data.results && res.data.results[0]) {
							this.address = res.data.results[0].formatted_address || ''
						}
						uni.hideLoading()
					},
					fail: () => {
						uni.hideLoading()
					}
				});
			},
			getPosition() {
				uni.showLoading()
				refreshPosition({
					client_id: this.id
				}).then(res => {
					if (res.code !== 200) {
						uni.hideLoading()
						return uni.showToast({
							title: res.msg,
							icon: 'none',
						});
					}
					this.getlist()
				}).catch(() => {
					uni.hideLoading()
				})
			},
			openband(num) {
				this.poptype = num
				if (num == 1) {
					this.poptitle = this.t('立即绑定')
				} else {
					this.poptitle = this.t('提示')
				}
				this.$refs.bandpop.open()
			},
			close() {
				this.$refs.bandpop.close()
			},
			success() {
				if (this.poptype == 1) {
					if (!this.keyword) return uni.showToast({
						icon: "none",
						title: this.t('请输入设备ID')
					});
					bindClient({
						pet_id: this.petid,
						client_id: this.keyword
					}).then(res => {
						if (res.code !== 200) return uni.showToast({
							title: res.msg,
							icon: 'none',
						});
						this.id = this.keyword
						this.getlist()
						this.$refs.bandpop.close()
					})
				} else {
					unBindClient({
						pet_id: this.petid,
					}).then(res => {
						if (res.code !== 200) return uni.showToast({
							title: res.msg,
							icon: 'none',
						});
						this.id = 0
						this.$refs.bandpop.close()
						uni.navigateBack()
					})
				}
			},
		}
	}
</script>

<style lang="scss">
	.sports {
		min-height: 100vh;
		background: $paw-bg;
		box-sizing: border-box;

		.band {
			display: flex;
			margin: 25rpx 40rpx;
			align-items: center;
			justify-content: center;
			background-color: #FFFFFF;
			border-radius: 20rpx;
			height: 120rpx;
			box-shadow: 0px 0px 10px 2px rgba(0, 0, 0, 0.05);

			view {
				color: #666666;
				font-size: 34rpx;
				margin-left: 30rpx;
			}
		}

		.top {
			display: flex;
			padding: 0 40rpx;
			margin: 25rpx 40rpx;
			align-items: center;
			background-color: #FFFFFF;
			border-radius: 20rpx;
			height: 120rpx;
			box-shadow: 0px 0px 10px 2px rgba(0, 0, 0, 0.05);

			image {
				width: 70rpx;
			}

			.text {
				font-size: 30rpx;
			}

			.address {
				flex: 1;
			}

			.btn {
				min-width: 120rpx;
				height: 60rpx;
				text-align: center;
				line-height: 60rpx;
				border-radius: 60rpx;
				font-size: 24rpx;
				color: #8d8d8d;
				border: 1px solid #8d8d8d;
				padding: 0 20rpx;
				box-sizing: border-box;
			}
		}

		.day {
			padding: 0 40rpx;

			.item {
				display: flex;
				align-items: center;
				margin: 25rpx 0;
				padding: 0 40rpx;
				height: 158rpx;
				background-color: #FFFFFF;
				border-radius: 20rpx;
				box-shadow: 0px 0px 10px 2px rgba(0, 0, 0, 0.05);

				.left {
					display: flex;
					flex-direction: column;
					align-items: center;

					image {
						width: 90rpx;
						height: 90rpx;
					}

					text {
						font-size: 12rpx;
						color: #8d8d8d;
						font-family: Poppins;
						line-height: 40rpx;
						text-align: center;
					}
				}

				.kg {
					flex: 1;
					text-align: right;
					font-size: 78rpx;
					color: #000000;

					text {
						font-size: 24rpx;
					}
				}
			}
		}

		.kong {
			width: 60%;
			display: block;
			margin: 80rpx auto 0;
		}

		.popbox {
			width: 612rpx;
			min-height: 335rpx;
			background: #FFFFFF;
			border-radius: 19rpx;
			box-sizing: border-box;
			padding: 50rpx 35rpx 35rpx 50rpx;
			display: flex;
			flex-direction: column;

			.title {
				text-align: center;
				font-size: 38rpx;
				font-weight: 600;
				color: #171717;
				line-height: 40rpx;
			}

			.info {
				flex: 1;
				padding-top: 35rpx;
				font-size: 31rpx;
				font-weight: 400;
				color: #171717;
				line-height: 40rpx;
			}

			.field-wrap {
				flex: 1;
				padding: 35rpx 0;
			}

			.btnbox {
				display: flex;
				justify-content: space-around;

				.btn {
					width: 200rpx;
					height: 80rpx;
					background: $paw-brand;
					border-radius: 15rpx;
					text-align: center;
					font-size: 31rpx;
					font-weight: 400;
					color: #FFFFFF;
					line-height: 80rpx;
					border: 2rpx solid $paw-brand;
					box-sizing: border-box;
				}

				.btnclose {
					box-sizing: border-box;
					background-color: #FFFFFF;
					border: 2rpx solid #171717;
					color: #171717;
				}
			}
		}

		.zhan-120 {
			height: 120rpx;
		}
	}
</style>

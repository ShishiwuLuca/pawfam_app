<template>
	<view class="publish">
		<GlassNavbar ref="navbar" :title="t('发布动态')" />

		<view class="box">
			<textarea class="box__textarea" :placeholder="t('分享这一刻…')" maxlength="1000" v-model="title"></textarea>
		</view>

		<view class="imgs">
			<view class="imgs__item" v-for="(url, index) in imageList" :key="index">
				<image :src="url" mode="aspectFill" @click="preview(index)"></image>
				<view class="imgs__del" @click="removeImage(index)">×</view>
			</view>
			<view class="imgs__add" v-if="imageList.length < 9" @click="chooseImages">
				<uni-icons type="plusempty" size="28" color="#A8A8A8"></uni-icons>
			</view>
		</view>

		<view class="pets">
			<text class="pets__tit">{{ t('选择宠物') }}</text>
			<view class="pets__list">
				<view
					class="pets__item"
					:class="{ active: petids.includes(item.id) }"
					v-for="item in petList"
					:key="item.id"
					@click="selectPet(item)"
				>
					<image :src="item.img || '/static/logo.png'" mode="aspectFill"></image>
					<text>{{ item.name }}</text>
				</view>
				<view class="pets__add" v-if="!petList.length" @click="goAddPet">
					<text>{{ t('添加宠物') }}</text>
					<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
				</view>
			</view>
		</view>

		<view class="addr" @click="openMapPicker">
			<uni-icons type="location" size="18" color="#1EB3FF"></uni-icons>
			<text class="addr__input" :class="{ placeholder: !address.site }">{{ address.site || t('添加位置（选填）') }}</text>
			<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
		</view>

		<PawMapPicker
			ref="mapPicker"
			:googleKey="googleMapsKey"
			lang="en"
			:lat="address.latitude"
			:lng="address.longitude"
			@confirmAddress="onConfirmAddress"
		/>

		<view class="submit" :class="{ disabled: submitting }" @click="submit">{{ t('立刻发布') }}</view>
	</view>
</template>

<script>
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import PawMapPicker from '@/components/PawMapPicker/PawMapPicker.vue'
	import { announce, getPetList } from '@/services/utils/request.js'
	import { fetchPets, getCachedPets } from '@/stores/session.js'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: { GlassNavbar, PawMapPicker },
		mixins: [i18n],
		data() {
			return {
				title: '',
				imageList: [],
				petList: getCachedPets(),
				petids: [],
				address: {
					site: '',
					longitude: '',
					latitude: ''
				},
				googleMapsKey: config.googleMapsKey || '',
				submitting: false
			}
		},
		onLoad() {
			this.applyCachedLocation()
		},
		onShow() {
			this.loadPets()
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			applyCachedLocation() {
				const cached = uni.getStorageSync('location')
				if (cached && cached.latitude && cached.longitude) {
					this.address.latitude = cached.latitude
					this.address.longitude = cached.longitude
					this.address.site = cached.site || ''
				}
			},
			openMapPicker() {
				this.$refs.mapPicker && this.$refs.mapPicker.open()
			},
			onConfirmAddress(res) {
				const lat = res && res.latlng ? res.latlng.lat : ''
				const lng = res && res.latlng ? res.latlng.lng : ''
				this.address.latitude = lat
				this.address.longitude = lng
				this.address.site = (res && (res.name || res.formatted_address)) || ''
				uni.setStorageSync('location', {
					latitude: lat,
					longitude: lng,
					site: this.address.site
				})
			},
			loadPets() {
				fetchPets().then((list) => {
					this.petList = list || []
				}).catch(() => {
					getPetList().then((res) => {
						if (res.code === 200) this.petList = res.data || []
					})
				})
			},
			goAddPet() {
				uni.navigateTo({ url: '/pages/pet/addPet?type=add' })
			},
			selectPet(item) {
				const idx = this.petids.indexOf(item.id)
				if (idx === -1) this.petids.push(item.id)
				else this.petids.splice(idx, 1)
			},
			preview(index) {
				uni.previewImage({ urls: this.imageList, current: this.imageList[index] })
			},
			removeImage(index) {
				this.imageList.splice(index, 1)
			},
			chooseImages() {
				const remain = 9 - this.imageList.length
				if (remain <= 0) return
				uni.chooseImage({
					count: remain,
					sizeType: ['compressed'],
					success: (res) => {
						const paths = res.tempFilePaths || []
						paths.forEach((path) => this.uploadOne(path))
					}
				})
			},
			uploadOne(filePath) {
				uni.showLoading({ title: this.t('上传中'), mask: true })
				uni.uploadFile({
					url: config.baseurl + '/api/upload',
					filePath,
					name: 'file',
					header: getRequestHeaders(),
					success: (uploadRes) => {
						uni.hideLoading()
						let ret
						try {
							ret = JSON.parse(uploadRes.data)
						} catch (e) {
							uni.showToast({ icon: 'none', title: this.t('上传失败') })
							return
						}
						if (ret.code !== 200 || !ret.data || !ret.data.imgUrl) {
							uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
							return
						}
						this.imageList.push(ret.data.imgUrl)
					},
					fail: () => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('上传失败') })
					}
				})
			},
			submit() {
				if (this.submitting) return
				const title = (this.title || '').trim()
				if (!title && !this.imageList.length) {
					return uni.showToast({ icon: 'none', title: this.t('请输入内容或添加图片') })
				}
				this.submitting = true
				uni.showLoading({ title: this.t('发布中'), mask: true })
				announce({
					title: title || '分享动态',
					content: '*****',
					images: this.imageList.join(','),
					address: this.address.site,
					lng: this.address.longitude,
					lat: this.address.latitude,
					pets: this.petids.join(',')
				}).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ icon: 'none', title: res.msg || this.t('发布失败') })
					}
					uni.showToast({ icon: 'success', title: this.t('发布成功') })
					uni.setStorageSync('community_tab', 1)
					uni.setStorageSync('community_need_refresh', 1)
					setTimeout(() => {
						uni.navigateBack()
					}, 600)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.publish {
		min-height: 100vh;
		background: $paw-bg;
		padding: 24rpx $page-padding-x 80rpx;
		box-sizing: border-box;
	}

	.box {
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;

		&__textarea {
			width: 100%;
			height: 240rpx;
			font-size: 28rpx;
			color: $paw-text;
			line-height: 1.5;
		}
	}

	.imgs {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 24rpx;

		&__item,
		&__add {
			width: 200rpx;
			height: 200rpx;
			border-radius: 20rpx;
			overflow: hidden;
			position: relative;
			background: $paw-white;
		}

		&__item image {
			width: 100%;
			height: 100%;
		}

		&__del {
			position: absolute;
			top: 8rpx;
			right: 8rpx;
			width: 40rpx;
			height: 40rpx;
			border-radius: 50%;
			background: rgba(0, 0, 0, 0.45);
			color: #fff;
			text-align: center;
			line-height: 36rpx;
			font-size: 28rpx;
		}

		&__add {
			display: flex;
			align-items: center;
			justify-content: center;
			border: 2rpx dashed rgba(30, 179, 255, 0.35);
		}
	}

	.pets {
		margin-top: 32rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;
		padding: 28rpx;

		&__tit {
			display: block;
			font-size: 28rpx;
			font-weight: 600;
			color: $paw-text;
			margin-bottom: 20rpx;
		}

		&__list {
			display: flex;
			flex-wrap: wrap;
			gap: 20rpx;
		}

		&__item {
			width: 140rpx;
			display: flex;
			flex-direction: column;
			align-items: center;
			padding: 12rpx;
			border-radius: 20rpx;
			border: 2rpx solid transparent;

			image {
				width: 88rpx;
				height: 88rpx;
				border-radius: 50%;
				background: #eee;
			}

			text {
				margin-top: 8rpx;
				font-size: 22rpx;
				color: $paw-text-secondary;
				max-width: 120rpx;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}

			&.active {
				border-color: $paw-brand;
				background: $paw-brand-tint;
			}
		}

		&__add {
			display: flex;
			align-items: center;
			font-size: 26rpx;
			color: $paw-text-secondary;
			padding: 20rpx 0;
		}
	}

	.addr {
		margin-top: 24rpx;
		display: flex;
		align-items: center;
		padding: 0 28rpx;
		height: 96rpx;
		background: $paw-white;
		border-radius: $paw-radius-xl;
		box-shadow: $paw-shadow-card;

		&__input {
			flex: 1;
			margin: 0 16rpx;
			font-size: 28rpx;
			color: $paw-text;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;

			&.placeholder {
				color: #c0c4cc;
			}
		}
	}

	.submit {
		margin-top: 48rpx;
		@include paw-btn-primary;
		width: 100%;
		border-radius: $paw-radius-pill;

		&.disabled {
			opacity: 0.6;
		}
	}
</style>

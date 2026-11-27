<template>
	<view class="addpet">
		<GlassNavbar
			ref="navbar"
			:title="type === 'edit' ? t('编辑宠物') : t('添加宠物')"
		/>

		<view class="addavater" @click="addImg()">
			<image v-if="fullurl" class="addicon" :src="fullurl" mode="aspectFill"></image>
			<view v-else class="add">
				<image src="../../static/image/index-nav-add.png"></image>
			</view>
		</view>
		<view class="tit titCenter">{{ t('添加宠物头像') }}</view>

		<view class="tit">{{ t('它是一只') }}</view>
		<view class="grid">
			<view class="grid2" v-for="(item,index) in petlist" :key="index">
				<view class="item" :class="petindex==index?'active':''" @click="clickpet(index)">{{ t(item.name) }}</view>
			</view>
		</view>

		<AppInput v-model="name" :label="t('它叫什么')" :placeholder="t('请输入名字')" />

		<AppInput :label="t('所属品种')" @click="openVarietyPicker">
			<view class="app-input__display" :class="{ 'is-placeholder': !variety }">
				{{ displayVariety || t('请选择品种') }}
			</view>
			<template #suffix>
				<uni-icons type="right" size="16" color="#A8A8A8"></uni-icons>
			</template>
		</AppInput>
		<VarietyPicker
			ref="varietyPicker"
			hide-trigger
			v-model="variety"
			v-model:varietyEn="variety_en"
			:petType="petlist[petindex].type"
		/>

		<AppInput :label="t('生日')" @click="openBirthdayPicker">
			<DatePicker
				ref="birthdayPicker"
				hide-trigger
				v-model="date"
				:end="today"
				:title="t('生日')"
			>
				<view class="app-input__display" :class="{ 'is-placeholder': !date }">
					{{ date || t('请选择生日') }}
				</view>
			</DatePicker>
		</AppInput>

		<AppInput v-model="weight" :label="t('体重（kg）')" type="digit" :placeholder="t('请输入体重')" />

		<view class="tit">{{ t('性别') }}</view>
		<view class="grid">
			<view class="grid2" v-for="(item,index) in sexlist" :key="index">
				<view class="item" :class="sexindex==index?'active':''" @click="sexindex=index">{{ t(item.name) }}</view>
			</view>
		</view>

		<view class="tit">{{ t('是否受过训练') }}</view>
		<view class="grid">
			<view class="grid2">
				<view class="item" :class="trained==1?'active':''" @click="trained=1">{{ t('是') }}</view>
			</view>
			<view class="grid2">
				<view class="item" :class="trained==0?'active':''" @click="trained=0">{{ t('否') }}</view>
			</view>
		</view>

		<view class="tit">{{ t('是否绝育？') }}</view>
		<view class="grid">
			<view class="grid2">
				<view class="item" :class="Spayed==1?'active':''" @click="Spayed=1">{{ t('是') }}</view>
			</view>
			<view class="grid2">
				<view class="item" :class="Spayed==0?'active':''" @click="Spayed=0">{{ t('否') }}</view>
			</view>
		</view>

		<view class="tit">{{ t('对孩子是否友好？') }}</view>
		<view class="grid">
			<view class="grid2">
				<view class="item" :class="Frienfly==1?'active':''" @click="Frienfly=1">{{ t('是') }}</view>
			</view>
			<view class="grid2">
				<view class="item" :class="Frienfly==0?'active':''" @click="Frienfly=0">{{ t('否') }}</view>
			</view>
		</view>

		<view class="tit">{{ t('能级') }}</view>
		<view class="grid">
			<view class="grid2" v-for="(item,index) in levellist" :key="index">
				<view class="item" :class="level==index?'active':''" @click="level=index">{{ t(item.name) }}</view>
			</view>
		</view>

		<view class="tit">{{ t('喂养计划') }}</view>
		<view class="grid">
			<view class="grid2" v-for="(item,index) in Feedinglist" :key="index">
				<view class="item" :class="Feeding==index?'active':''" @click="Feeding=index">{{ t(item.name) }}</view>
			</view>
		</view>

		<view class="tit">{{ t('多久可以不管') }}</view>
		<view class="grid">
			<view class="grid2" v-for="(item,index) in alonelist" :key="index">
				<view class="item" :class="alone==index?'active':''" @click="alone=index">{{ t(item.name) }}</view>
			</view>
		</view>

		<view class="tit">{{ t('它的标签') }}</view>
		<AppInput
			v-model="tag"
			:placeholder="t('输入标签后添加')"
			confirm-type="done"
			:action-text="t('添加')"
			@confirm="addtag"
			@action="addtag"
		/>
		<view class="taglist">
			<view class="tag" v-for="(item,index) in taglist" :key="index">
				{{item}}
				<image class="del" src="../../static/image/del2.png" @click="deltag(index)"></image>
			</view>
		</view>

		<view class="btn" v-if="type=='edit'" @click="editpetbtn">{{ t('保存') }}</view>
		<view class="btn btn2" v-if="type=='edit'" @click="delpetbtn">{{ t('移除') }}</view>
		<view class="btn" v-else @click="addpetbtn">{{ t('提交') }}</view>
	</view>
</template>

<script>
	import {
		addPet,
		editPet,
		delPet
	} from '@/services/utils/request.js'
	import config from '@/services/utils/config.js'
	import { getRequestHeaders } from '@/services/utils/http.js'
	import VarietyPicker from '@/components/VarietyPicker/VarietyPicker.vue'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import DatePicker from '@/components/DatePicker/DatePicker.vue'
	import { invalidatePets } from '@/stores/session.js'
	import i18n from '@/locale/mixin.js'

	export default {
		components: {
			VarietyPicker,
			GlassNavbar,
			DatePicker
		},
		mixins: [i18n],
		data() {
			const now = new Date()
			const Y = now.getFullYear()
			const M = now.getMonth() + 1 < 10 ? '0' + (now.getMonth() + 1) : now.getMonth() + 1
			const D = now.getDate() > 9 ? now.getDate() : '0' + now.getDate()
			const today = `${Y}-${M}-${D}`
			return {
				today,
				name: '',
				variety: '',
				variety_en: '',
				weight: '',
				petlist: [
					{ name: '喵星人', type: 1 },
					{ name: '汪星人', type: 2 },
					{ name: '其他', type: 3 }
				],
				sexlist: [
					{ name: '公', type: 1 },
					{ name: '母', type: 2 }
				],
				levellist: [
					{ name: '高' },
					{ name: '适中' },
					{ name: '低' }
				],
				Feedinglist: [
					{ name: '早上' },
					{ name: '一天两次' },
					{ name: '不确定' }
				],
				alonelist: [
					{ name: '< 1 小时' },
					{ name: '1-4 小时' },
					{ name: '4-8 小时' },
					{ name: '不确定' }
				],
				sexindex: 0,
				petindex: 0,
				fullurl: '',
				taglist: [],
				tag: '',
				petId: '',
				type: 'add',
				date: today,
				trained: 1,
				Spayed: 1,
				level: 0,
				Feeding: 0,
				alone: 0,
				Frienfly: 1,
				submitting: false,
			}
		},
		computed: {
			displayVariety() {
				return this.localizedField({ variety: this.variety, varietyEn: this.variety_en, variety_en: this.variety_en }, 'variety')
			}
		},
		onLoad(option) {
			this.type = option.type || 'add'
			if (option.type == 'edit') {
				const petdetail = uni.getStorageSync('petdetail') || {}
				this.name = petdetail.name || ''
				this.weight = petdetail.weight || ''
				this.variety = petdetail.variety || ''
				this.variety_en = petdetail.variety_en ? unescape(petdetail.variety_en) : ''
				this.date = petdetail.birthday || this.today
				this.fullurl = petdetail.img || ''
				this.taglist = petdetail.tag ? String(petdetail.tag).split(',').filter(Boolean) : []
				this.petindex = Math.max(0, Number(petdetail.type) - 1)
				this.sexindex = Math.max(0, Number(petdetail.sex) - 1)
				this.petId = petdetail.id
				this.Spayed = Number(petdetail.is_sterilization ?? 1)
				this.trained = Number(petdetail.is_drill ?? 1)
				this.level = Number(petdetail.energy_level || 0)
				this.Feeding = Number(petdetail.feeding_plan || 0)
				this.alone = Number(petdetail.free_range || 0)
				this.Frienfly = Number(petdetail.is_friend ?? 1)
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		methods: {
			formatDate(date) {
				const Y = date.getFullYear()
				const M = date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1
				const D = date.getDate() > 9 ? date.getDate() : '0' + date.getDate()
				return `${Y}-${M}-${D}`
			},
			goHome() {
				uni.reLaunch({ url: '/pages/index/index' })
			},
			openVarietyPicker() {
				this.$refs.varietyPicker && this.$refs.varietyPicker.open()
			},
			openBirthdayPicker() {
				this.$refs.birthdayPicker && this.$refs.birthdayPicker.open()
			},
			clickpet(index) {
				this.petindex = index
				this.variety = ''
				this.variety_en = ''
			},
			addtag() {
				const val = (this.tag || '').trim()
				if (!val) return
				this.taglist.push(val)
				this.tag = ''
			},
			deltag(index) {
				this.taglist.splice(index, 1)
			},
			buildPayload() {
				return {
					type: this.petlist[this.petindex].type,
					name: this.name,
					variety: this.variety,
					variety_en: this.variety_en,
					birthday: this.date,
					sex: this.sexlist[this.sexindex].type,
					img: this.fullurl,
					tag: this.taglist.length > 0 ? this.taglist.join(',') : '',
					weight: this.weight,
					is_sterilization: this.Spayed,
					is_drill: this.trained,
					energy_level: this.level,
					feeding_plan: this.Feeding,
					free_range: this.alone,
					is_friend: this.Frienfly,
				}
			},
			validate() {
				if (!this.name) {
					uni.showToast({ icon: 'none', title: this.t('请输入名字') })
					return false
				}
				if (!this.date) {
					uni.showToast({ icon: 'none', title: this.t('请选择生日') })
					return false
				}
				return true
			},
			addpetbtn() {
				if (!this.validate() || this.submitting) return
				this.submitting = true
				uni.showLoading({ title: this.t('提交中'), mask: true })
				addPet(this.buildPayload()).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ title: res.msg || this.t('提交失败'), icon: 'none' })
					}
					uni.showToast({ icon: 'success', title: this.t('添加成功') })
					invalidatePets()
					setTimeout(() => this.goHome(), 300)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			},
			editpetbtn() {
				if (!this.validate() || this.submitting) return
				this.submitting = true
				uni.showLoading({ title: this.t('保存中'), mask: true })
				editPet({
					petId: this.petId,
					...this.buildPayload()
				}).then((res) => {
					uni.hideLoading()
					this.submitting = false
					if (res.code !== 200) {
						return uni.showToast({ title: res.msg || this.t('保存失败'), icon: 'none' })
					}
					uni.showToast({ icon: 'none', title: this.t('保存成功') })
					invalidatePets()
					setTimeout(() => this.goHome(), 300)
				}).catch(() => {
					uni.hideLoading()
					this.submitting = false
				})
			},
			delpetbtn() {
				uni.showModal({
					title: this.t('提示'),
					content: this.t('确定移除这只宠物吗？'),
					success: (modalRes) => {
						if (!modalRes.confirm) return
						uni.showLoading({ title: this.t('处理中'), mask: true })
						delPet({ petId: this.petId }).then((res) => {
							uni.hideLoading()
							if (res.code !== 200) {
								return uni.showToast({ title: res.msg || this.t('移除失败'), icon: 'none' })
							}
							uni.showToast({ icon: 'none', title: this.t('移除成功') })
							invalidatePets()
							setTimeout(() => this.goHome(), 300)
						}).catch(() => uni.hideLoading())
					}
				})
			},
			addImg() {
				uni.chooseImage({
					count: 1,
					success: (chooseImageRes) => {
						const tempFilePaths = chooseImageRes.tempFilePaths || []
						if (!tempFilePaths.length) return
						this.uploadFile(tempFilePaths[0])
					}
				})
			},
			uploadFile(filePath) {
				uni.showLoading({ title: this.t('上传中'), mask: true })
				uni.uploadFile({
					url: config.baseurl + '/api/upload',
					filePath,
					name: 'file',
					header: getRequestHeaders(),
					success: (uploadFileRes) => {
						uni.hideLoading()
						let ret = {}
						try {
							ret = JSON.parse(uploadFileRes.data)
						} catch (e) {
							return uni.showToast({ icon: 'none', title: this.t('上传失败') })
						}
						if (ret.code !== 200) {
							return uni.showToast({ icon: 'none', title: ret.msg || this.t('上传失败') })
						}
						this.fullurl = ret.data.imgUrl + '?x-oss-process=image/resize,m_lfit,w_200,h_200/quality,q_65'
					},
					fail: () => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: this.t('上传失败') })
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.addpet {
		min-height: 100vh;
		padding: $page-padding-y $page-padding-x 80rpx;
		background: $paw-bg;
		box-sizing: border-box;

		.tit {
			@include paw-section-title;
			padding: $paw-space-4 0;
			display: flex;
			align-items: center;
		}

		.titCenter {
			justify-content: center;
		}

		.addavater {
			display: flex;
			justify-content: center;

			.addicon {
				width: 152rpx;
				height: 152rpx;
				border-radius: $paw-radius-xl;
				background: $paw-white;
				border: 2rpx solid $paw-border-brand-strong;
			}

			.add {
				width: 152rpx;
				height: 152rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				border-radius: $paw-radius-xl;
				background: rgba(30, 179, 255, 0.16);
				border: 1rpx solid rgba(30, 179, 255, 0.22);
				backdrop-filter: blur(12px);
				-webkit-backdrop-filter: blur(12px);
				box-shadow: 0 6rpx 16rpx rgba(30, 179, 255, 0.12);

				&:active {
					opacity: 0.85;
					transform: scale(0.96);
				}

				image {
					width: 56rpx;
					height: 56rpx;
				}
			}
		}

		.grid {
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
			padding-bottom: $paw-space-2;
		}

		.grid2 {
			position: relative;
			margin-right: $paw-space-4;
			margin-bottom: $paw-space-4;

			.item {
				@include paw-chip;
				min-width: 200rpx;
			}

			.active {
				@include paw-chip-active;
			}
		}

		.taglist {
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;

			.tag {
				background: rgba(30, 179, 255, 0.12);
				line-height: 60rpx;
				padding: 0 $paw-space-5;
				border-radius: $paw-radius-pill;
				font-size: $paw-font-base;
				margin: 0 $paw-space-4 $paw-space-4 0;
				position: relative;
				color: $paw-text;

				.del {
					position: absolute;
					top: -16rpx;
					right: -16rpx;
					width: 36rpx;
					height: 36rpx;
				}
			}
		}

		.btn {
			@include paw-btn-primary;
			width: 100%;
			margin: $paw-space-7 0 0;
		}

		.btn2 {
			@include paw-btn-ghost;
			width: 100%;
			margin-top: $paw-space-5;
			background: $paw-white;
		}

	}
</style>

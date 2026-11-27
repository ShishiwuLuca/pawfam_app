import config from '@/services/utils/config.js'
import { getRequestHeaders } from '@/services/utils/http.js'
import { t } from '@/locale/index.js'

/**
 * 调用相机/相册选图后进入裁剪页
 */
export function takePhoto(type, onSuccess, onError) {
	uni.chooseImage({
		sourceType: ['camera', 'album'],
		count: 1,
		sizeType: ['original', 'compressed'],
		success: (res) => {
			if (res.tempFilePaths && res.tempFilePaths.length > 0) {
				setTimeout(() => {
					uni.navigateTo({
						url: '/pages/ai/imageCrop?img=' + encodeURIComponent(res.tempFilePaths[0]) + '&type=' + type
					})
				}, 200)
				if (onSuccess) onSuccess(res.tempFilePaths[0])
			}
		},
		fail: (error) => {
			uni.showToast({ title: t('相机调用失败'), icon: 'none' })
			if (onError) onError(error)
		}
	})
}

export function chooseFromAlbum(type, onSuccess, onError) {
	uni.chooseImage({
		sourceType: ['album'],
		count: 1,
		sizeType: ['original', 'compressed'],
		success: (res) => {
			if (res.tempFilePaths && res.tempFilePaths.length > 0) {
				setTimeout(() => {
					uni.navigateTo({
						url: '/pages/ai/imageCrop?img=' + encodeURIComponent(res.tempFilePaths[0]) + '&type=' + type
					})
				}, 200)
				if (onSuccess) onSuccess(res.tempFilePaths[0])
			}
		},
		fail: (error) => {
			uni.showToast({ title: t('相册选择失败'), icon: 'none' })
			if (onError) onError(error)
		}
	})
}

/**
 * 上传图片到服务器（带鉴权 + accept-language）
 */
export function uploadImage(filePath, onSuccess, onError) {
	return new Promise((resolve, reject) => {
		uni.showLoading({ title: t('上传中'), mask: true })
		uni.uploadFile({
			url: config.baseurl + '/api/upload',
			filePath,
			name: 'file',
			header: getRequestHeaders(),
			success: (uploadFileRes) => {
				uni.hideLoading()
				try {
					const ret = JSON.parse(uploadFileRes.data)
					if (ret.code === 200 && ret.data && ret.data.imgUrl) {
						uni.showToast({ title: t('上传成功'), icon: 'none' })
						if (onSuccess) onSuccess(ret.data.imgUrl)
						resolve(ret.data.imgUrl)
					} else {
						uni.showToast({ title: ret.msg || t('上传失败'), icon: 'none' })
						const error = new Error('Upload failed')
						if (onError) onError(error)
						reject(error)
					}
				} catch (e) {
					uni.showToast({ title: t('上传错误'), icon: 'none' })
					if (onError) onError(e)
					reject(e)
				}
			},
			fail: (error) => {
				uni.hideLoading()
				uni.showToast({ title: t('上传错误'), icon: 'none' })
				if (onError) onError(error)
				reject(error)
			}
		})
	})
}

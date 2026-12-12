import { requests, getRequestHeaders } from '../utils/http.js'
import config from '../utils/config.js'

export function register(query) {
	return requests('/api/register', query, 'post')
}
export function sendEmall(query) {
	return requests('/api/sendEmall', query, 'post')
}
export function login(query) {
	return requests('/api/login', query, 'post')
}
export function guestLogin(query) {
	return requests('/api/login', query, 'post')
}
export function bindGuest(query) {
	return requests('/api/user/bindGuest', query, 'post')
}
export function userInfo(query) {
	return requests('/api/userInfo', query, 'get')
}
export function setUserName(query) {
	return requests('/api/user/setUserName', query, 'post')
}
export function updateLoginPwd(query) {
	return requests('/api/updateLoginPwd', query, 'post')
}
export function updateDealPwd(query) {
	return requests('/api/updateDealPwd', query, 'post')
}
export function setPhoto(query) {
	return requests('/api/setPhoto', query, 'post')
}
export function getBannerList(query) {
	return requests('/api/getBannerList', query, 'get')
}
export function addUserAddr(query) {
	return requests('/api/addUserAddr', query, 'post')
}
export function delUserAddr(query) {
	return requests('/api/delUserAddr', query, 'post')
}
export function myAddrList(query) {
	return requests('/api/myAddrList', query, 'get')
}
export function getDefaultAddr(query) {
	return requests('/api/getDefaultAddr', query, 'get')
}
export function editUserAddr(query) {
	return requests('/api/editUserAddr', query, 'post')
}
export function sendMessage(query) {
	return requests('/api/sendMessage', query, 'post')
}
export function uploadImg(query) {
	return requests('/api/upload', query, 'post')
}
export function bindPhone(query) {
	return requests('/api/bindPhone', query, 'post')
}
export function signIn(query) {
	return requests('/api/signIn', query, 'post')
}
export function useSignAward(query) {
	return requests('/api/useSignAward', query, 'post')
}
export function signList(query) {
	return requests('/api/signList', query, 'get')
}
export function getIndexPop(query) {
	return requests('/api/getIndexPop', query, 'get')
}
export function ranking(query) {
	return requests('/api/ranking', query, 'get')
}
export function resAccount(query) {
	return requests('/api/resAccount', query, 'get')
}
export function stripeInfo(query) {
	return requests('/api/stripeInfo', query, 'get')
}
/** 钱包：脱敏收款账户信息 */
export function stripePayoutProfile(query) {
	return requests('/api/stripePayoutProfile', query, 'get')
}
export function unbindStripe(query) {
	return requests('/api/unbindStripe', query, 'post')
}
export function withdraw(query) {
	return requests('/api/withdraw', query, 'post')
}
export function withdrawDetails(query) {
	return requests('/api/withdrawDetails', query, 'get')
}
/** 钱包消费记录（AI 扣费等） */
export function consumeDetails(query) {
	return requests('/api/consumeDetails', query, 'get')
}

export function fundRecords(query) {
	return requests('/api/fundRecords', query, 'get')
}
/** App 原生开户：提交个人 KYC + 英国银行卡 */
export function stripeOnboard(query) {
	return requests('/api/stripeOnboard', query, 'post')
}
/** App Embedded 开户：创建账户 + Account Session */
export function stripeEmbedStart(query) {
	return requests('/api/stripeEmbedStart', query, 'post')
}
/** Embedded：刷新 Account Session */
export function stripeAccountSession(query) {
	return requests('/api/stripeAccountSession', query || {}, 'post')
}
/**
 * App 原生开户：证件图上传到 Stripe Files
 * @param {string} filePath 本地临时路径
 * @returns {Promise<string>} Stripe file id
 */
export function stripeIdUpload(filePath) {
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: config.baseurl + '/api/stripeIdUpload',
			filePath,
			name: 'file',
			header: getRequestHeaders(),
			success: (uploadFileRes) => {
				try {
					const ret = JSON.parse(uploadFileRes.data)
					if (ret.code === 200 && ret.data && ret.data.fileId) {
						resolve(ret.data.fileId)
						return
					}
					reject(new Error((ret && ret.msg) || 'upload failed'))
				} catch (e) {
					reject(e)
				}
			},
			fail: (err) => reject(err || new Error('upload failed'))
		})
	})
}
export function getMerchantIdentity(query) {
	return requests('/api/getMerchantIdentity', query, 'get')
}
export function applyMerchant(query) {
	return requests('/api/applyMerchant', query, 'post')
}
export function getUserShop(query) {
	return requests('/api/getUserShop', query, 'get')
}
export function setBgPhoto(query) {
	return requests('/api/setBgPhoto', query, 'post')
}
export function hotUpdate(query) {
	return requests('/api/hotUpdate', query, 'get')
}
export function getMsgCount(query) {
	return requests('/api/getMsgCount', query, 'get')
}
export function alipay(query) {
	return requests('/api/alipay', query, 'post')
}

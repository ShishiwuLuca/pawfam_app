import { requests } from '../utils/http.js'

export function getShopList(query) {
	return requests('/api/getShopList', query, 'get')
}
export function getCateList(query) {
	return requests('/api/getCateList', query, 'get')
}
export function getShopInfo(query) {
	return requests('/api/getShopInfo', query, 'get')
}
export function getTopShop(query) {
	return requests('/api/getTopShop', query, 'get')
}
export function getShopUser(query) {
	return requests('/api/getShopUser', query, 'get')
}
export function getSpecInfo(query) {
	return requests('/api/getSpecInfo', query, 'get')
}
export function addShopCart(query) {
	return requests('/api/addShopCart', query, 'post')
}
export function getShopCart(query) {
	return requests('/api/getShopCart', query, 'get')
}
export function delShopCart(query) {
	return requests('/api/delShopCart', query, 'post')
}
export function cartSelect(query) {
	return requests('/api/cartSelect', query, 'post')
}
export function opShopCart(query) {
	return requests('/api/opShopCart', query, 'post')
}
export function createOrder(query) {
	return requests('/api/createOrder', query, 'post')
}
export function createCartOrder(query) {
	return requests('/api/createCartOrder', query, 'post')
}
export function startPay(query) {
	return requests('/api/startPay', query, 'post')
}

/** AI 费用：Stripe 全额支付并入账（与余额二选一） */
export function startAiFeePay(query) {
	return requests('/api/startAiFeePay', query, 'post')
}

/** 核对钱包 Stripe 入账 */
export function checkWalletPay(query) {
	return requests('/api/checkWalletPay', query, 'get')
}

export function aiPacks(query) {
	return requests('/api/aiPacks', query, 'get')
}

export function startAiPackPay(query) {
	return requests('/api/startAiPackPay', query, 'post')
}

export function checkAiPackPay(query) {
	return requests('/api/checkAiPackPay', query, 'get')
}

export function orderList(query) {
	return requests('/api/orderList', query, 'get')
}

/**
 * 用订单列表核对支付是否已到账（status: 1已支付 / 3已发货 / 4已收货）
 * @param {string|number} orderId startPay / createOrder 返回的订单号
 * @returns {Promise<{ verified: boolean, status: string }>}
 */
export function verifyMallOrderPaid(orderId) {
	const id = orderId != null ? String(orderId) : ''
	if (!id) {
		return Promise.resolve({ verified: false, status: 'missing_order' })
	}
	const matchOrder = (list) => {
		if (!Array.isArray(list)) return false
		return list.some((item) => {
			if (!item) return false
			if (String(item.pay_order_id) === id || String(item.order_id) === id) return true
			if (Array.isArray(item.orders)) {
				return item.orders.some((o) => o && (String(o.order_id) === id || String(o.pay_order_id) === id))
			}
			return false
		})
	}
	const paidStatuses = [1, 3, 4]
	return Promise.all(paidStatuses.map((status) => orderList({ status })))
		.then((results) => {
			for (const res of results) {
				if (res && res.code === 200 && matchOrder(res.data)) {
					return { verified: true, status: 'paid' }
				}
			}
			return orderList({ status: 0 }).then((pendingRes) => {
				if (pendingRes && pendingRes.code === 200 && matchOrder(pendingRes.data)) {
					return { verified: false, status: 'pending' }
				}
				return { verified: false, status: 'unknown' }
			})
		})
		.catch(() => ({ verified: false, status: 'error' }))
}
export function cancelOrder(query) {
	return requests('/api/cancelOrder', query, 'post')
}
export function refundOrder(query) {
	return requests('/api/refundOrder', query, 'post')
}
export function getServiceLink() {
	return requests('/api/serviceLink', {}, 'get')
}
export function endOrder(query) {
	return requests('/api/endOrder', query, 'post')
}
export function shopCommentList(query) {
	return requests('/api/shopCommentList', query, 'get')
}
export function sponsorComment(query) {
	return requests('/api/sponsorComment', query, 'post')
}
export function getPostage(query) {
	return requests('/api/getPostage', query, 'get')
}
export function getCouponList(query) {
	return requests('/api/getCouponList', query, 'get')
}

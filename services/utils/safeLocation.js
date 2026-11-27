/**
 * 定位仅在用户主动打开地图选点时申请（PawMapPicker.open）。
 * 启动页、首页、进页均不得调用 uni.getLocation，避免 App Store 2.5.1 拒审。
 */

export function isAppIos() {
	try {
		const sys = uni.getSystemInfoSync()
		const p = String(sys.platform || sys.osName || '').toLowerCase()
		return p === 'ios'
	} catch (e) {
		return false
	}
}

export function isAppPlus() {
	// #ifdef APP-PLUS
	return true
	// #endif
	// #ifndef APP-PLUS
	return false
	// #endif
}

export function readCachedLocation() {
	try {
		const cached = uni.getStorageSync('location')
		if (cached && cached.latitude && cached.longitude) return cached
	} catch (e) {}
	return null
}

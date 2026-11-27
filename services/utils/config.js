// App / 小程序默认：线上
let baseurl = 'https://api.petplusunova.com'

// 本地联调：电脑局域网 IP（真机 App 不能写 127.0.0.1）
// IP 变了就改这里；测完改回线上可把下方 APP 开关关掉
const USE_LOCAL_API_FOR_APP = false
const LOCAL_API_BASE = 'http://192.168.1.3:8888'

// #ifdef APP-PLUS
if (USE_LOCAL_API_FOR_APP) {
	baseurl = LOCAL_API_BASE
}
// #endif

// #ifdef H5
// H5 开发：同源 /api，由 manifest.json -> h5.devServer.proxy 转发到本机 pete
if (process.env.NODE_ENV === 'development') {
	baseurl = ''
}
// #endif

// Stripe：正式 live；联调改回 test 并使用同账户 pk_test
const stripeMode = 'live'
const stripeKeys = {
	test: 'pk_test_51UIT11QbpVewcJKKpYXcYsuO6XfoXy7O8klCfBXBXHfgbmdOYLv10rvHSJOg99wd4dQIQOU9ep386IScetTwwTas005yNA2DhA',
	live: 'pk_live_51UIT11QbpVewcJKKrnNAab2GITtqxtO1CtRvoXcJLk8Si84tkYNvb3lSlKRjRkBHjTggRARUdkV9lW3N5HrRg7os00eJjXklZD'
}

export default {
	baseurl,
	USE_LOCAL_API_FOR_APP,
	LOCAL_API_BASE,
	/** App 内 WebView 打开的 H5 站点（支付 / 分享等） */
	h5BaseUrl: 'https://h5.petplusunova.com',
	stripeMode,
	stripeKeys,
	get stripePublishableKey() {
		return stripeKeys[stripeMode] || ''
	},
	/** Google Maps（海外选点）；需在 GCP 开通 Maps JS / Geocoding / Places，并限制引用源 */
	googleMapsKey: 'AIzaSyAdS8tc8W0lM-QNlZTM92CyRnEl89FOSwk'
}

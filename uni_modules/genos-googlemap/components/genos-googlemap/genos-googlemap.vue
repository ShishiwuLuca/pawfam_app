<template>
	<!--
		App-Vue/iOS 兼容：
		1) renderjs 桥接常驻（不进 v-if）
		2) 弹层用 v-show，避免反复销毁桥接
		3) 页面侧务必 v-if 延迟挂载本组件，避免进页就编译/挂载 renderjs
	-->
	<view class="gmap-root">
		<view v-show="false" :prop="curPlace" :change:prop="renderScript.moveMap"></view>
		<view v-show="false" :prop="mapInitPayload" :change:prop="renderScript.init"></view>
		<view v-show="false" :prop="searchQueryPayload" :change:prop="renderScript.searchPlaces"></view>
		<view v-show="false" :prop="geocodeQueryPayload" :change:prop="renderScript.reverseGeocode"></view>

		<view class="popup" v-show="show">
			<view class="map">
				<view :id="mapDomId" class="map__canvas"></view>
			</view>
			<view class="box">
				<view class="actions">
					<view class="tools__btn tools__btn--ghost" @click.stop="close">{{ t('取消') }}</view>
					<view class="tools__btn" @click.stop="confirm">{{ t('完成') }}</view>
				</view>
				<view class="label">
					<uni-icons type="search" size="16" color="#b8b8b8"></uni-icons>
					<input
						type="text"
						:placeholder="t('搜索地点')"
						placeholder-style="color:#b8b8b8;"
						v-model="searchAddress"
						confirm-type="search"
						@confirm="onSearchConfirm"
					/>
				</view>
				<view class="lists">
					<radio-group @change="radioChange">
						<label class="list" v-for="(item, index) in list" :key="index" @click="selectIndex(index)">
							<view class="flex-1">
								<text class="name">{{ item.name || item.formatted_address }}</text>
								<view class="info" v-if="item.formatted_address">
									<text>{{ item.formatted_address }}</text>
								</view>
							</view>
							<view class="radio">
								<radio :value="String(index)" :checked="index === current" style="transform:scale(0.7)" />
							</view>
						</label>
					</radio-group>
					<view class="empty" v-if="!list.length">{{ emptyHintText }}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import i18n from '@/locale/mixin.js'

	export default {
		name: 'GenosGooglemap',
		mixins: [i18n],
		props: {
			googleKey: {
				type: String,
				default: ''
			},
			lang: {
				type: String,
				default: 'en'
			},
			lat: {
				type: [String, Number],
				default: ''
			},
			lng: {
				type: [String, Number],
				default: ''
			}
		},
		emits: ['confirmAddress', 'closeAddress'],
		data() {
			return {
				show: false,
				searchAddress: '',
				current: -1,
				list: [],
				curPlace: '',
				searchTimer: null,
				mapReadyTick: 0,
				searchTick: 0,
				geocodeTick: 0,
				pendingSearch: '',
				pendingGeocode: null,
				emptyHintKey: '搜索或选择附近地点',
				lastErrorDetail: '',
				mapDomId: `gmap-${Date.now()}-${Math.floor(Math.random() * 10000)}`
			}
		},
		computed: {
			emptyHintText() {
				const base = this.t(this.emptyHintKey || '搜索或选择附近地点')
				if (this.emptyHintKey === '地图服务异常' && this.lastErrorDetail) {
					return `${base} (${this.lastErrorDetail})`
				}
				return base
			},
			mapInitPayload() {
				return JSON.stringify({
					key: this.googleKey,
					lat: this.lat,
					lng: this.lng,
					lang: this.lang,
					mapDomId: this.mapDomId,
					tick: this.mapReadyTick
				})
			},
			searchQueryPayload() {
				return JSON.stringify({
					query: this.pendingSearch,
					lang: this.lang,
					tick: this.searchTick
				})
			},
			geocodeQueryPayload() {
				const c = this.pendingGeocode || {}
				return JSON.stringify({
					lat: c.lat != null ? c.lat : this.lat,
					lng: c.lng != null ? c.lng : this.lng,
					lang: this.lang,
					tick: this.geocodeTick
				})
			}
		},
		watch: {
			searchAddress(newV) {
				if (this.searchTimer) clearTimeout(this.searchTimer)
				const q = (newV || '').trim()
				if (!q) return
				this.searchTimer = setTimeout(() => {
					this.triggerSearch(q)
				}, 400)
			}
		},
		methods: {
			mapErrorKey(err) {
				const msg = String(err || '')
				if (!msg) return '未找到地点'
				if (/API[_ ]?key|invalid|ApiNotActivated|not activated|PERMISSION_DENIED|permission|denied|REQUEST_DENIED/i.test(msg)) {
					return '地图服务异常'
				}
				if (msg === 'No places found' || msg.includes('ZERO_RESULTS')) return '未找到地点'
				if (msg === 'Maps SDK load failed' || msg.includes('SDK')) return '地图加载失败'
				if (msg === 'Map container missing' || msg === 'Map not ready') return '地图加载失败'
				if (msg === 'Maps key missing') return '地图密钥未配置'
				if (msg.startsWith('Geocode:') || msg.startsWith('Places:')) return '地图服务异常'
				return '地图服务异常'
			},
			seedCenterPlace(center) {
				if (!center || !Number.isFinite(Number(center.lat)) || !Number.isFinite(Number(center.lng))) return
				const lat = Number(center.lat)
				const lng = Number(center.lng)
				const place = {
					name: this.t('地图选点'),
					formatted_address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
					geometry: { location: { lat, lng } }
				}
				this.list = [place]
				this.selectIndex(0)
				this.emptyHintKey = '搜索或选择附近地点'
			},
			onSearchConfirm() {
				const q = (this.searchAddress || '').trim()
				if (q) this.triggerSearch(q)
			},
			triggerSearch(query) {
				this.pendingSearch = query
				this.searchTick += 1
				this.emptyHintKey = '搜索中'
				this.lastErrorDetail = ''
			},
			selectIndex(index) {
				const i = Number(index)
				if (Number.isNaN(i) || !this.list[i]) return
				this.current = i
				this.curPlace = JSON.stringify(this.list[i])
			},
			radioChange(e) {
				this.selectIndex(e.detail.value)
			},
			normalizePlace(place) {
				if (!place) return null
				const loc = place.geometry && place.geometry.location
				if (!loc) return null
				const lat = typeof loc.lat === 'function' ? Number(loc.lat()) : Number(loc.lat)
				const lng = typeof loc.lng === 'function' ? Number(loc.lng()) : Number(loc.lng)
				if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
				let name = place.name || place.formatted_address || ''
				if (name && typeof name === 'object') name = name.text || name.name || ''
				let address = place.formatted_address || name || ''
				if (address && typeof address === 'object') address = address.text || ''
				return {
					name: String(name || address),
					formatted_address: String(address || name),
					geometry: {
						location: { lat, lng }
					}
				}
			},
			applyListFromMap(payload) {
				const results = (payload && payload.results) || []
				const err = payload && payload.error
				const center = payload && payload.center
				const normalized = results.map((r) => this.normalizePlace(r)).filter(Boolean)
				if (normalized.length) {
					this.list = normalized
					this.selectIndex(0)
					this.emptyHintKey = '搜索或选择附近地点'
					this.lastErrorDetail = ''
					return
				}
				// 搜索/逆地理失败时，至少保留地图中心可选，避免无法完成选点
				if (center) {
					this.seedCenterPlace(center)
					if (err) {
						this.lastErrorDetail = String(err).slice(0, 48)
						console.warn('[genos-googlemap]', err)
					}
					return
				}
				if (this.list.length) {
					if (err) {
						this.lastErrorDetail = String(err).slice(0, 48)
						console.warn('[genos-googlemap]', err)
					}
					return
				}
				this.current = -1
				this.curPlace = ''
				this.emptyHintKey = this.mapErrorKey(err || 'No places found')
				this.lastErrorDetail = err ? String(err).slice(0, 48) : ''
				if (err) {
					uni.showToast({ icon: 'none', title: this.t(this.emptyHintKey) })
				}
			},
			onMapReady(payload) {
				if (payload && payload.error) {
					this.emptyHintKey = this.mapErrorKey(payload.error)
					this.lastErrorDetail = String(payload.error).slice(0, 48)
					uni.showToast({ icon: 'none', title: this.t(this.emptyHintKey) })
					return
				}
				const center = payload && payload.center
				if (center) {
					this.seedCenterPlace(center)
					this.pendingGeocode = { lat: center.lat, lng: center.lng }
					this.geocodeTick += 1
				} else {
					this.emptyHintKey = '搜索或选择附近地点'
				}
			},
			readLatLng(place) {
				const loc = place && place.geometry && place.geometry.location
				if (!loc) return null
				const lat = typeof loc.lat === 'function' ? Number(loc.lat()) : Number(loc.lat)
				const lng = typeof loc.lng === 'function' ? Number(loc.lng()) : Number(loc.lng)
				if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
				return { lat, lng }
			},
			confirm() {
				let place = null
				if (this.curPlace) {
					try {
						place = JSON.parse(this.curPlace)
					} catch (e) {
						place = null
					}
				}
				if (!place && this.current >= 0) {
					place = this.list[this.current]
				}
				if (!place) {
					return uni.showToast({ icon: 'none', title: this.t('请选择地点') })
				}
				const latlng = this.readLatLng(place)
				if (!latlng) {
					return uni.showToast({ icon: 'none', title: this.t('坐标无效') })
				}
				this.$emit('confirmAddress', {
					latlng,
					name: place.name || place.formatted_address || '',
					formatted_address: place.formatted_address || ''
				})
				this.show = false
			},
			close() {
				this.$emit('closeAddress')
				this.show = false
			},
			open() {
				// 无 key 也允许打开（避免误报 Maps key not configured）；业务请改用 PawMapPicker
				this.searchAddress = ''
				this.pendingSearch = ''
				this.pendingGeocode = null
				this.current = -1
				this.curPlace = ''
				this.list = []
				this.lastErrorDetail = ''
				this.emptyHintKey = '地图加载中'
				this.show = true
				this.$nextTick(() => {
					setTimeout(() => {
						this.mapReadyTick += 1
					}, 80)
				})
			}
		}
	}
</script>

<script module="renderScript" lang="renderjs">
	export default {
		data() {
			return {
				map: null,
				marker: null,
				geocoder: null,
				Place: null,
				MapCtor: null,
				MarkerCtor: null,
				key: null,
				mapDomId: 'gmap',
				sdkLoading: false,
				libsReady: false
			}
		},
		methods: {
			ownerCall(method, data) {
				if (this.$ownerInstance && typeof this.$ownerInstance.callMethod === 'function') {
					this.$ownerInstance.callMethod(method, data)
				}
			},
			plainFromPlaces(places) {
				return (places || []).map((p) => {
					const loc = p.location || (p.geometry && p.geometry.location)
					const lat = loc ? (typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat)) : null
					const lng = loc ? (typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng)) : null
					let name = p.displayName || p.name || ''
					if (name && typeof name === 'object') name = name.text || name.name || ''
					let address = p.formattedAddress || p.formatted_address || name || ''
					if (address && typeof address === 'object') address = address.text || ''
					return {
						name: String(name || address),
						formatted_address: String(address || name),
						geometry: {
							location: { lat, lng }
						}
					}
				}).filter((r) => Number.isFinite(r.geometry.location.lat) && Number.isFinite(r.geometry.location.lng))
			},
			errText(e, status) {
				if (status && status !== 'OK') return String(status)
				if (!e) return 'UNKNOWN'
				if (typeof e === 'string') return e
				return e.message || e.status || e.code || e.name || JSON.stringify(e).slice(0, 80)
			},
			mapCenter() {
				if (this.map && typeof this.map.getCenter === 'function') {
					const c = this.map.getCenter()
					if (c) {
						return {
							lat: typeof c.lat === 'function' ? c.lat() : Number(c.lat),
							lng: typeof c.lng === 'function' ? c.lng() : Number(c.lng)
						}
					}
				}
				return null
			},
			geocodePromise(request) {
				return new Promise((resolve) => {
					if (!this.geocoder && this.GeocoderCtor) {
						this.geocoder = new this.GeocoderCtor()
					}
					if (!this.geocoder) {
						resolve({ results: [], status: 'NO_GEOCODER' })
						return
					}
					this.geocoder.geocode(request, (results, status) => {
						resolve({ results: results || [], status })
					})
				})
			},
			plainFromGeocode(results) {
				return (results || []).map((r) => {
					const loc = r.geometry && r.geometry.location
					const lat = loc ? (typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat)) : null
					const lng = loc ? (typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng)) : null
					return {
						name: r.formatted_address || '',
						formatted_address: r.formatted_address || '',
						geometry: {
							location: { lat, lng }
						}
					}
				}).filter((r) => Number.isFinite(r.geometry.location.lat) && Number.isFinite(r.geometry.location.lng))
			},
			isBootstrapReady() {
				return !!(window.google && window.google.maps && typeof window.google.maps.importLibrary === 'function')
			},
			async ensureLibraries() {
				if (this.libsReady && this.MapCtor && this.Place) return true
				if (!this.isBootstrapReady()) return false
				const mapsLib = await google.maps.importLibrary('maps')
				const placesLib = await google.maps.importLibrary('places')
				this.MapCtor = mapsLib.Map
				this.MarkerCtor = mapsLib.Marker
				this.Place = placesLib.Place
				try {
					const geoLib = await google.maps.importLibrary('geocoding')
					this.GeocoderCtor = geoLib.Geocoder
				} catch (e) {
					this.GeocoderCtor = google.maps.Geocoder
				}
				this.libsReady = true
				return true
			},
			waitBootstrap(cb, timeoutMs) {
				if (this.isBootstrapReady()) {
					cb()
					return
				}
				const started = Date.now()
				const limit = timeoutMs || 15000
				const timer = setInterval(() => {
					if (this.isBootstrapReady()) {
						clearInterval(timer)
						cb()
						return
					}
					if (Date.now() - started > limit) {
						clearInterval(timer)
						this.ownerCall('onMapReady', { error: 'Maps SDK load failed' })
					}
				}, 50)
			},
			loadSdk(key, cb) {
				const boot = () => {
					this.ensureLibraries()
						.then((ok) => {
							if (!ok) {
								this.ownerCall('onMapReady', { error: 'Maps SDK load failed' })
								return
							}
							cb()
						})
						.catch(() => {
							this.ownerCall('onMapReady', { error: 'Maps SDK load failed' })
						})
				}
				if (this.isBootstrapReady()) {
					boot()
					return
				}
				const existing = document.getElementById('gmap-sdk')
				if (existing) {
					this.waitBootstrap(boot)
					return
				}
				if (this.sdkLoading) {
					this.waitBootstrap(boot)
					return
				}
				this.sdkLoading = true
				const script = document.createElement('script')
				script.id = 'gmap-sdk'
				script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async`
				script.async = true
				script.defer = true
				script.onload = () => {
					this.sdkLoading = false
					this.waitBootstrap(boot)
				}
				script.onerror = () => {
					this.sdkLoading = false
					this.ownerCall('onMapReady', { error: 'Maps SDK load failed' })
				}
				document.head.appendChild(script)
			},
			waitForMapEl(cb, tries) {
				const left = tries == null ? 80 : tries
				const el = document.getElementById(this.mapDomId)
				if (el && el.clientWidth > 0) {
					cb(el)
					return
				}
				if (left <= 0) {
					// 最后一次：即使宽高为 0 也尝试（部分 iOS WebView 隐藏态宽高异常）
					const fallbackEl = document.getElementById(this.mapDomId)
					if (fallbackEl) {
						cb(fallbackEl)
						return
					}
					this.ownerCall('onMapReady', { error: 'Map container missing' })
					return
				}
				setTimeout(() => this.waitForMapEl(cb, left - 1), 50)
			},
			init(newValue) {
				if (!newValue) return
				let payload = {}
				try {
					payload = typeof newValue === 'string' ? JSON.parse(newValue) : newValue
				} catch (e) {
					return
				}
				if (!payload.key || !payload.tick) return
				this.key = payload.key
				this.mapDomId = payload.mapDomId || 'gmap'
				// App WebView 上 v-if 展开后 DOM 可能晚于 change 回调，需重试找容器
				this.loadSdk(this.key, () => {
					this.waitForMapEl(() => this.handleMap(payload.lat, payload.lng, payload.lang))
				})
			},
			handleMap(lat, lng, lang) {
				const el = document.getElementById(this.mapDomId)
				if (!el || !this.MapCtor) {
					this.ownerCall('onMapReady', { error: 'Map container missing' })
					return
				}
				const fallback = { lat: 51.5074, lng: -0.1278 }
				const apply = (center) => {
					try {
						const MarkerCtor = this.MarkerCtor || (window.google && google.maps && google.maps.Marker)
						this.map = new this.MapCtor(el, {
							zoom: 14,
							center,
							disableDefaultUI: true,
							zoomControl: true
						})
						if (MarkerCtor) {
							this.marker = new MarkerCtor({
								position: center,
								map: this.map
							})
						}
						if (this.GeocoderCtor) {
							this.geocoder = new this.GeocoderCtor()
						} else if (window.google && google.maps && google.maps.Geocoder) {
							this.geocoder = new google.maps.Geocoder()
						}
						this.ownerCall('onMapReady', { ok: true, center })
					} catch (e) {
						this.ownerCall('onMapReady', { error: this.errText(e) || 'Maps SDK load failed' })
					}
				}
				const propLat = Number(lat)
				const propLng = Number(lng)
				if (propLat && propLng) {
					apply({ lat: propLat, lng: propLng })
					return
				}
				// App：优先依赖逻辑层 uni.getLocation 传入的 lat/lng；
				// WebView 内 navigator.geolocation 在 iOS/Android 权限与 referrer 上更不稳定
				const isAppWebView = typeof window !== 'undefined' && (
					!!window.plus ||
					/Html5Plus|uni-app/i.test(navigator.userAgent || '')
				)
				if (isAppWebView || !navigator.geolocation) {
					apply(fallback)
					return
				}
				const insecure = location.protocol === 'http:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1'
				if (insecure) {
					apply(fallback)
					return
				}
				navigator.geolocation.getCurrentPosition(
					(position) => {
						apply({
							lat: position.coords.latitude,
							lng: position.coords.longitude
						})
					},
					() => apply(fallback),
					{ timeout: 5000, maximumAge: 60000 }
				)
			},
			reverseGeocode(newValue) {
				if (!newValue) return
				let payload = {}
				try {
					payload = typeof newValue === 'string' ? JSON.parse(newValue) : newValue
				} catch (e) {
					return
				}
				if (!payload.tick) return
				const lat = Number(payload.lat)
				const lng = Number(payload.lng)
				if (!lat || !lng) return
				const center = { lat, lng }
				const run = async () => {
					try {
						const geo = await this.geocodePromise({
							location: center,
							language: payload.lang || 'en'
						})
						if (geo.status === 'OK' && geo.results.length) {
							this.ownerCall('applyListFromMap', {
								results: this.plainFromGeocode(geo.results),
								center
							})
							return
						}
						// Geocoding 失败时再试 Places New Nearby
						if (this.Place && typeof this.Place.searchNearby === 'function') {
							try {
								const { places } = await this.Place.searchNearby({
									fields: ['displayName', 'formattedAddress', 'location'],
									locationRestriction: {
										center,
										radius: 1000
									},
									includedPrimaryTypes: ['point_of_interest'],
									maxResultCount: 12,
									language: payload.lang || 'en'
								})
								if (places && places.length) {
									this.ownerCall('applyListFromMap', {
										results: this.plainFromPlaces(places),
										center
									})
									return
								}
							} catch (placeErr) {
								console.warn('[genos-googlemap] nearby', placeErr)
							}
						}
						this.ownerCall('applyListFromMap', {
							results: [],
							center,
							error: geo.status && geo.status !== 'OK' ? `Geocode:${geo.status}` : 'No places found'
						})
					} catch (e) {
						this.ownerCall('applyListFromMap', {
							results: [],
							center,
							error: this.errText(e)
						})
					}
				}
				if (this.libsReady) {
					run()
				} else if (this.key) {
					this.loadSdk(this.key, run)
				}
			},
			searchPlaces(newValue) {
				if (!newValue) return
				let payload = {}
				try {
					payload = typeof newValue === 'string' ? JSON.parse(newValue) : newValue
				} catch (e) {
					return
				}
				const query = (payload.query || '').trim()
				if (!query || !payload.tick) return
				const run = async () => {
					const center = this.mapCenter()
					try {
						// 1) 优先 Geocoding（多数项目已开通，且不依赖 Places New）
						const geo = await this.geocodePromise({
							address: query,
							language: payload.lang || 'en'
						})
						if (geo.status === 'OK' && geo.results.length) {
							this.ownerCall('applyListFromMap', {
								results: this.plainFromGeocode(geo.results),
								center
							})
							return
						}
						// 2) Places API (New) Text Search
						if (this.Place && typeof this.Place.searchByText === 'function') {
							try {
								const request = {
									textQuery: query,
									fields: ['displayName', 'formattedAddress', 'location'],
									language: payload.lang || 'en',
									maxResultCount: 12
								}
								if (center) request.locationBias = center
								const { places } = await this.Place.searchByText(request)
								if (places && places.length) {
									this.ownerCall('applyListFromMap', {
										results: this.plainFromPlaces(places),
										center
									})
									return
								}
							} catch (placeErr) {
								console.warn('[genos-googlemap] searchByText', placeErr)
								this.ownerCall('applyListFromMap', {
									results: [],
									center,
									error: this.errText(placeErr, geo.status)
								})
								return
							}
						}
						this.ownerCall('applyListFromMap', {
							results: [],
							center,
							error: geo.status && geo.status !== 'OK' ? `Geocode:${geo.status}` : 'No places found'
						})
					} catch (e) {
						this.ownerCall('applyListFromMap', {
							results: [],
							center,
							error: this.errText(e)
						})
					}
				}
				if (this.libsReady) {
					run()
				} else if (this.key) {
					this.loadSdk(this.key, run)
				} else {
					this.ownerCall('applyListFromMap', { results: [], error: 'Maps key missing' })
				}
			},
			moveMap(newValue) {
				if (!newValue || !this.MapCtor) return
				let curPlace
				try {
					curPlace = JSON.parse(newValue)
				} catch (e) {
					return
				}
				const loc = curPlace.geometry && curPlace.geometry.location
				if (!loc) return
				const center = {
					lat: typeof loc.lat === 'function' ? Number(loc.lat()) : Number(loc.lat),
					lng: typeof loc.lng === 'function' ? Number(loc.lng()) : Number(loc.lng)
				}
				if (!Number.isFinite(center.lat) || !Number.isFinite(center.lng)) return
				const el = document.getElementById(this.mapDomId)
				if (!el) return
				if (this.map && this.marker) {
					this.map.setCenter(center)
					this.marker.setPosition(center)
					return
				}
				this.map = new this.MapCtor(el, {
					zoom: 15,
					center,
					disableDefaultUI: true,
					zoomControl: true
				})
				this.marker = new this.MarkerCtor({
					position: center,
					map: this.map
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.gmap-root {
		/* 不占文档流；fixed 弹层相对于视口定位 */
	}

	.popup {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 2000;
		background: #fff;
	}

	.map {
		position: relative;
		height: 40vh;

		&__canvas {
			width: 100%;
			height: 100%;
		}
	}

	.box {
		padding: 16rpx 24rpx 24rpx;
		box-sizing: border-box;
		height: 60vh;
		background: #f7fbff;
		position: relative;
		z-index: 20;
	}

	.actions {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
		margin-bottom: 16rpx;
	}

	.tools__btn {
		min-width: 160rpx;
		height: 68rpx;
		padding: 0 28rpx;
		line-height: 68rpx;
		text-align: center;
		border-radius: 999rpx;
		background: #1eb3ff;
		color: #fff;
		font-size: 28rpx;
		font-weight: 600;

		&--ghost {
			background: #fff;
			color: #2e373f;
			border: 1rpx solid rgba(0, 0, 0, 0.08);
		}
	}

	.label {
		display: flex;
		align-items: center;
		gap: 12rpx;
		background: #fff;
		padding: 0 20rpx;
		border-radius: 16rpx;
		border: 1rpx solid rgba(30, 179, 255, 0.12);

		input {
			flex: 1;
			height: 72rpx;
			font-size: 28rpx;
		}
	}

	.lists {
		overflow: auto;
		height: calc(100% - 180rpx);
		margin-top: 16rpx;
	}

	.list {
		padding: 22rpx 8rpx;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
		display: flex;
		align-items: center;
		gap: 12rpx;

		.flex-1 {
			flex: 1;
			min-width: 0;
		}

		.name {
			font-size: 28rpx;
			color: #12181d;
			font-weight: 600;
		}

		.info {
			margin-top: 8rpx;
			color: #8a8a8a;
			font-size: 24rpx;
		}
	}

	.empty {
		padding: 48rpx 0;
		text-align: center;
		color: #8a8a8a;
		font-size: 26rpx;
	}
</style>

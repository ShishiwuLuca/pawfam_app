<template>
	<!-- H5：Vue 壳 + 本页 Leaflet DOM（仅 open 后挂载） -->
	<!-- #ifdef H5 -->
	<view v-if="visible" class="paw-map">
		<view class="paw-map__bar">
			<view class="paw-map__btn paw-map__btn--ghost" @click="close">{{ t('取消') }}</view>
			<text class="paw-map__title">{{ t('选择位置') }}</text>
			<view class="paw-map__btn" @click="confirm">{{ t('完成') }}</view>
		</view>

		<view class="paw-map__search">
			<uni-icons type="search" size="16" color="#b8b8b8"></uni-icons>
			<input
				class="paw-map__input"
				type="text"
				:placeholder="t('搜索地点')"
				placeholder-style="color:#b8b8b8;"
				confirm-type="search"
				v-model="keyword"
				@confirm="searchNow"
			/>
			<text v-if="keyword" class="paw-map__clear" @click="clearSearch">{{ t('清除') }}</text>
		</view>

		<view class="paw-map__map-wrap">
			<view :id="h5MapId" class="paw-map__map paw-map__map--h5"></view>
			<view class="paw-map__cross" v-if="!selectedFromList">
				<view class="paw-map__cross-pin"></view>
			</view>
		</view>

		<view class="paw-map__panel">
			<view v-if="loading" class="paw-map__hint">{{ t('地图加载中') }}</view>
			<view v-else-if="!list.length" class="paw-map__hint">{{ emptyText }}</view>
			<scroll-view v-else scroll-y class="paw-map__list">
				<view
					v-for="(item, index) in list"
					:key="index"
					class="paw-map__item"
					:class="{ active: index === current }"
					@click="selectItem(index)"
				>
					<view class="paw-map__item-main">
						<text class="paw-map__name">{{ item.name }}</text>
						<text class="paw-map__addr">{{ item.formatted_address }}</text>
					</view>
					<view class="paw-map__radio" :class="{ on: index === current }"></view>
				</view>
			</scroll-view>
		</view>
	</view>
	<!-- #endif -->

	<!-- App：全屏 WebView + Leaflet HTML（不依赖原生 Maps 模块；仅 open 后创建） -->
	<!-- #ifdef APP-PLUS -->
	<web-view
		v-if="visible"
		:src="appMapUrl"
		@message="onAppMapMessage"
	></web-view>
	<!-- #endif -->
</template>

<script>
	import i18n from '@/locale/mixin.js'
	import config from '@/services/utils/config.js'

	const FALLBACK = { lat: 51.5074, lng: -0.1278 }
	const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
	const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
	const RESULT_KEY = 'PAW_MAP_PICK_RESULT'

	function toNum(v) {
		const n = Number(v)
		return Number.isFinite(n) ? n : NaN
	}

	function shortCoord(lat, lng) {
		return `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`
	}

	function httpGet(url, header, timeout) {
		return new Promise((resolve, reject) => {
			uni.request({
				url,
				method: 'GET',
				header: header || {},
				timeout: timeout || 10000,
				success: (res) => {
					if (res.statusCode >= 200 && res.statusCode < 300) {
						resolve(res.data)
						return
					}
					reject(new Error(`HTTP ${res.statusCode}`))
				},
				fail: (err) => {
					reject(new Error((err && err.errMsg) || 'network error'))
				}
			})
		})
	}

	function loadCss(href) {
		return new Promise((resolve) => {
			// #ifdef H5
			if (typeof document === 'undefined') {
				resolve()
				return
			}
			if (document.querySelector(`link[href="${href}"]`)) {
				resolve()
				return
			}
			const link = document.createElement('link')
			link.rel = 'stylesheet'
			link.href = href
			link.onload = () => resolve()
			link.onerror = () => resolve()
			document.head.appendChild(link)
			// #endif
			// #ifndef H5
			resolve()
			// #endif
		})
	}

	function loadScript(src) {
		return new Promise((resolve, reject) => {
			// #ifdef H5
			if (typeof document === 'undefined') {
				reject(new Error('no document'))
				return
			}
			if (window.L) {
				resolve(window.L)
				return
			}
			const existed = document.querySelector(`script[src="${src}"]`)
			if (existed) {
				const timer = setInterval(() => {
					if (window.L) {
						clearInterval(timer)
						resolve(window.L)
					}
				}, 50)
				setTimeout(() => {
					clearInterval(timer)
					if (window.L) resolve(window.L)
					else reject(new Error('Leaflet timeout'))
				}, 10000)
				return
			}
			const script = document.createElement('script')
			script.src = src
			script.async = true
			script.onload = () => resolve(window.L)
			script.onerror = () => reject(new Error('Leaflet load failed'))
			document.head.appendChild(script)
			// #endif
			// #ifndef H5
			reject(new Error('not h5'))
			// #endif
		})
	}

	export default {
		name: 'PawMapPicker',
		mixins: [i18n],
		props: {
			googleKey: { type: String, default: '' },
			lang: { type: String, default: 'en' },
			lat: { type: [String, Number], default: '' },
			lng: { type: [String, Number], default: '' }
		},
		emits: ['confirmAddress', 'closeAddress'],
		data() {
			return {
				visible: false,
				loading: false,
				keyword: '',
				searchTimer: null,
				regionTimer: null,
				scale: 15,
				center: { ...FALLBACK },
				list: [],
				current: -1,
				selectedFromList: false,
				emptyHint: '搜索或选择附近地点',
				lastError: '',
				geocodeSeq: 0,
				h5MapId: `paw-h5-map-${Date.now()}`,
				appMapUrl: '',
				_leafletMap: null,
				_ignoreMove: false,
				_resultPoll: null
			}
		},
		computed: {
			mapsKey() {
				return (this.googleKey || (config && config.googleMapsKey) || '').trim()
			},
			emptyText() {
				const base = this.t(this.emptyHint)
				return this.lastError ? `${base} (${this.lastError})` : base
			},
			isH5() {
				// #ifdef H5
				return true
				// #endif
				// #ifndef H5
				return false
				// #endif
			}
		},
		watch: {
			keyword(v) {
				if (!this.isH5) return
				if (this.searchTimer) clearTimeout(this.searchTimer)
				const q = (v || '').trim()
				if (!q) return
				this.searchTimer = setTimeout(() => this.searchNow(), 450)
			},
			visible(v) {
				if (v && this.isH5) {
					this.$nextTick(() => this.initH5Map())
				}
				if (!v) {
					this.destroyH5Map()
					this.stopResultPoll()
				}
			}
		},
		beforeUnmount() {
			this.clearTimers()
			this.destroyH5Map()
			this.stopResultPoll()
		},
		// #ifdef VUE2
		beforeDestroy() {
			this.clearTimers()
			this.destroyH5Map()
			this.stopResultPoll()
		},
		// #endif
		methods: {
			clearTimers() {
				if (this.searchTimer) clearTimeout(this.searchTimer)
				if (this.regionTimer) clearTimeout(this.regionTimer)
				this.searchTimer = null
				this.regionTimer = null
			},
			clearSearch() {
				this.keyword = ''
			},
			stopResultPoll() {
				if (this._resultPoll) {
					clearInterval(this._resultPoll)
					this._resultPoll = null
				}
			},
			resolveStartCenter() {
				const lat = toNum(this.lat)
				const lng = toNum(this.lng)
				if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
					return { lat, lng }
				}
				try {
					const cached = uni.getStorageSync('location')
					const cLat = toNum(cached && cached.latitude)
					const cLng = toNum(cached && cached.longitude)
					if (Number.isFinite(cLat) && Number.isFinite(cLng) && cLat && cLng) {
						return { lat: cLat, lng: cLng }
					}
				} catch (e) {}
				return null
			},
			buildAppMapUrl(center) {
				const lang = this.lang || 'en'
				const lat = center && center.lat != null ? center.lat : FALLBACK.lat
				const lng = center && center.lng != null ? center.lng : FALLBACK.lng
				const q = `lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&lang=${encodeURIComponent(lang)}&t=${Date.now()}`
				return `/static/html/paw-map-leaflet.html?${q}`
			},
			open() {
				const start = this.resolveStartCenter()
				const center = start || { ...FALLBACK }
				this.center = center
				this.keyword = ''
				this.list = []
				this.current = -1
				this.selectedFromList = false
				this.lastError = ''
				this.emptyHint = '搜索或选择附近地点'

				// #ifdef APP-PLUS
				try {
					uni.removeStorageSync(RESULT_KEY)
				} catch (e) {}
				// #endif

				const afterCenter = () => {
					// #ifdef APP-PLUS
					this.appMapUrl = this.buildAppMapUrl(this.center)
					this.visible = true
					this.startResultPoll()
					return
					// #endif
					// #ifdef H5
					this.seedCenter(this.center.lat, this.center.lng)
					this.visible = true
					this.reverseGeocode(this.center.lat, this.center.lng)
					// #endif
				}

				if (start) {
					afterCenter()
					return
				}

				this.loading = true
				uni.getLocation({
					type: 'wgs84',
					success: (res) => {
						this.center = { lat: res.latitude, lng: res.longitude }
						try {
							uni.setStorageSync('location', {
								latitude: res.latitude,
								longitude: res.longitude,
								site: ''
							})
						} catch (e) {}
						afterCenter()
					},
					fail: () => {
						this.center = { ...FALLBACK }
						afterCenter()
					}
				})
			},
			startResultPoll() {
				// App：部分机型 web-view @message 不稳定，用 storage 兜底
				this.stopResultPoll()
				this._resultPoll = setInterval(() => {
					try {
						const raw = uni.getStorageSync(RESULT_KEY)
						if (!raw) return
						uni.removeStorageSync(RESULT_KEY)
						const data = typeof raw === 'string' ? JSON.parse(raw) : raw
						this.handlePickResult(data)
					} catch (e) {}
				}, 400)
			},
			onAppMapMessage(e) {
				const arr = (e && e.detail && e.detail.data) || []
				const last = Array.isArray(arr) ? arr[arr.length - 1] : arr
				this.handlePickResult(last)
			},
			handlePickResult(data) {
				if (!data || !data.action) return
				if (data.action === 'cancel') {
					this.close()
					return
				}
				if (data.action === 'confirm') {
					const lat = toNum(data.lat)
					const lng = toNum(data.lng)
					if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
						this.close()
						return
					}
					this.$emit('confirmAddress', {
						latlng: { lat, lng },
						name: data.name || data.formatted_address || '',
						formatted_address: data.formatted_address || data.name || ''
					})
					this.visible = false
					this.stopResultPoll()
					this.clearTimers()
				}
			},
			close() {
				this.visible = false
				this.clearTimers()
				this.destroyH5Map()
				this.stopResultPoll()
				this.$emit('closeAddress')
			},
			confirm() {
				// 仅 H5 Vue 壳使用
				const item = this.current >= 0 ? this.list[this.current] : null
				if (!item) {
					if (this.center && this.center.lat && this.center.lng) {
						this.$emit('confirmAddress', {
							latlng: { lat: this.center.lat, lng: this.center.lng },
							name: this.t('地图选点'),
							formatted_address: shortCoord(this.center.lat, this.center.lng)
						})
						this.visible = false
						this.clearTimers()
						this.destroyH5Map()
						return
					}
					return uni.showToast({ icon: 'none', title: this.t('请选择地点') })
				}
				this.$emit('confirmAddress', {
					latlng: { lat: item.lat, lng: item.lng },
					name: item.name || item.formatted_address || '',
					formatted_address: item.formatted_address || item.name || ''
				})
				this.visible = false
				this.clearTimers()
				this.destroyH5Map()
			},
			selectItem(index) {
				const item = this.list[index]
				if (!item) return
				this.current = index
				this.selectedFromList = true
				this.center = { lat: item.lat, lng: item.lng }
				this.syncMapToCenter(true)
			},
			syncMapToCenter(animate) {
				if (!this._leafletMap) return
				this._ignoreMove = true
				const zoom = this._leafletMap.getZoom ? this._leafletMap.getZoom() : 15
				if (animate) this._leafletMap.flyTo([this.center.lat, this.center.lng], zoom)
				else this._leafletMap.setView([this.center.lat, this.center.lng], zoom)
				setTimeout(() => {
					this._ignoreMove = false
				}, 400)
			},
			destroyH5Map() {
				// #ifdef H5
				try {
					if (this._leafletMap) {
						this._leafletMap.off()
						this._leafletMap.remove()
					}
				} catch (e) {}
				this._leafletMap = null
				// #endif
			},
			initH5Map() {
				// #ifdef H5
				if (!this.visible) return
				loadCss(LEAFLET_CSS)
					.then(() => loadScript(LEAFLET_JS))
					.then((L) => {
						if (!this.visible || !L) return
						const el = document.getElementById(this.h5MapId)
						if (!el) {
							setTimeout(() => this.initH5Map(), 80)
							return
						}
						this.destroyH5Map()
						this._leafletMap = L.map(el, {
							zoomControl: true,
							attributionControl: true
						}).setView([this.center.lat, this.center.lng], this.scale || 15)

						L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
							maxZoom: 19,
							attribution: '&copy; OpenStreetMap'
						}).addTo(this._leafletMap)

						this._leafletMap.on('moveend', () => {
							if (this._ignoreMove || this.selectedFromList) return
							if (this.regionTimer) clearTimeout(this.regionTimer)
							this.regionTimer = setTimeout(() => {
								const c = this._leafletMap.getCenter()
								this.center = { lat: c.lat, lng: c.lng }
								this.seedCenter(c.lat, c.lng)
								this.reverseGeocode(c.lat, c.lng)
							}, 350)
						})

						this._leafletMap.on('click', (e) => {
							const lat = e.latlng.lat
							const lng = e.latlng.lng
							this.selectedFromList = false
							this.center = { lat, lng }
							this.seedCenter(lat, lng)
							this.reverseGeocode(lat, lng)
							this.syncMapToCenter(false)
						})

						setTimeout(() => {
							try {
								this._leafletMap.invalidateSize()
							} catch (e) {}
						}, 120)
					})
					.catch((err) => {
						console.warn('[PawMapPicker] H5 map init', err)
						uni.showToast({ icon: 'none', title: this.t('地图加载失败') })
					})
				// #endif
			},
			seedCenter(lat, lng, name) {
				const place = {
					name: name || this.t('地图选点'),
					formatted_address: name || shortCoord(lat, lng),
					lat,
					lng
				}
				this.list = [place]
				this.current = 0
				this.loading = false
				this.emptyHint = '搜索或选择附近地点'
			},
			normalizeGoogleResults(results) {
				return (results || []).map((r) => {
					const loc = r.geometry && r.geometry.location
					const lat = toNum(loc && (typeof loc.lat === 'function' ? loc.lat() : loc.lat))
					const lng = toNum(loc && (typeof loc.lng === 'function' ? loc.lng() : loc.lng))
					if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
					const name = r.name || (r.address_components && r.address_components[0] && r.address_components[0].long_name) || r.formatted_address || ''
					return {
						name: String(name || r.formatted_address || shortCoord(lat, lng)),
						formatted_address: String(r.formatted_address || name || shortCoord(lat, lng)),
						lat,
						lng
					}
				}).filter(Boolean)
			},
			applyRows(rows, preferCenter) {
				if (!rows || !rows.length) {
					if (preferCenter) this.seedCenter(preferCenter.lat, preferCenter.lng)
					else {
						this.list = []
						this.current = -1
						this.loading = false
						this.emptyHint = '未找到地点'
					}
					return
				}
				this.list = rows
				this.current = 0
				this.loading = false
				this.emptyHint = '搜索或选择附近地点'
				this.lastError = ''
				if (!(preferCenter && !this.selectedFromList)) {
					this.center = { lat: rows[0].lat, lng: rows[0].lng }
					this.syncMapToCenter(true)
				}
			},
			googleGeocodeBase() {
				// #ifdef H5
				try {
					const host = (typeof location !== 'undefined' && location.hostname) || ''
					if (host === 'localhost' || host === '127.0.0.1') return '/maps-api'
				} catch (e) {}
				// #endif
				return 'https://maps.googleapis.com'
			},
			googleGeocode(params) {
				const key = this.mapsKey
				if (!key) return Promise.reject(new Error('no-key'))
				const qs = Object.keys(params)
					.map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
					.join('&')
				const url = `${this.googleGeocodeBase()}/maps/api/geocode/json?${qs}&key=${encodeURIComponent(key)}&language=${encodeURIComponent(this.lang || 'en')}`
				return httpGet(url, {}, 8000).then((data) => {
					if (data && data.status === 'OK' && Array.isArray(data.results) && data.results.length) {
						return this.normalizeGoogleResults(data.results)
					}
					throw new Error((data && (data.error_message || data.status)) || 'Geocode failed')
				})
			},
			nominatimReverse(lat, lng) {
				const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=${encodeURIComponent(this.lang || 'en')}`
				return httpGet(url, { Accept: 'application/json' }, 8000).then((data) => {
					if (!data || (!data.display_name && !data.name)) throw new Error('Nominatim empty')
					const name = data.name || (data.address && (data.address.road || data.address.suburb || data.address.city)) || this.t('地图选点')
					return [{
						name: String(name),
						formatted_address: String(data.display_name || name),
						lat: toNum(data.lat) || lat,
						lng: toNum(data.lon) || lng
					}]
				})
			},
			nominatimSearch(query) {
				const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=12&accept-language=${encodeURIComponent(this.lang || 'en')}`
				return httpGet(url, { Accept: 'application/json' }, 8000).then((data) => {
					const rows = (Array.isArray(data) ? data : []).map((r) => {
						const lat = toNum(r.lat)
						const lng = toNum(r.lon)
						if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
						const name = r.name || r.display_name || shortCoord(lat, lng)
						return {
							name: String(name),
							formatted_address: String(r.display_name || name),
							lat,
							lng
						}
					}).filter(Boolean)
					if (!rows.length) throw new Error('Nominatim empty')
					return rows
				})
			},
			reverseGeocode(lat, lng) {
				const seq = ++this.geocodeSeq
				const prefer = { lat, lng }
				const finish = (rows) => {
					if (seq !== this.geocodeSeq) return
					this.selectedFromList = false
					this.applyRows(rows, prefer)
				}
				const softFail = () => {
					if (seq !== this.geocodeSeq) return
					this.lastError = ''
					this.seedCenter(lat, lng)
				}

				this.nominatimReverse(lat, lng)
					.then(finish)
					.catch(() => this.googleGeocode({ latlng: `${lat},${lng}` }).then(finish))
					.catch((err) => {
						console.warn('[PawMapPicker] reverse fallback', err)
						softFail()
					})
			},
			searchNow() {
				const q = (this.keyword || '').trim()
				if (!q) return
				const seq = ++this.geocodeSeq
				this.loading = true
				this.selectedFromList = true
				this.lastError = ''
				this.emptyHint = '搜索中'

				const done = (rows) => {
					if (seq !== this.geocodeSeq) return
					this.applyRows(rows)
					if (rows && rows[0]) {
						this.center = { lat: rows[0].lat, lng: rows[0].lng }
						this.current = 0
						this.syncMapToCenter(true)
					}
				}
				const fail = (err) => {
					if (seq !== this.geocodeSeq) return
					this.loading = false
					this.list = []
					this.current = -1
					this.emptyHint = '未找到地点'
					uni.showToast({ icon: 'none', title: this.t('未找到地点') })
					console.warn('[PawMapPicker] search', err)
				}

				this.nominatimSearch(q)
					.then(done)
					.catch(() => this.googleGeocode({ address: q }).then(done))
					.catch(fail)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.paw-map {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 3000;
		background: #fff;
		display: flex;
		flex-direction: column;
	}

	.paw-map__bar {
		padding: 12rpx 24rpx;
		padding-top: calc(12rpx + env(safe-area-inset-top));
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #fff;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
	}

	.paw-map__title {
		font-size: 30rpx;
		font-weight: 600;
		color: #12181d;
	}

	.paw-map__btn {
		min-width: 120rpx;
		height: 64rpx;
		line-height: 64rpx;
		text-align: center;
		padding: 0 24rpx;
		border-radius: 999rpx;
		background: #1eb3ff;
		color: #fff;
		font-size: 26rpx;
		font-weight: 600;

		&--ghost {
			background: #f3f6f8;
			color: #2e373f;
		}
	}

	.paw-map__search {
		margin: 16rpx 24rpx;
		padding: 0 20rpx;
		height: 72rpx;
		border-radius: 16rpx;
		background: #f7fbff;
		border: 1rpx solid rgba(30, 179, 255, 0.14);
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.paw-map__input {
		flex: 1;
		height: 72rpx;
		font-size: 28rpx;
	}

	.paw-map__clear {
		font-size: 24rpx;
		color: #1eb3ff;
		padding: 8rpx;
	}

	.paw-map__map-wrap {
		position: relative;
		height: 42vh;
		flex-shrink: 0;
	}

	.paw-map__map {
		width: 100%;
		height: 100%;
	}

	.paw-map__map--h5 {
		min-height: 42vh;
	}

	.paw-map__cross {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 28rpx;
		height: 28rpx;
		margin-left: -14rpx;
		margin-top: -28rpx;
		pointer-events: none;
		z-index: 500;
	}

	.paw-map__cross-pin {
		width: 28rpx;
		height: 28rpx;
		border-radius: 50% 50% 50% 0;
		background: #1eb3ff;
		transform: rotate(-45deg);
		box-shadow: 0 6rpx 12rpx rgba(30, 179, 255, 0.35);
	}

	.paw-map__panel {
		flex: 1;
		min-height: 0;
		background: #f7fbff;
		padding: 8rpx 0 24rpx;
	}

	.paw-map__list {
		height: 100%;
		padding: 0 24rpx;
		box-sizing: border-box;
	}

	.paw-map__item {
		display: flex;
		align-items: center;
		gap: 16rpx;
		padding: 22rpx 8rpx;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);

		&.active {
			background: rgba(30, 179, 255, 0.06);
		}
	}

	.paw-map__item-main {
		flex: 1;
		min-width: 0;
	}

	.paw-map__name {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: #12181d;
	}

	.paw-map__addr {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		color: #8a8a8a;
	}

	.paw-map__radio {
		width: 32rpx;
		height: 32rpx;
		border-radius: 50%;
		border: 2rpx solid #cfd6dc;
		box-sizing: border-box;

		&.on {
			border-color: #1eb3ff;
			background: #1eb3ff;
			box-shadow: inset 0 0 0 6rpx #fff;
		}
	}

	.paw-map__hint {
		padding: 48rpx 24rpx;
		text-align: center;
		color: #8a8a8a;
		font-size: 26rpx;
	}
</style>

<!-- #ifdef H5 -->
<style lang="scss">
	.paw-map__map--h5.leaflet-container {
		width: 100%;
		height: 100%;
		z-index: 1;
	}
</style>
<!-- #endif -->

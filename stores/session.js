import { userInfo, getPetList } from '@/services/utils/request.js'
import { markGuest } from '@/utils/guest.js'

const USER_KEY = 'PawFam_cache_user'
const PET_KEY = 'PawFam_cache_petlist'
const META_KEY = 'PawFam_cache_meta'
const TTL = 5 * 60 * 1000

const state = {
	user: null,
	petlist: [],
	userFetchedAt: 0,
	petFetchedAt: 0,
	userDirty: true,
	petDirty: true,
	userLoading: false,
	petLoading: false,
	_userPromise: null,
	_petPromise: null
}

function readMeta() {
	try {
		const meta = uni.getStorageSync(META_KEY)
		return meta && typeof meta === 'object' ? meta : {}
	} catch (e) {
		return {}
	}
}

function persistMeta() {
	uni.setStorageSync(META_KEY, {
		userAt: state.userFetchedAt,
		petAt: state.petFetchedAt
	})
}

function hydrate() {
	try {
		const meta = readMeta()
		const user = uni.getStorageSync(USER_KEY)
		const pets = uni.getStorageSync(PET_KEY)
		if (user && typeof user === 'object') {
			state.user = user
			state.userFetchedAt = meta.userAt || 0
			state.userDirty = false
		}
		if (Array.isArray(pets)) {
			state.petlist = pets
			state.petFetchedAt = meta.petAt || 0
			state.petDirty = false
		}
	} catch (e) {}
}

hydrate()

function shouldRefresh(fetchedAt, dirty, force) {
	if (force) return true
	if (dirty) return true
	if (!fetchedAt) return true
	return Date.now() - fetchedAt > TTL
}

export function getCachedUser() {
	return state.user && typeof state.user === 'object' ? state.user : {}
}

export function getCachedPets() {
	return Array.isArray(state.petlist) ? state.petlist : []
}

export function setCachedUser(user) {
	state.user = user && typeof user === 'object' ? user : {}
	state.userFetchedAt = Date.now()
	state.userDirty = false
	uni.setStorageSync(USER_KEY, state.user)
	persistMeta()
}

export function setCachedPets(list) {
	state.petlist = Array.isArray(list) ? list : []
	state.petFetchedAt = Date.now()
	state.petDirty = false
	uni.setStorageSync(PET_KEY, state.petlist)
	persistMeta()
}

export function invalidateUser() {
	state.userDirty = true
}

export function invalidatePets() {
	state.petDirty = true
}

export function clearSessionCache() {
	state.user = null
	state.petlist = []
	state.userFetchedAt = 0
	state.petFetchedAt = 0
	state.userDirty = true
	state.petDirty = true
	state.userLoading = false
	state.petLoading = false
	state._userPromise = null
	state._petPromise = null
	try {
		uni.removeStorageSync(USER_KEY)
		uni.removeStorageSync(PET_KEY)
		uni.removeStorageSync(META_KEY)
	} catch (e) {}
}

export function fetchUser(options = {}) {
	const { force = false } = options
	const token = uni.getStorageSync('PawFamToken')
	if (!token) {
		clearSessionCache()
		return Promise.resolve({})
	}
	if (!shouldRefresh(state.userFetchedAt, state.userDirty, force) && state.user) {
		return Promise.resolve(state.user)
	}
	if (state.userLoading && state._userPromise) {
		return state._userPromise
	}
	state.userLoading = true
	state._userPromise = userInfo()
		.then((res) => {
			if (res && res.code === 200) {
				setCachedUser(res.data || {})
				if (res.data && res.data.isGuest != null) {
					markGuest(Number(res.data.isGuest) === 1)
				}
			}
			return getCachedUser()
		})
		.catch(() => getCachedUser())
		.finally(() => {
			state.userLoading = false
			state._userPromise = null
		})
	return state._userPromise
}

export function fetchPets(options = {}) {
	const { force = false } = options
	const token = uni.getStorageSync('PawFamToken')
	if (!token) {
		clearSessionCache()
		return Promise.resolve([])
	}
	if (!shouldRefresh(state.petFetchedAt, state.petDirty, force) && Array.isArray(state.petlist)) {
		return Promise.resolve(state.petlist)
	}
	if (state.petLoading && state._petPromise) {
		return state._petPromise
	}
	state.petLoading = true
	state._petPromise = getPetList()
		.then((res) => {
			if (res && Array.isArray(res.data)) {
				setCachedPets(res.data)
			} else if (res && res.code === 200) {
				setCachedPets(res.data || [])
			}
			return getCachedPets()
		})
		.catch(() => getCachedPets())
		.finally(() => {
			state.petLoading = false
			state._petPromise = null
		})
	return state._petPromise
}

export function preloadSession() {
	if (!uni.getStorageSync('PawFamToken')) return
	fetchUser()
	fetchPets()
}

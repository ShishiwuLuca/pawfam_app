/** 活动 / 分享点赞本地持久化 */

const STORAGE_KEY = 'pawfam_activity_likes'

function emptyStore() {
	return { activity: {}, share: {} }
}

export function readLikeStore() {
	try {
		const raw = uni.getStorageSync(STORAGE_KEY)
		if (raw && typeof raw === 'object') {
			return {
				activity: raw.activity && typeof raw.activity === 'object' ? raw.activity : {},
				share: raw.share && typeof raw.share === 'object' ? raw.share : {}
			}
		}
	} catch (e) {}
	return emptyStore()
}

function writeLikeStore(store) {
	try {
		uni.setStorageSync(STORAGE_KEY, store || emptyStore())
	} catch (e) {}
}

export function applyActivityLikeState(item) {
	if (!item || item.id == null || item.id === '') return item
	const saved = readLikeStore().activity[String(item.id)]
	if (!saved) return item
	item.liked = !!saved.liked
	if (typeof saved.likes === 'number') item.likes = saved.likes
	return item
}

export function applyShareLikeState(item) {
	if (!item || item.id == null || item.id === '') return item
	const saved = readLikeStore().share[String(item.id)]
	if (!saved) return item
	item.liked = !!saved.liked
	if (typeof saved.likeCount === 'number') item.likeCount = saved.likeCount
	return item
}

export function applyActivityListLikes(list) {
	return (list || []).map((item) => applyActivityLikeState({ ...item }))
}

export function applyShareListLikes(list) {
	return (list || []).map((item) => applyShareLikeState({ ...item }))
}

export function persistActivityLike(item) {
	if (!item || item.id == null || item.id === '') return
	const store = readLikeStore()
	store.activity[String(item.id)] = {
		liked: !!item.liked,
		likes: Number(item.likes) || 0
	}
	writeLikeStore(store)
}

export function persistShareLike(item) {
	if (!item || item.id == null || item.id === '') return
	const store = readLikeStore()
	store.share[String(item.id)] = {
		liked: !!item.liked,
		likeCount: Number(item.likeCount) || 0
	}
	writeLikeStore(store)
}

/** 活动报名本地持久化 */
const JOIN_KEY = 'pawfam_activity_joins'

function readJoinStore() {
	try {
		const raw = uni.getStorageSync(JOIN_KEY)
		if (raw && typeof raw === 'object') return raw
	} catch (e) {}
	return {}
}

function writeJoinStore(store) {
	try {
		uni.setStorageSync(JOIN_KEY, store || {})
	} catch (e) {}
}

export function isActivityJoined(id) {
	if (id == null || id === '') return false
	return !!readJoinStore()[String(id)]
}

export function persistActivityJoined(id, joined = true) {
	if (id == null || id === '') return
	const store = readJoinStore()
	const key = String(id)
	if (joined) store[key] = true
	else delete store[key]
	writeJoinStore(store)
}

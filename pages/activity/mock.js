/** 活动页固定 mock 数据（头像按偏移固定，避免刷新变化） */

import { getLanguage } from '@/locale/index.js'

const AVATARS = Array.from({ length: 14 }, (_, i) => `/static/activity/avatar/${i + 1}.png`)
const WEEKDAY = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function pickAvatars(offset = 0, n = 3) {
	return Array.from({ length: n }, (_, i) => AVATARS[(offset + i) % AVATARS.length])
}

const SHARE_IMGS = {
	featured: '/static/activity/featured-cover.png',
	past1: '/static/activity/past-cover1.png',
	past2: '/static/activity/past-cover2.png',
	past3: '/static/activity/past-cover3.png',
	up1: '/static/activity/upcoming-cover1.png',
	up2: '/static/activity/upcoming-cover2.png',
	up3: '/static/activity/upcoming-cover3.png',
	img: '/static/activity/image.png',
	img1: '/static/activity/image (1).png',
	img2: '/static/activity/image (2).png',
	img3: '/static/activity/image (3).png',
	img4: '/static/activity/image (4).png',
	img5: '/static/activity/image (5).png'
}

const SHARE_POSTS = [
	{
		id: 's1',
		name: 'Emma',
		avatar: AVATARS[1],
		time: '2026-08-06',
		title: '我替你试过了！体验感很好',
		images: [SHARE_IMGS.img, SHARE_IMGS.img1, SHARE_IMGS.img2],
		likeAvatars: pickAvatars(4, 3),
		likeCount: 983,
		commentCount: 135,
		liked: false
	},
	{
		id: 's2',
		name: 'James',
		avatar: AVATARS[3],
		time: '2026-08-05',
		title: '周末公园局太治愈了，狗狗玩疯啦',
		images: [SHARE_IMGS.featured, SHARE_IMGS.img3],
		likeAvatars: pickAvatars(8, 3),
		likeCount: 426,
		commentCount: 58,
		liked: false
	},
	{
		id: 's3',
		name: 'Sophie',
		avatar: AVATARS[5],
		time: '2026-08-04',
		title: '幼犬社交课笔记：第一次见面也能很友好',
		images: [SHARE_IMGS.up2],
		likeAvatars: pickAvatars(0, 3),
		likeCount: 218,
		commentCount: 41,
		liked: false
	},
	{
		id: 's4',
		name: 'Oliver',
		avatar: AVATARS[7],
		time: '2026-08-02',
		title: '游泳日返图！水质和现场组织都在线',
		images: [SHARE_IMGS.img4, SHARE_IMGS.img5, SHARE_IMGS.past1],
		likeAvatars: pickAvatars(10, 3),
		likeCount: 1204,
		commentCount: 96,
		liked: false
	},
	{
		id: 's5',
		name: 'Charlotte',
		avatar: AVATARS[9],
		time: '2026-07-30',
		title: '黄昏漫步局氛围绝了，推荐牵绳新手来',
		images: [SHARE_IMGS.up3, SHARE_IMGS.past2],
		likeAvatars: pickAvatars(2, 3),
		likeCount: 367,
		commentCount: 29,
		liked: false
	},
	{
		id: 's6',
		name: 'Harry',
		avatar: AVATARS[11],
		time: '2026-07-26',
		title: '春日野餐回顾：零食补给站安排得明明白白',
		images: [SHARE_IMGS.past3],
		likeAvatars: pickAvatars(6, 3),
		likeCount: 552,
		commentCount: 73,
		liked: false
	},
	{
		id: 's7',
		name: 'Amelia',
		avatar: AVATARS[13],
		time: '2026-07-20',
		title: '室内互动课也很香，下雨天也不耽误社交',
		images: [SHARE_IMGS.up1, SHARE_IMGS.img, SHARE_IMGS.up2],
		likeAvatars: pickAvatars(1, 3),
		likeCount: 189,
		commentCount: 22,
		liked: false
	}
]

function pad2(n) {
	return n < 10 ? '0' + n : String(n)
}

/** 未来 4 周内的周六（最多 4 个） */
function getUpcomingSaturdays(count = 4) {
	const list = []
	const now = new Date()
	const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
	let add = (6 - start.getDay() + 7) % 7
	if (add === 0) add = 7
	for (let i = 0; i < count; i++) {
		const d = new Date(start)
		d.setDate(start.getDate() + add + i * 7)
		list.push(d)
	}
	return list
}

/** 如：8月9日(周六)09:30 */
function formatEventTime(date, options = {}) {
	const useSunday = options.sunday === true
	const d = new Date(date)
	if (useSunday) d.setDate(d.getDate() + 1)
	const hours = options.hour != null ? options.hour : 9
	const minutes = options.minute != null ? options.minute : 30
	return `${d.getMonth() + 1}月${d.getDate()}日(${WEEKDAY[d.getDay()]})${pad2(hours)}:${pad2(minutes)}`
}

function buildMockActivities() {
	const saturdays = getUpcomingSaturdays(4)
	const featured = {
		id: 'f1',
		status: 'upcoming',
		title: '夏日游泳日',
		time: formatEventTime(saturdays[0], { hour: 9, minute: 30 }),
		place: 'Richmond Park',
		joined: 11,
		capacity: 20,
		likes: 186,
		liked: false,
		cover: '/static/activity/featured-cover.png',
		avatars: pickAvatars(0, 3)
	}
	const upcomingPool = [
		{
			id: 'u1',
			title: '周末狗狗公园聚会',
			place: 'Hyde Park',
			joined: 8,
			capacity: 15,
			cover: '/static/activity/upcoming-cover1.png',
			timeOpts: { hour: 10, minute: 0 },
			avatarOffset: 3
		},
		{
			id: 'u2',
			title: '幼犬社交训练营',
			place: 'Battersea Park',
			joined: 14,
			capacity: 16,
			cover: '/static/activity/upcoming-cover2.png',
			timeOpts: { hour: 14, minute: 30 },
			avatarOffset: 6
		},
		{
			id: 'u3',
			title: '黄昏牵绳漫步局',
			place: "Regent's Park",
			joined: 5,
			capacity: 12,
			cover: '/static/activity/upcoming-cover3.png',
			timeOpts: { sunday: true, hour: 16, minute: 0 },
			avatarOffset: 9
		}
	]
	const upcoming = upcomingPool.map((item, index) => {
		const day = saturdays[Math.min(index + 1, saturdays.length - 1)]
		return {
			id: item.id,
			status: 'upcoming',
			title: item.title,
			place: item.place,
			joined: item.joined,
			capacity: item.capacity,
			cover: item.cover,
			time: formatEventTime(day, item.timeOpts),
			avatars: pickAvatars(item.avatarOffset, 3)
		}
	})
	const past = [
		{
			id: 'p1',
			status: 'past',
			title: '春日草坪野餐会',
			time: '4月12日(周六)10:00',
			place: 'Kensington Gardens',
			joined: 18,
			capacity: 20,
			cover: '/static/activity/past-cover1.png',
			likes: 96,
			avatars: pickAvatars(1, 3)
		},
		{
			id: 'p2',
			status: 'past',
			title: '雨季室内互动课',
			time: '3月22日(周六)14:00',
			place: 'Clapham Common',
			joined: 12,
			capacity: 16,
			cover: '/static/activity/past-cover2.png',
			likes: 142,
			avatars: pickAvatars(4, 3)
		},
		{
			id: 'p3',
			status: 'past',
			title: '新年狗狗集市日',
			time: '1月18日(周六)11:00',
			place: 'Victoria Park',
			joined: 20,
			capacity: 20,
			cover: '/static/activity/past-cover3.png',
			likes: 78,
			avatars: pickAvatars(7, 3)
		}
	]
	return { featured, upcoming, past }
}

function parseDateParts(timeStr) {
	const m = String(timeStr || '').match(/(\d+)月(\d+)日/)
	if (!m) return { month: '--月', day: '--' }
	return {
		month: `${Number(m[1])}月`,
		day: String(Number(m[2]))
	}
}

function buildScheduleMock(upcomingActs, pastActs) {
	const scheduleUpcoming = (upcomingActs || []).slice(0, 3).map((item) => {
		const parts = parseDateParts(item.time)
		return {
			...item,
			joinMonth: parts.month,
			joinDay: parts.day,
			tag: '已报名'
		}
	})
	const schedulePast = (pastActs || []).slice(0, 2).map((item) => ({
		...item,
		tag: '已参加'
	}))
	return { scheduleUpcoming, schedulePast }
}

const mockActs = buildMockActivities()
const mockSchedule = buildScheduleMock(mockActs.upcoming, mockActs.past)

/** 供 activity.vue data() 使用 */
export function getActivityPageMock() {
	return {
		featured: mockActs.featured,
		upcoming: mockActs.upcoming,
		past: mockActs.past,
		scheduleUpcoming: mockSchedule.scheduleUpcoming,
		schedulePast: mockSchedule.schedulePast,
		sharePosts: SHARE_POSTS.map((p) => ({ ...p }))
	}
}

export { AVATARS, SHARE_POSTS, pickAvatars }

/** 详情页参与人展示名（伦敦常用英文名） */
export const MEMBER_NAMES = ['Sophie', 'James', 'Mia', 'Oliver', 'Charlotte', 'Harry', 'Amelia', 'George']

const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAY_FR = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
const MONTH_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

/** 将「8月9日(周六)09:30」按当前语言展示 */
export function localizeActivityTime(timeStr) {
	const raw = String(timeStr || '')
	const m = raw.match(/(\d+)月(\d+)日(?:\([^)]*\))?(\d{1,2}):(\d{2})/)
	if (!m) return raw
	const lang = getLanguage()
	if (lang === 'zhCN') return raw
	const month = Number(m[1])
	const day = Number(m[2])
	const hh = m[3].length < 2 ? '0' + m[3] : m[3]
	const mm = m[4]
	const d = new Date(2026, month - 1, day)
	if (lang === 'fr') {
		return `${WEEKDAY_FR[d.getDay()]} ${day} ${MONTH_FR[month - 1]} · ${hh}:${mm}`
	}
	return `${WEEKDAY_EN[d.getDay()]} ${day} ${MONTH_EN[month - 1]} · ${hh}:${mm}`
}

/** 行程表左侧日期条 */
export function localizeJoinParts(timeStr) {
	const m = String(timeStr || '').match(/(\d+)月(\d+)日/)
	if (!m) return { month: '--', day: '--' }
	const month = Number(m[1])
	const day = String(Number(m[2]))
	const lang = getLanguage()
	if (lang === 'zhCN') return { month: `${month}月`, day }
	if (lang === 'fr') return { month: MONTH_FR[month - 1], day }
	return { month: MONTH_EN[month - 1], day }
}

/** 报名截止日期展示 */
export function localizeDeadlineFromTime(timeStr) {
	const m = String(timeStr || '').match(/(\d+)月(\d+)日/)
	const lang = getLanguage()
	if (!m) {
		return lang === 'zhCN' ? '报名开始前一周 20:00' : lang === 'fr' ? 'Une semaine avant · 20:00' : 'One week before · 20:00'
	}
	const month = Number(m[1])
	const day = Number(m[2])
	const year = new Date().getFullYear()
	const event = new Date(year, month - 1, day)
	event.setDate(event.getDate() - 7)
	const em = event.getMonth() + 1
	const ed = event.getDate()
	if (lang === 'zhCN') return `${em}月${ed}日 20:00`
	if (lang === 'fr') return `${ed} ${MONTH_FR[em - 1]} · 20:00`
	return `${ed} ${MONTH_EN[em - 1]} · 20:00`
}

import en from './en.json'
import zhHans from './zh-Hans.json'
import zhHant from './zh-Hant.json'
import fr from './fr.json'
import { localeState } from '@/locale/index.js'

const messages = {
	en,
	'zh-Hans': zhHans,
	'zh-Hant': zhHant,
	fr
}

function packForAppLang() {
	const lang = localeState.lang
	if (lang === 'zhCN') return zhHans
	if (lang === 'fr') return fr
	return en
}

/** 跟随 App 内语言（localeState），不依赖 uni-calendar 默认的中文 */
export function calendarT(key) {
	const pack = packForAppLang()
	if (pack && pack[key] != null) return pack[key]
	if (en[key] != null) return en[key]
	return key
}

export default messages

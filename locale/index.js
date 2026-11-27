import { reactive } from 'vue'
import zhCN from './zh-CN.js'
import enUS from './en-US.js'
import fr from './fr.js'

const messages = {
	zhCN,
	enUS,
	fr
}

const LANG_LABEL = {
	zhCN: '简体中文',
	enUS: 'English',
	fr: 'Français'
}

function normalizeLang(lang) {
	if (messages[lang]) return lang
	return 'enUS'
}

export const localeState = reactive({
	lang: normalizeLang(uni.getStorageSync('language') || 'enUS')
})

function applyUniLocale(lang) {
	if (lang === 'enUS') uni.setLocale('en')
	else if (lang === 'zhCN') uni.setLocale('zh-Hans')
	else if (lang === 'fr') uni.setLocale('fr')
}

// 启动时同步系统组件语言（默认英语）
applyUniLocale(localeState.lang)

export function getLanguage() {
	return normalizeLang(localeState.lang)
}

export function getLanguageLabel(lang = getLanguage()) {
	return LANG_LABEL[normalizeLang(lang)] || LANG_LABEL.enUS
}

/**
 * 业务接口 Header accept-language（与 PetPlusU 一致）
 * 0 = 中文，1 = 非中文（英文 / 法文等）
 */
export function getAcceptLanguage() {
	return getLanguage() === 'zhCN' ? 0 : 1
}

/**
 * AI 接口 body.lang：仅中文传 zhcn，其它语言不传（走英文识别链路）
 * @returns {string|null}
 */
export function getAiLang() {
	return getLanguage() === 'zhCN' ? 'zhcn' : null
}

export function setLanguage(lang) {
	const next = normalizeLang(lang)
	localeState.lang = next
	uni.setStorageSync('language', next)
	applyUniLocale(next)
	return next
}

/**
 * 以中文原文为键；当前语言无翻译时回退为键本身
 * @param {string} zh 中文原文
 */
export function t(zh) {
	if (zh == null || zh === '') return ''
	const lang = getLanguage()
	if (lang === 'zhCN') return zh
	const pack = messages[lang]
	if (pack && pack[zh] != null) return pack[zh]
	return zh
}

export function useI18n() {
	return {
		localeState,
		t,
		getLanguage,
		getLanguageLabel,
		getAcceptLanguage,
		getAiLang,
		setLanguage
	}
}

export default {
	localeState,
	t,
	getLanguage,
	getLanguageLabel,
	getAcceptLanguage,
	getAiLang,
	setLanguage,
	useI18n
}
